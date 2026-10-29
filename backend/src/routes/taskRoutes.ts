import { Router } from 'express';

import { tasksController, updateTaskStatusController } from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const taskRoutes = Router();

taskRoutes.use(authMiddleware);
taskRoutes.get('/', asyncHandler(tasksController));
taskRoutes.patch('/:taskId/status', asyncHandler(updateTaskStatusController));