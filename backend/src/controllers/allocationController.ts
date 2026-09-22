import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { assignTask, assignmentSchema, createTask, createTaskSchema, getAllocation } from '../services/allocationService.js';

function managerId(request: Request) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can access team allocation.', 'FORBIDDEN');
  }
  return request.user.id;
}

export async function allocationController(request: Request, response: Response) {
  response.json(await getAllocation(managerId(request)));
}

export async function assignTaskController(request: Request, response: Response) {
  const parsed = assignmentSchema.safeParse(request.body);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid assignment.', 'VALIDATION_ERROR');
  }
  const taskId = Array.isArray(request.params.taskId) ? request.params.taskId[0] : request.params.taskId;
  if (!taskId) throw new AppError(400, 'A task id is required.', 'VALIDATION_ERROR');
  response.json(await assignTask(managerId(request), taskId, parsed.data.userId));
}

export async function createTaskController(request: Request, response: Response) {
  const parsed = createTaskSchema.safeParse(request.body);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid task.', 'VALIDATION_ERROR');
  }
  response.status(201).json(await createTask(managerId(request), parsed.data));
}