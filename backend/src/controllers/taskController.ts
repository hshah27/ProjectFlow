import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { getTasks } from '../services/taskService.js';

export async function tasksController(request: Request, response: Response) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  response.json({ tasks: await getTasks(request.user.id, request.user.role) });
}