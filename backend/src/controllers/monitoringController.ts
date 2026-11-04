import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import {
  getMonitoringStatus,
  startMonitoring,
  stopMonitoring,
} from '../services/monitoringService.js';

function requireManager(request: Request) {
  if (!request.user) throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  if (!['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can monitor workload.', 'FORBIDDEN');
  }
  return request.user;
}

function employeeId(request: Request) {
  const value = request.params.employeeId;
  if (Array.isArray(value) || !value) {
    throw new AppError(400, 'An employee id is required.', 'VALIDATION_ERROR');
  }
  return value;
}

export async function monitoringStatusController(request: Request, response: Response) {
  const user = requireManager(request);
  response.json(await getMonitoringStatus(user.id, user.role, employeeId(request)));
}

export async function startMonitoringController(request: Request, response: Response) {
  const user = requireManager(request);
  response.json(await startMonitoring(user.id, user.role, employeeId(request)));
}

export async function stopMonitoringController(request: Request, response: Response) {
  const user = requireManager(request);
  response.json(await stopMonitoring(user.id, user.role, employeeId(request)));
}
