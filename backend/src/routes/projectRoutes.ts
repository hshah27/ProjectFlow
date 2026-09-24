import { Router } from 'express';

import { projectsController } from '../controllers/projectController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const projectRoutes = Router();

projectRoutes.use(authMiddleware);
projectRoutes.get('/', asyncHandler(projectsController));