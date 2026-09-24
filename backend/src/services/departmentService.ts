import { prisma } from '../prisma.js';

export async function getDepartments() {
  return prisma.department.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
    },
  });
}