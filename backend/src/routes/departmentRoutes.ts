import { Router } from 'express';

import { departmentsController } from '../controllers/departmentController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const departmentRoutes = Router();

departmentRoutes.get('/', asyncHandler(departmentsController));