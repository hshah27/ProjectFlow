import { Router } from 'express';

import {
  burnoutAnalyticsController,
  burnoutMembersController,
} from '../controllers/burnoutController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const burnoutRoutes = Router();

burnoutRoutes.use(authMiddleware);
burnoutRoutes.get('/analytics', asyncHandler(burnoutAnalyticsController));
burnoutRoutes.get('/members', asyncHandler(burnoutMembersController));
