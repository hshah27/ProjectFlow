import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { getProjects } from '../services/projectService.js';

function managerId(request: Request) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can access projects.', 'FORBIDDEN');
  }
  return request.user.id;
}

export async function projectsController(request: Request, response: Response) {
  response.json({ projects: await getProjects(managerId(request)) });
}