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
    select: { id: true },
  });

  if (!task) {
    throw new AppError(404, 'Task not found.', 'TASK_NOT_FOUND');
  }

  return prisma.task.update({
    where: { id: taskId },
    data: { status },
    select: {
      id: true,
      status: true,
      updatedAt: true,
    },
  });
}