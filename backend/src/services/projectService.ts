import { prisma } from '../prisma.js';

export async function getProjects(managerId: string) {
  return prisma.project.findMany({
    where: { managerId },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
    },
  });
}