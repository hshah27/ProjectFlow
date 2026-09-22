import { Router } from 'express';

import { allocationController, assignTaskController } from '../controllers/allocationController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const allocationRoutes = Router();

allocationRoutes.use(authMiddleware);
allocationRoutes.get('/', asyncHandler(allocationController));
allocationRoutes.post('/tasks/:taskId/assign', asyncHandler(assignTaskController));