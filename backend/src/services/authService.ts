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
});

export const updateProfileSchema = z.object({
  skills: z.array(z.string().trim().min(1)).max(30),
});

export const loginSchema = z.object({
  email: z.string().trim().email('A valid email is required.'),
  password: z.string().min(1, 'Password is required.'),
});

const userSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  department: true,
  skills: true,
  teamName: true,
  departmentProjectId: true,
  createdAt: true,
} as const;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

function publicUser(user: { id: string; fullName: string; email: string; role: Role; department: string | null; skills: unknown; teamName: string | null; departmentProjectId: string | null; createdAt?: Date }) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    department: user.department,
    skills: Array.isArray(user.skills) ? user.skills : [],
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

  const department = await prisma.department.upsert({
    where: { name: input.department },
    update: {},
    create: { name: input.department },
  });
  const passwordHash = await bcrypt.hash(input.password, 12);
  const role = input.role === 'manager' ? Role.MANAGER : input.role === 'admin' ? Role.ADMIN : Role.EMPLOYEE;
  const skills = role === Role.EMPLOYEE ? getDefaultSkills(input.department) : [];
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email,
      passwordHash,
      role,
      department: input.department,
      skills,
      teamName: null,
      departmentProjectId: null,
      departmentRelation: { connect: { id: department.id } },
    },
    select: userSelect,
  });

  return publicUser(user);
}

const defaultSkillsByDepartment: Record<string, string[]> = {
  backend: ['REST API', 'JavaScript', 'SQL', 'NoSQL', 'Debugging', 'Troubleshooting'],
  frontend: ['HTML', 'CSS', 'JavaScript', 'React', 'Responsive Design', 'Debugging'],
  fullstack: ['REST API', 'JavaScript', 'SQL', 'React', 'Node.js', 'Debugging'],
  database: ['SQL', 'NoSQL', 'Database Design', 'Data Modeling', 'Debugging'],
  qa: ['Test Planning', 'Manual Testing', 'Automation Testing', 'Debugging', 'Troubleshooting'],
  devops: ['CI/CD', 'Docker', 'Cloud Platforms', 'Monitoring', 'Troubleshooting'],
};

function getDefaultSkills(department: string) {
  const normalizedDepartment = department.trim().toLowerCase();
  const matchedDepartment = Object.keys(defaultSkillsByDepartment).find((name) => normalizedDepartment.includes(name));

  return matchedDepartment ? defaultSkillsByDepartment[matchedDepartment] : [];
}

export async function updateProfile(userId: string, input: z.infer<typeof updateProfileSchema>) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      skills: [...new Set(input.skills.map((skill) => skill.trim()).filter(Boolean))],
    },
    select: userSelect,
  });

  return publicUser(user);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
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
