import { TaskStatus } from '@prisma/client';
import { z } from 'zod';

import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';
import { evaluateMonitoringForEmployee } from './monitoringService.js';

export const assignmentSchema = z.object({
  userId: z.string().trim().min(1, 'A team member is required.'),
});

export const createTaskSchema = z
  .object({
    projectId: z.string().trim().min(1).optional(),
    title: z.string().trim().min(1, 'A task title is required.'),
    description: z.string().trim().max(2000).optional(),
    department: z.string().trim().max(120).optional(),
    sprint: z.string().trim().max(80).optional(),
    estimatedHours: z.number().int().min(1).max(500),
    priority: z.number().int().min(1).max(4).default(2),
    complexity: z.number().int().min(1).max(5).default(2),
    startDate: z.string().datetime().optional(),
    dueDate: z.string().datetime().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.dueDate) {
        return new Date(data.dueDate) >= new Date(data.startDate);
      }
      return true;
    },
    {
      message: 'Due date cannot be before start date.',
      path: ['dueDate'],
    },
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

function priorityLabel(priority: number) {
  if (priority <= 1) return 'Urgent' as const;
  if (priority === 2) return 'High Priority' as const;
  if (priority === 3) return 'Medium Priority' as const;
  return 'Low Priority' as const;
}

function toneForTask(priority: number, status: TaskStatus) {
  if (priority <= 1) return 'red' as const;
  if (priority === 2) return 'amber' as const;
  if (status === TaskStatus.DONE) return 'green' as const;
  if (status === TaskStatus.IN_PROGRESS) return 'blue' as const;
  return 'muted' as const;
}

export async function getAllocation(managerId: string) {
  const projects = await prisma.project.findMany({
    where: { managerId },
    select: {
      id: true,
      name: true,
      members: {
        select: {
          user: {
            select: { id: true, fullName: true, role: true, teamName: true, department: true },
          },
        },
      },
      tasks: {
        select: {
          id: true,
          title: true,
          description: true,
          department: true,
          sprint: true,
          status: true,
          priority: true,
          complexity: true,
          estimatedHours: true,
          startDate: true,
          endDate: true,
          startedAt: true,
          completedAt: true,
          dueDate: true,
          assigneeId: true,
          projectId: true,
          project: {
            select: { name: true },
          },
          assignee: {
            select: { id: true, fullName: true, role: true, teamName: true, department: true },
          },
        },
      },
    },
  });

  const userMap = new Map<string, { id: string; fullName: string; role: string; teamName: string | null; department: string | null }>();
  const tasks = projects.flatMap((project) => project.tasks);
  projects.flatMap((project) => project.members).forEach(({ user }) => userMap.set(user.id, user));
  tasks.forEach((task) => {
    if (task.assignee) userMap.set(task.assignee.id, task.assignee);
  });

  const members = Array.from(userMap.values()).map((user) => {
    const assignedTasks = tasks.filter((task) => task.assigneeId === user.id);
    const activeTasks = assignedTasks.filter((task) => task.status !== TaskStatus.DONE);
    const hours = activeTasks.reduce((total, task) => total + task.estimatedHours, 0);
    const capacity = Math.round((hours / 40) * 100);
    const status = capacity > 100 ? 'Overloaded' : capacity >= 75 ? 'Optimal' : 'Available';

    return {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      teamName: user.teamName,
      department: user.department,
      hours,
      capacity,
      status,
      tasks: assignedTasks.map((task) => ({
        id: task.id,
        task: task.title,
        description: task.description,
        hours: task.estimatedHours,
        tone: toneForTask(task.priority, task.status),
        status: task.status,
        priority: task.priority,
        priorityLabel: priorityLabel(task.priority),
        complexity: task.complexity,
        sprint: task.sprint,
        department: task.department ?? user.department ?? 'Project team',
        project: task.project.name,
        startDate: task.startDate,
        endDate: task.endDate,
        startedAt: task.startedAt,
        completedAt: task.completedAt,
        dueDate: task.dueDate,
      })),
    };
  });

  const unassignedTasks = tasks.filter((task) => !task.assigneeId);
  const memberOptions = new Map<string, { id: string; name: string }[]>();
  projects.forEach((project) => {
    const options = project.members.map(({ user }) => ({ id: user.id, name: user.fullName }));
    project.tasks.forEach((task) => memberOptions.set(task.id, options));
  });

  const allocatedHours = tasks
    .filter((task) => task.assigneeId && task.status !== TaskStatus.DONE)
    .reduce((total, task) => total + task.estimatedHours, 0);
  const capacityHours = Math.max(userMap.size * 40, 0);
  const completedTasks = tasks.filter((task) => task.status === TaskStatus.DONE).length;

  return {
    metrics: {
      allocatedHours,
      capacityHours,
      overloadedMembers: members.filter((member) => member.status === 'Overloaded').length,
      unassignedTasks: unassignedTasks.length,
      velocity: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
    },
    members,
    queue: unassignedTasks.map((task) => ({
      id: task.id,
      task: task.title,
      description: task.description,
      estimatedHours: task.estimatedHours,
      priorityValue: task.priority,
      complexity: task.complexity,
      sprint: task.sprint,
      startDate: task.startDate,
      dueDate: task.dueDate,
      priority: priorityLabel(task.priority),
      hours: `${task.estimatedHours}h`,
      department: task.department ?? task.assignee?.department ?? 'Project team',
      projectId: task.projectId,
      options: memberOptions.get(task.id) ?? [],
    })),
    projects: projects.map((project) => ({ id: project.id, name: project.name })),
  };
}

export async function createTask(managerId: string, input: CreateTaskInput) {
  const project = input.projectId
    ? await prisma.project.findFirst({ where: { id: input.projectId, managerId }, select: { id: true } })
    : await prisma.project.findFirst({ where: { managerId }, select: { id: true } });

  if (!project) {
    throw new AppError(400, 'Create a project before adding tasks.', 'PROJECT_REQUIRED');
  }

  return prisma.task.create({
    data: {
      projectId: project.id,
      title: input.title,
      description: input.description || null,
      department: input.department || null,
      sprint: input.sprint || null,
      estimatedHours: input.estimatedHours,
      priority: input.priority,
      complexity: input.complexity,
      startDate: input.startDate ? new Date(input.startDate) : null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    },
    select: {
      id: true,
      title: true,
      description: true,
      department: true,
      sprint: true,
      estimatedHours: true,
      priority: true,
      complexity: true,
      startDate: true,
      dueDate: true,
      projectId: true,
    },
  });
}

export async function assignTask(managerId: string, taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { managerId } },
    select: { id: true, title: true },
  });
  if (!task) throw new AppError(404, 'Task not found in a project you manage.', 'TASK_NOT_FOUND');

  await prisma.$transaction(async (transaction) => {
    await transaction.task.update({
      where: { id: taskId },
      data: { assigneeId: userId },
    });
    await transaction.taskAssignment.upsert({
      where: { taskId_userId: { taskId, userId } },
      update: { assignedAt: new Date() },
      create: { taskId, userId },
    });
    await transaction.notification.create({
      data: {
        userId,
        type: `TASK_ASSIGNED:${taskId}`,
        message: `${task.title} has been assigned to you.`,
      },
    });
  });
  await evaluateMonitoringForEmployee(userId);

  return { taskId, userId };
}