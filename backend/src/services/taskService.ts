import { prisma } from '../prisma.js';

export async function getTasks(userId: string, role: string) {
  const where =
    role === 'ADMIN'
      ? {}
      : role === 'MANAGER'
        ? { project: { managerId: userId } }
        : {
            OR: [
              { assigneeId: userId },
              { assignments: { some: { userId } } },
            ],
          };

  return prisma.task.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      department: true,
      sprint: true,
      status: true,
      priority: true,
      estimatedHours: true,
      dueDate: true,
      projectId: true,
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
      createdAt: true,
      updatedAt: true,
    },
  });
}