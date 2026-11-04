import cors from 'cors';
import express from 'express';

import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { authRoutes } from './routes/authRoutes.js';
import { allocationRoutes } from './routes/allocationRoutes.js';
import { departmentRoutes } from './routes/departmentRoutes.js';
import { employeeRoutes } from './routes/employeeRoutes.js';
import { createProjectRoutes, projectRoutes } from './routes/projectRoutes.js';
import { taskRoutes } from './routes/taskRoutes.js';
import { notificationRoutes } from './routes/notificationRoutes.js';
import { monitoringRoutes } from './routes/monitoringRoutes.js';
import { burnoutRoutes } from './routes/burnoutRoutes.js';

export const app = express();

app.use(cors({ origin: config.frontendOrigin }));
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/allocation', allocationRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/getprojectlist', projectRoutes);
app.use('/api/createproject', createProjectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/burnout', burnoutRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
