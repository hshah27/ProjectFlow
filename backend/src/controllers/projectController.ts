import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { createProject, createProjectSchema, getProjects } from '../services/projectService.js';

function projectScope(request: Request) {
  if (!request.user) {
    throw new AppError(401, 'Authentication Required.', 'AUTH_REQUIRED');
  }

  return request.user.role === 'MANAGER' ? request.user.id : undefined;
}

function managerId(request: Request) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can create projects.', 'FORBIDDEN');
  }

  return request.user.id;
}

export async function projectsController(request: Request, response: Response) {
  response.json({ projects: await getProjects(projectScope(request)) });
}

export async function createProjectController(request: Request, response: Response) {
  const parsed = createProjectSchema.safeParse(request.body);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid project.', 'VALIDATION_ERROR');
  }

  await createProject(managerId(request), parsed.data);
  response.status(201).json({ message: 'New project created successfully' });
}