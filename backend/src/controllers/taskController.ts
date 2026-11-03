import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { getReviewTasks, getTasks, reviewTaskSchema, updateReviewTask, updateTaskStatus, updateTaskStatusSchema } from '../services/taskService.js';
import { notifyTasksChanged } from '../realtime/taskSocket.js';

export async function tasksController(request: Request, response: Response) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  response.json({ tasks: await getTasks(request.user.id, request.user.role) });
}

export async function reviewTasksController(request: Request, response: Response) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can access review tasks.', 'FORBIDDEN');
  }
  response.json({ tasks: await getReviewTasks(request.user.id) });
}

export async function updateReviewTaskController(request: Request, response: Response) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can update review tasks.', 'FORBIDDEN');
  }
  const parsed = reviewTaskSchema.safeParse(request.body);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid review task.', 'VALIDATION_ERROR');
  }
  const taskId = Array.isArray(request.params.taskId) ? request.params.taskId[0] : request.params.taskId;
  if (!taskId) throw new AppError(400, 'A task id is required.', 'VALIDATION_ERROR');
  response.json(await updateReviewTask(request.user.id, taskId, parsed.data));
}

export async function updateTaskStatusController(request: Request, response: Response) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const parsed = updateTaskStatusSchema.safeParse(request.body);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid status.', 'VALIDATION_ERROR');
  }

  const taskId = Array.isArray(request.params.taskId) ? request.params.taskId[0] : request.params.taskId;
  if (!taskId) {
    throw new AppError(400, 'A task id is required.', 'VALIDATION_ERROR');
  }

  const result = await updateTaskStatus(request.user.id, request.user.role, taskId, parsed.data.status, parsed.data.comment);
  notifyTasksChanged(request.user.id);
  response.json(result);
}