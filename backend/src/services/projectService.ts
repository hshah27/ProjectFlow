import { ProjectStatus } from '@prisma/client';
import { z } from 'zod';

import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1, 'A project name is required.').max(200),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(ProjectStatus).default(ProjectStatus.PLANNING),
    startDate: z.string().trim().min(1, 'A start date is required.').refine(isValidDate, 'Start date must be a valid date.'),
    dueDate: z.string().trim().min(1, 'An end date is required.').refine(isValidDate, 'End date must be a valid date.'),
  })
  .refine((project) => new Date(project.dueDate) > new Date(project.startDate), {
    message: 'End date must be after the start date.',
    path: ['dueDate'],
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

function isValidDate(value: string) {
  return !Number.isNaN(Date.parse(value));
}

type ProjectFilter = {
  managerId?: string;
  employeeId?: string;
};

export async function getProjects(filter?: ProjectFilter) {
  const where = filter?.managerId
    ? { managerId: filter.managerId }
    : filter?.employeeId
      ? {
          tasks: {
            some: {
              OR: [
                { assigneeId: filter.employeeId },
                { assignments: { some: { userId: filter.employeeId } } },
              ],
            },
          },
        }
      : undefined;

  return prisma.project.findMany({
    where,
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      startDate: true,
      dueDate: true,
      createdAt: true,
    },
  });
}

export async function createProject(managerId: string, input: CreateProjectInput) {
  const project = await prisma.project.create({
    data: {
      name: input.name,
      description: input.description || null,
      status: input.status,
      startDate: new Date(input.startDate),
      dueDate: new Date(input.dueDate),
      managerId,
    },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      startDate: true,
      dueDate: true,
      managerId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!project) {
    throw new AppError(500, 'The project could not be created.', 'PROJECT_CREATE_FAILED');
  }

  return project;
}