import { TaskStatus } from '@prisma/client';
import { z } from 'zod';

import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';

export const assignmentSchema = z.object({
  userId: z.string().trim().min(1, 'A team member is required.'),
});

function initials(fullName: string) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function priorityLabel(priority: number) {
  if (priority <= 1) return 'Urgent' as const;
  if (priority === 2) return 'High Priority' as const;
  return 'Med Priority' as const;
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
          status: true,
          priority: true,
          estimatedHours: true,
          assigneeId: true,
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
    const hours = assignedTasks.reduce((total, task) => total + task.estimatedHours, 0);
    const capacity = Math.round((hours / 40) * 100);
    const status = capacity > 100 ? 'Overloaded' : capacity >= 75 ? 'Optimal' : 'Available';

    return {
      id: user.id,
      initials: initials(user.fullName),
      name: user.fullName,
      role: user.role,
      squad: user.teamName ?? user.department ?? 'Unassigned squad',
      hours,
      capacity,
      status,
      tasks: assignedTasks.map((task) => ({
        task: task.title,
        hours: task.estimatedHours,
        tone: toneForTask(task.priority, task.status),
      })),
    };
  });

  const unassignedTasks = tasks.filter((task) => !task.assigneeId);
  const memberOptions = new Map<string, { id: string; name: string }[]>();
  projects.forEach((project) => {
    const options = project.members.map(({ user }) => ({ id: user.id, name: user.fullName }));
    project.tasks.forEach((task) => memberOptions.set(task.id, options));
  });

  const allocatedHours = tasks.filter((task) => task.assigneeId).reduce((total, task) => total + task.estimatedHours, 0);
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
      priority: priorityLabel(task.priority),
      hours: `${task.estimatedHours}h`,
      department: task.assignee?.department ?? 'Project team',
      options: memberOptions.get(task.id) ?? [],
    })),
  };
}

export async function assignTask(managerId: string, taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { managerId } },
    select: { id: true, projectId: true },
  });
  if (!task) throw new AppError(404, 'Task not found in a project you manage.', 'TASK_NOT_FOUND');

  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId: task.projectId, userId } },
  });
  if (!member) throw new AppError(400, 'That user is not a member of this project.', 'INVALID_ASSIGNEE');

  await prisma.$transaction([
    prisma.task.update({ where: { id: taskId }, data: { assigneeId: userId } }),
    prisma.taskAssignment.upsert({
      where: { taskId_userId: { taskId, userId } },
      update: { assignedAt: new Date() },
      create: { taskId, userId },
    }),
  ]);

  return { taskId, userId };
}