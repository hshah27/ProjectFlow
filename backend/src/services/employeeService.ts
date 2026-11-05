import { Role } from '@prisma/client';

import { prisma } from '../prisma.js';

export async function getEmployeeList() {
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

export async function getManagers() {
  return prisma.user.findMany({
    where: { role: Role.MANAGER },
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