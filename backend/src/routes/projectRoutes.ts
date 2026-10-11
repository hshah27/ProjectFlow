import { Router } from 'express';

import { createProjectController, projectsController } from '../controllers/projectController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const projectRoutes = Router();
export const createProjectRoutes = Router();

projectRoutes.use(authMiddleware);
projectRoutes.get('/', asyncHandler(projectsController));

createProjectRoutes.use(authMiddleware);
createProjectRoutes.post('/', asyncHandler(createProjectController));