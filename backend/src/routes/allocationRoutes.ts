import { Router } from 'express';

import { autoAssignController } from '../controllers/autoAllocationController.js';
import { allocationController, assignTaskController, createTaskController } from '../controllers/allocationController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const allocationRoutes = Router();

allocationRoutes.use(authMiddleware);
allocationRoutes.get('/', asyncHandler(allocationController));
allocationRoutes.post('/tasks', asyncHandler(createTaskController));
allocationRoutes.post('/tasks/:taskId/assign', asyncHandler(assignTaskController));
allocationRoutes.post('/auto-assign', asyncHandler(autoAssignController));
