import { TaskStatus } from '@prisma/client';
import { z } from 'zod';

import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';
import { evaluateMonitoringForEmployee } from './monitoringService.js';

export const updateTaskStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
  comment: z.string().trim().max(2000).optional(),
});

export const reviewTaskSchema = z.object({
  title: z.string().trim().min(1, 'A task title is required.').max(200),
  description: z.string().trim().max(2000).optional(),
  reviewComment: z.string().trim().max(2000).optional(),
  userId: z.string().trim().min(1, 'A team member is required.'),
});

export async function getReviewTasks(managerId: string) {
  return prisma.task.findMany({
    where: { status: TaskStatus.UNDER_REVIEW, project: { managerId } },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      reviewComment: true,
      priority: true,
      estimatedHours: true,
      dueDate: true,
      project: {
        select: {
          name: true,
          members: { select: { user: { select: { id: true, fullName: true } } } },
        },
      },
      assignee: { select: { id: true, fullName: true } },
      assignments: {
        where: { status: TaskStatus.UNDER_REVIEW },
        select: { outcome: true, user: { select: { fullName: true } } },
        take: 1,
      },
    },
  });
}

export async function updateReviewTask(managerId: string, taskId: string, input: z.infer<typeof reviewTaskSchema>) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, status: TaskStatus.UNDER_REVIEW, project: { managerId } },
    select: { id: true, projectId: true },
  });
  if (!task) throw new AppError(404, 'Review task not found.', 'TASK_NOT_FOUND');

  const employee = await prisma.user.findFirst({
    where: { id: input.userId, role: 'EMPLOYEE' },
    select: { id: true },
  });
  if (!employee) throw new AppError(400, 'The selected user is not an employee.', 'INVALID_ASSIGNMENT');

  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.task.update({
      where: { id: taskId },
      data: {
        title: input.title,
        description: input.description || null,
        reviewComment: input.reviewComment || null,
        assigneeId: input.userId,
        status: TaskStatus.TODO,
        startedAt: null,
        completedAt: null,
      },
      select: { id: true, title: true, status: true, assigneeId: true },
    });
    await transaction.taskAssignment.upsert({
      where: { taskId_userId: { taskId, userId: input.userId } },
      create: { taskId, userId: input.userId, status: TaskStatus.TODO },
      update: { status: TaskStatus.TODO, startedAt: null, completedAt: null },
    });
    return updated;
  });
}

export async function getTasks(userId: string, role: string) {
  const where =
    role === 'ADMIN'
      ? {}
      : role === 'MANAGER'
        ? { project: { managerId: userId } }
        : {
            OR: [
              { assigneeId: userId },
              { assignments: { some: { userId } } },
            ],
          };

  const tasks = await prisma.task.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      department: true,
      sprint: true,
      status: true,
      priority: true,
      complexity: true,
      estimatedHours: true,
      startDate: true,
      endDate: true,
      startedAt: true,
      completedAt: true,
      dueDate: true,
      projectId: true,
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
      focusSessions: {
        where: { userId },
        select: { startedAt: true, endedAt: true, durationSeconds: true },
      },
      assignments: {
        where: { userId },
        select: { outcome: true },
        take: 1,
      },
      createdAt: true,
      updatedAt: true,
    },
  });

  return tasks.map(({ focusSessions, assignments, ...task }) => ({
    ...task,
    reviewComment: assignments[0]?.outcome ?? null,
    focusTimeSeconds: focusSessions.reduce(
      (total, session) => total + (session.durationSeconds ?? Math.max(0, Math.round(((session.endedAt ?? new Date()).getTime() - session.startedAt.getTime()) / 1000))),
      0,
    ),
    focusStartedAt: focusSessions.find((session) => !session.endedAt)?.startedAt ?? null,
  }));
}

export async function updateTaskStatus(userId: string, role: string, taskId: string, status: TaskStatus, comment?: string) {
  const task = await prisma.task.findFirst({
    where:
      role === 'ADMIN'
        ? { id: taskId }
        : role === 'MANAGER'
          ? { id: taskId, project: { managerId: userId } }
          : {
              id: taskId,
              OR: [
                { assigneeId: userId },
                { assignments: { some: { userId } } },
              ],
            },
    select: {
      id: true,
      title: true,
      status: true,
      startedAt: true,
      project: { select: { managerId: true } },
    },
  });

  if (!task) {
    throw new AppError(404, 'Task not found.', 'TASK_NOT_FOUND');
  }

  const now = new Date();
  const timingData =
    status === TaskStatus.IN_PROGRESS || String(status) === 'PAUSED'
      ? { startedAt: task.startedAt ?? now, completedAt: null }
      : status === TaskStatus.DONE
        ? { completedAt: now }
        : { startedAt: null, completedAt: null };

  const updatedTask = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.task.update({
      where: { id: taskId },
      data: { status, ...timingData },
      select: {
        id: true,
        assigneeId: true,
        status: true,
        startedAt: true,
        completedAt: true,
        updatedAt: true,
      },
    });

    if (role === 'EMPLOYEE') {
      await transaction.taskAssignment.upsert({
        where: { taskId_userId: { taskId, userId } },
        create: { taskId, userId, status, ...timingData, ...(comment !== undefined ? { outcome: comment || null } : {}) },
        update: { status, ...timingData, ...(comment !== undefined ? { outcome: comment || null } : {}) },
      });

      if (status === TaskStatus.UNDER_REVIEW && task.status !== TaskStatus.UNDER_REVIEW) {
        const employee = await transaction.user.findUnique({
          where: { id: userId },
          select: { fullName: true },
        });

        if (employee && task.project.managerId !== userId) {
          await transaction.notification.create({
            data: {
              userId: task.project.managerId,
              type: `TASK_MARKED_FOR_REVIEW:${taskId}:${userId}`,
              message: `Employee  ${employee.fullName} marked ${task.title} task for review.`,
            },
          });
        }
      }

      if (status === TaskStatus.IN_PROGRESS && task.status !== TaskStatus.IN_PROGRESS) {
        await transaction.taskFocusSession.create({
          data: { taskId, userId, startedAt: now },
        });
      } else if (status !== TaskStatus.IN_PROGRESS) {
        const activeSessions = await transaction.taskFocusSession.findMany({
          where: { taskId, userId, endedAt: null },
          select: { id: true, startedAt: true },
        });

        await Promise.all(activeSessions.map((session) => transaction.taskFocusSession.update({
          where: { id: session.id },
          data: {
            endedAt: now,
            durationSeconds: Math.max(0, Math.round((now.getTime() - session.startedAt.getTime()) / 1000)),
          },
        })));
      }
    }

    return updated;
  });

  const focusSessions = await prisma.taskFocusSession.findMany({
    where: { taskId, userId },
    select: { startedAt: true, endedAt: true, durationSeconds: true },
  });

  if (updatedTask.assigneeId) {
    await evaluateMonitoringForEmployee(updatedTask.assigneeId);
  }

  return {
    ...updatedTask,
    focusTimeSeconds: focusSessions.reduce(
      (total, session) => total + (session.durationSeconds ?? Math.max(0, Math.round(((session.endedAt ?? now).getTime() - session.startedAt.getTime()) / 1000))),
      0,
    ),
    focusStartedAt: focusSessions.find((session) => !session.endedAt)?.startedAt ?? null,
  };
}