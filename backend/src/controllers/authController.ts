import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { getCurrentUser, login, loginSchema, register, registerSchema, updateProfile, updateProfileSchema } from '../services/authService.js';

function parseBody<T>(result: { success: boolean; data?: T; error?: { issues: Array<{ message: string }> } }): T {
  if (!result.success) {
    throw new AppError(400, result.error?.issues[0]?.message ?? 'Invalid request body.', 'VALIDATION_ERROR');
  }
  return result.data as T;
}

export async function registerController(request: Request, response: Response) {
  const user = await register(parseBody(registerSchema.safeParse(request.body)));
  response.status(201).json({ user, message: 'Account created successfully.' });
}

export async function loginController(request: Request, response: Response) {
  const result = await login(parseBody(loginSchema.safeParse(request.body)));
  response.json(result);
}

export async function meController(request: Request, response: Response) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }
  response.json({ user: await getCurrentUser(request.user.id) });
}

export async function updateMeController(request: Request, response: Response) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  response.json({ user: await updateProfile(request.user.id, parseBody(updateProfileSchema.safeParse(request.body))) });
}
