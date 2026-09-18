import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { z } from 'zod';

import { config } from '../config.js';
import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required.'),
  email: z.string().trim().email('A valid email is required.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  role: z.enum(['employee', 'manager', 'admin']).default('employee'),
  department: z.string().trim().min(1, 'Department is required.'),
  teamName: z.string().trim().min(1, 'Team name is required.'),
  departmentProjectId: z.string().trim().min(1, 'Department/project ID is required.'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('A valid email is required.'),
  password: z.string().min(1, 'Password is required.'),
  department: z.string().trim().min(1, 'Department is required.'),
  teamName: z.string().trim().min(1, 'Team name is required.'),
  departmentProjectId: z.string().trim().min(1, 'Department/project ID is required.'),
});

const userSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  department: true,
  teamName: true,
  departmentProjectId: true,
  createdAt: true,
} as const;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

function publicUser(user: { id: string; fullName: string; email: string; role: Role; department: string | null; teamName: string | null; departmentProjectId: string | null; createdAt?: Date }) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    department: user.department,
    teamName: user.teamName,
    departmentProjectId: user.departmentProjectId,
    ...(user.createdAt ? { createdAt: user.createdAt } : {}),
  };
}

export async function register(input: RegisterInput) {
  const email = input.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');
  }

  const [department, team] = await Promise.all([
    prisma.department.upsert({
      where: { name: input.department },
      update: {},
      create: { name: input.department },
    }),
    prisma.team.upsert({
      where: { name: input.teamName },
      update: {},
      create: { name: input.teamName },
    }),
  ]);

  const passwordHash = await bcrypt.hash(input.password, 12);
  const role = input.role === 'manager' ? Role.MANAGER : input.role === 'admin' ? Role.ADMIN : Role.EMPLOYEE;
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email,
      passwordHash,
      role,
      department: input.department,
      teamName: input.teamName,
      departmentProjectId: input.departmentProjectId,
      departmentRelation: { connect: { id: department.id } },
      team: { connect: { id: team.id } },
    },
    select: userSelect,
  });

  return publicUser(user);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  const workspaceDetailsMatch =
    user?.teamName?.toLowerCase() === input.teamName.toLowerCase() &&
    user?.department?.toLowerCase() === input.department.toLowerCase() &&
    user?.departmentProjectId?.toLowerCase() === input.departmentProjectId.toLowerCase();

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash)) || !workspaceDetailsMatch) {
    throw new AppError(401, 'Invalid credentials.', 'INVALID_CREDENTIALS');
  }

  return {
    token: jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: '7d' }),
    user: publicUser(user),
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: userSelect });
  if (!user) {
    throw new AppError(404, 'User profile not found.', 'USER_NOT_FOUND');
  }
  return publicUser(user);
}
