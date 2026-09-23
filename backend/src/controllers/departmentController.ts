import type { Request, Response } from 'express';

import { getDepartments } from '../services/departmentService.js';

export async function departmentsController(_request: Request, response: Response) {
  response.json({ departments: await getDepartments() });
}