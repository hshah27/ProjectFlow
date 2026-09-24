import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { getEmployees } from '../services/employeeService.js';

export async function employeesController(request: Request, response: Response) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can access employees.', 'FORBIDDEN');
  }

  response.json({ employees: await getEmployees() });
}