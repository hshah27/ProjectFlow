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

app.post('/api/auth/register', async (request: Request, response: Response) => {
  try {
    const { fullName, email, password, role, department } = request.body as {
      fullName?: string;
      email?: string;
      password?: string;
      role?: string;
      department?: string;
    };

    if (!fullName?.trim() || !email?.trim() || !password) {
      response.status(400).json({ message: 'Full name, email, and password are required.' });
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
        department: department?.trim() || undefined
      }
    });

    response.status(201).json({
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
      message: 'Account created successfully.'
    });
  } catch {
    response.status(500).json({ message: 'Unable to create the account.' });
  }
});

app.post('/api/auth/login', async (request: Request, response: Response) => {
  try {
    const { email, password } = request.body as { email?: string; password?: string };
    if (!email?.trim() || !password) {
      response.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      response.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const token = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' });
    response.json({
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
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
