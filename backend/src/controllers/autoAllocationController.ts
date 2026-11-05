import type { Request, Response } from 'express';

import { AppError } from '../errors.js';
import { notifyAllocationChanged } from '../realtime/allocationSocket.js';
import { notifyTasksChanged } from '../realtime/taskSocket.js';
import { autoAssignSchema, autoAssignTasks } from '../services/autoAllocationService.js';

export async function autoAssignController(request: Request, response: Response) {
  if (!request.user || !['MANAGER', 'ADMIN'].includes(request.user.role)) {
    throw new AppError(403, 'Only managers can access team allocation.', 'FORBIDDEN');
  }

  const parsed = autoAssignSchema.safeParse(request.body ?? {});
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid auto-assign request.', 'VALIDATION_ERROR');
  }

  const managerId = request.user.id;
  const result = await autoAssignTasks(managerId, parsed.data);
  if (result.applied && result.suggestions.length) notifyAllocationChanged(managerId);
  for (const suggestion of result.suggestions) notifyTasksChanged(suggestion.userId);
  response.json(result);
}
