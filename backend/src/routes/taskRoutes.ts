import { Router } from 'express';

import { reviewTasksController, tasksController, updateReviewTaskController, updateTaskStatusController } from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const taskRoutes = Router();

taskRoutes.use(authMiddleware);
taskRoutes.get('/', asyncHandler(tasksController));
taskRoutes.get('/review', asyncHandler(reviewTasksController));
taskRoutes.patch('/:taskId/status', asyncHandler(updateTaskStatusController));
taskRoutes.patch('/:taskId/review', asyncHandler(updateReviewTaskController));