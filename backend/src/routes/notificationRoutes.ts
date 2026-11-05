import { Router } from 'express';

import { notificationsController } from '../controllers/notificationController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const notificationRoutes = Router();

notificationRoutes.use(authMiddleware);
notificationRoutes.get('/', asyncHandler(notificationsController));
