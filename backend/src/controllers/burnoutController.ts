import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import {
  getBurnoutAnalytics,
  getBurnoutMembers,
} from '../services/burnoutService.js';

export async function burnoutAnalyticsController(
  request: Request,
  response: Response
) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const department =
    typeof request.query.department === 'string'
      ? request.query.department
      : undefined;
  const riskStatus =
    typeof request.query.riskStatus === 'string'
      ? request.query.riskStatus
      : undefined;

  response.json({
    analytics: await getBurnoutAnalytics(request.user.id, request.user.role, {
      department,
      riskStatus,
    }),
  });
}

export async function burnoutMembersController(
  request: Request,
  response: Response,
) {
  if (!request.user) {
    throw new AppError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const department =
    typeof request.query.department === 'string'
      ? request.query.department
      : undefined;
  const riskStatus =
    typeof request.query.riskStatus === 'string'
      ? request.query.riskStatus
      : undefined;

  response.json({
    ...(await getBurnoutMembers(request.user.id, request.user.role, {
      department,
      riskStatus,
    })),
  });
}
