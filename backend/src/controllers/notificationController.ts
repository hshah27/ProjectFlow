import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { getNotifications } from '../services/notificationService.js';

export async function notificationsController(request: Request, response: Response) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  response.json({ notifications: await getNotifications(request.user.id) });
}
