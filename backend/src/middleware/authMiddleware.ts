import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { config } from '../config.js';

export type AuthenticatedUser = {
  id: string;
  role: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function authMiddleware(request: Request, response: Response, next: NextFunction) {
  const authorization = request.header('authorization');
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;

  if (!token) {
    response.status(401).json({ error: { message: 'Authentication is required.', code: 'AUTH_REQUIRED' } });
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as { sub?: string; role?: string };
    if (!payload.sub || !payload.role) {
      response.status(401).json({ error: { message: 'Invalid authentication token.', code: 'INVALID_TOKEN' } });
      return;
    }

    request.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    response.status(401).json({ error: { message: 'Invalid or expired authentication token.', code: 'INVALID_TOKEN' } });
  }
}
