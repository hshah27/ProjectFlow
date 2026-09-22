import cors from 'cors';
import express from 'express';

import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { authRoutes } from './routes/authRoutes.js';
import { allocationRoutes } from './routes/allocationRoutes.js';

export const app = express();

app.use(cors({ origin: config.frontendOrigin }));
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/allocation', allocationRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
