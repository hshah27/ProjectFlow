import { Router } from 'express';

import {
  monitoringStatusController,
  startMonitoringController,
  stopMonitoringController,
} from '../controllers/monitoringController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const monitoringRoutes = Router();
monitoringRoutes.use(authMiddleware);
monitoringRoutes.get('/:employeeId', asyncHandler(monitoringStatusController));
monitoringRoutes.post('/:employeeId', asyncHandler(startMonitoringController));
monitoringRoutes.delete('/:employeeId', asyncHandler(stopMonitoringController));
