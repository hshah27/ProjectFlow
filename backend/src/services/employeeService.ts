import { Role } from '@prisma/client';

import { prisma } from '../prisma.js';

export async function getEmployees() {
  return prisma.user.findMany({
    where: { role: Role.EMPLOYEE },
    orderBy: { fullName: 'asc' },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      department: true,
      teamName: true,
      departmentProjectId: true,
      createdAt: true,
    },
  });
}