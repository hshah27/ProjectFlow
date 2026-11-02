import { TaskStatus } from '@prisma/client';
import { z } from 'zod';

import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';

export const updateTaskStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
});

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

  return prisma.task.findMany({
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
      estimatedHours: true,
      startDate: true,
      startedAt: true,
      completedAt: true,
      dueDate: true,
      projectId: true,
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function updateTaskStatus(userId: string, role: string, taskId: string, status: TaskStatus) {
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
    select: { id: true, startedAt: true },
  });

  if (!task) {
    throw new AppError(404, 'Task not found.', 'TASK_NOT_FOUND');
  }

  const now = new Date();
  const timingData =
    status === TaskStatus.IN_PROGRESS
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
        status: true,
        startedAt: true,
        completedAt: true,
        updatedAt: true,
      },
    });

    if (role === 'EMPLOYEE') {
      await transaction.taskAssignment.updateMany({
        where: { taskId, userId },
        data: { status, ...timingData },
      });
    }

    return updated;
  });

  return updatedTask;
}