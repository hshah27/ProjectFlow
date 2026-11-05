import { TaskStatus } from '@prisma/client';

import { AppError } from '../errors.js';
import { prisma } from '../prisma.js';

const CAPACITY_HOURS = 40;
const ACTIVE_TASK_LIMIT = 5;

export type LoadMonitoringStatus =
  | 'MONITORING'
  | 'ELEVATED'
  | 'HIGH'
  | 'CRITICAL';

function calculateStatus(estimatedHours: number, activeTaskCount: number, overdueTaskCount: number) {
  if (estimatedHours / CAPACITY_HOURS >= 1.1) return 'CRITICAL' as const;
  if (estimatedHours > CAPACITY_HOURS || overdueTaskCount > 0) return 'HIGH' as const;
  if (estimatedHours / CAPACITY_HOURS >= 0.9 || activeTaskCount > ACTIVE_TASK_LIMIT) return 'ELEVATED' as const;
  return 'MONITORING' as const;
}

async function assertCanMonitor(managerId: string, role: string, employeeId: string) {
  if (!['MANAGER', 'ADMIN'].includes(role)) {
    throw new AppError(403, 'Only managers can monitor workload.', 'FORBIDDEN');
  }
  if (role === 'ADMIN') return;
  const task = await prisma.task.findFirst({
    where: { assigneeId: employeeId, project: { managerId } },
    select: { id: true },
  });
  if (!task) {
    throw new AppError(404, 'Employee is not part of a project you manage.', 'EMPLOYEE_NOT_FOUND');
  }
}

async function getWorkload(employeeId: string, managerId: string, role: string) {
  const tasks = await prisma.task.findMany({
    where: {
      assigneeId: employeeId,
      ...(role === 'ADMIN' ? {} : { project: { managerId } }),
    },
    select: { estimatedHours: true, status: true, dueDate: true },
  });
  const activeTasks = tasks.filter((task) => task.status !== TaskStatus.DONE);
  const now = new Date();
  const overdueTaskCount = activeTasks.filter(
    (task) => task.dueDate !== null && task.dueDate < now,
  ).length;
  const estimatedHours = activeTasks.reduce((total, task) => total + task.estimatedHours, 0);
  return {
    estimatedHours,
    activeTaskCount: activeTasks.length,
    overdueTaskCount,
    capacity: Math.round((estimatedHours / CAPACITY_HOURS) * 100),
    status: calculateStatus(estimatedHours, activeTasks.length, overdueTaskCount),
  };
}

export async function getMonitoringStatus(managerId: string, role: string, employeeId: string) {
  await assertCanMonitor(managerId, role, employeeId);
  const monitor = await prisma.loadMonitoring.findUnique({
    where: { managerId_employeeId: { managerId, employeeId } },
  });
  if (!monitor) return { monitored: false, status: 'MONITORING' as const, workload: await getWorkload(employeeId, managerId, role) };
  const workload = await getWorkload(employeeId, managerId, role);
  return {
    monitored: monitor.active,
    status: workload.status,
    startedAt: monitor.startedAt,
    workload,
  };
}

export async function startMonitoring(managerId: string, role: string, employeeId: string) {
  await assertCanMonitor(managerId, role, employeeId);
  const workload = await getWorkload(employeeId, managerId, role);
  const monitor = await prisma.loadMonitoring.upsert({
    where: { managerId_employeeId: { managerId, employeeId } },
    create: { managerId, employeeId, status: workload.status, lastEvaluatedAt: new Date() },
    update: { active: true, stoppedAt: null, status: workload.status, lastEvaluatedAt: new Date() },
  });
  return { monitored: true, status: workload.status, startedAt: monitor.startedAt, workload };
}

export async function stopMonitoring(managerId: string, role: string, employeeId: string) {
  await assertCanMonitor(managerId, role, employeeId);
  await prisma.loadMonitoring.update({
    where: { managerId_employeeId: { managerId, employeeId } },
    data: { active: false, stoppedAt: new Date() },
  });
  return { monitored: false, status: 'MONITORING' as const };
}

export async function evaluateMonitoringForEmployee(employeeId: string) {
  const monitors = await prisma.loadMonitoring.findMany({
    where: { employeeId, active: true },
    select: { id: true, managerId: true, status: true, manager: { select: { role: true } } },
  });
  for (const monitor of monitors) {
    const workload = await getWorkload(employeeId, monitor.managerId, monitor.manager.role);
    await prisma.loadMonitoring.update({
      where: { id: monitor.id },
      data: { status: workload.status, lastEvaluatedAt: new Date() },
    });
    const severity = { MONITORING: 0, ELEVATED: 1, HIGH: 2, CRITICAL: 3 };
    if (severity[workload.status] > severity[monitor.status as LoadMonitoringStatus]) {
      await prisma.notification.create({
        data: {
          userId: monitor.managerId,
          type: `LOAD_MONITORING:${employeeId}:${workload.status}`,
          message: `Monitored workload increased to ${workload.status.toLowerCase()} (${workload.capacity}% capacity, ${workload.activeTaskCount} active tasks).`,
        },
      });
    }
  }
}
