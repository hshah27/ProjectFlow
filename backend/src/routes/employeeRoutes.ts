import { Router } from 'express';

import { employeesController } from '../controllers/employeeController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const employeeRoutes = Router();

employeeRoutes.use(authMiddleware);
employeeRoutes.get('/', asyncHandler(employeesController));