import { Router } from 'express';

import { loginController, meController, registerController, updateMeController } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRoutes = Router();

authRoutes.post('/register', asyncHandler(registerController));
authRoutes.post('/login', asyncHandler(loginController));
authRoutes.get('/me', authMiddleware, asyncHandler(meController));
authRoutes.patch('/me', authMiddleware, asyncHandler(updateMeController));
