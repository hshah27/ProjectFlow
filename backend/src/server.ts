import 'dotenv/config';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, Role } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT ?? 4000);
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('JWT_SECRET is required. Create backend/.env from backend/.env.example.');
}

app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api/auth/me', async (request: Request, response: Response) => {
  try {
    const authorization = request.header('authorization');
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7)
      : undefined;

    if (!token) {
      response.status(401).json({ message: 'Authentication is required.' });
      return;
    }

    const payload = jwt.verify(token, jwtSecret) as { sub?: string };
    if (!payload.sub) {
      response.status(401).json({ message: 'Invalid authentication token.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        department: true,
        teamName: true,
        departmentProjectId: true,
        createdAt: true
      }
    });

    if (!user) {
      response.status(404).json({ message: 'User profile not found.' });
      return;
    }

    response.json({ user });
  } catch {
    response.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
});

app.post('/api/auth/register', async (request: Request, response: Response) => {
  try {
    const { fullName, email, password, role, department, teamName, departmentProjectId } = request.body as {
      fullName?: string;
      email?: string;
      password?: string;
      role?: string;
      department?: string;
      teamName?: string;
      departmentProjectId?: string;
    };

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !password ||
      !teamName?.trim() ||
      !department?.trim() ||
      !departmentProjectId?.trim()
    ) {
      response.status(400).json({
        message:
          'Full name, email, password, team name, department, and department/project ID are required.'
      });
      return;
    }

    if (password.length < 6) {
      response.status(400).json({ message: 'Password must be at least 6 characters.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      response.status(409).json({ message: 'An account with this email already exists.' });
      return;
    }

    const selectedRole = role?.toUpperCase() === 'MANAGER' ? Role.MANAGER : Role.EMPLOYEE;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        role: selectedRole,
        department: department?.trim() || undefined,
        teamName: teamName?.trim() || undefined,
        departmentProjectId: departmentProjectId?.trim() || undefined
      }
    });

    response.status(201).json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        teamName: user.teamName,
        departmentProjectId: user.departmentProjectId
      },
      message: 'Account created successfully.'
    });
  } catch (error) {
    console.error('Registration failed:', error);
    response.status(500).json({ message: 'Unable to create the account.' });
  }
});

app.post('/api/auth/login', async (request: Request, response: Response) => {
  try {
    const { email, password, teamName, department, departmentProjectId } = request.body as {
      email?: string;
      password?: string;
      teamName?: string;
      department?: string;
      departmentProjectId?: string;
    };
    if (
      !email?.trim() ||
      !password ||
      !teamName?.trim() ||
      !department?.trim() ||
      !departmentProjectId?.trim()
    ) {
      response.status(400).json({
        message: 'Email, password, team name, department, and department/project ID are required.'
      });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    const hasWorkspaceDetails = Boolean(
      user?.teamName?.trim() || user?.department?.trim() || user?.departmentProjectId?.trim()
    );
    const workspaceDetailsMatch =
      !hasWorkspaceDetails ||
      (user?.teamName?.trim().toLowerCase() === teamName.trim().toLowerCase() &&
        user?.department?.trim().toLowerCase() === department.trim().toLowerCase() &&
        user?.departmentProjectId?.trim().toLowerCase() ===
          departmentProjectId.trim().toLowerCase());

    if (
      !user ||
      !(await bcrypt.compare(password, user.passwordHash)) ||
      !workspaceDetailsMatch
    ) {
      response.status(401).json({
        message: 'Invalid credentials.'
      });
      return;
    }

    const token = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' });
    response.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        teamName: user.teamName,
        departmentProjectId: user.departmentProjectId
      }
    });
  } catch {
    response.status(500).json({ message: 'Unable to log in.' });
  }
});

const server = app.listen(port, () => {
  console.log(`ProjectFlow API running at http://localhost:${port}`);
});

const shutdown = async () => {
  await prisma.$disconnect();
  server.close();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
