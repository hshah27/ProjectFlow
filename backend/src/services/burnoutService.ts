import { TaskStatus } from '@prisma/client';

import { prisma } from '../prisma.js';

const WEEKLY_CAPACITY_HOURS = 40;
const HIGH_LOAD_THRESHOLD = 0.9;
const HIGH_TASK_COUNT_THRESHOLD = 5;
const OVERDUE_TASK_PENALTY_PER_MEMBER = 5;
const TASK_OVERLOAD_PENALTY = 25;

type BurnoutTask = {
  estimatedHours: number;
  status: TaskStatus;
  sprint: string | null;
  dueDate: Date | null;
  completedAt: Date | null;
  assignee: { id: string; fullName: string; department: string | null } | null;
};

type MemberWorkload = {
  id: string;
  fullName: string;
  role: string;
  teamName: string | null;
  estimatedHours: number;
  activeTaskCount: number;
  overdueTaskCount: number;
  completedTaskCount: number;
  department: string | null;
  sprints: Set<string>;
};

function isActiveTask(task: BurnoutTask) {
  return task.status !== TaskStatus.DONE;
}

function buildMemberWorkloads(tasks: BurnoutTask[]) {
  const workloads = new Map<string, MemberWorkload>();

  for (const task of tasks) {
    if (!task.assignee) {
      continue;
    }

    const workload = workloads.get(task.assignee.id) ?? {
      id: task.assignee.id,
      fullName: task.assignee.fullName,
      role: 'EMPLOYEE',
      teamName: null,
      estimatedHours: 0,
      activeTaskCount: 0,
      overdueTaskCount: 0,
      completedTaskCount: 0,
      department: task.assignee.department,
      sprints: new Set<string>(),
    };

    if (isActiveTask(task)) {
      workload.estimatedHours += task.estimatedHours;
      workload.activeTaskCount += 1;
    } else if (task.dueDate && task.completedAt && task.completedAt > task.dueDate) {
      workload.overdueTaskCount += 1;
    }
    if (task.status === TaskStatus.DONE) {
      workload.completedTaskCount += 1;
    }

    if (task.sprint && isActiveTask(task)) {
      workload.sprints.add(task.sprint);
    }

    workloads.set(task.assignee.id, workload);
  }

  return [...workloads.values()];
}

export function calculateHighBurnoutMembers(workloads: MemberWorkload[]) {
  return workloads.filter(
    ({ estimatedHours }) => estimatedHours > WEEKLY_CAPACITY_HOURS
  );
}

export function calculateAverageWeeklyOvertime(workloads: MemberWorkload[]) {
  if (workloads.length === 0) {
    return 0;
  }

  const totalOvertime = workloads.reduce(
    (total, { estimatedHours }) =>
      total + Math.max(0, estimatedHours - WEEKLY_CAPACITY_HOURS),
    0
  );

  return totalOvertime / workloads.length;
}

export function calculateTeamWellBeingScore(
  workloads: MemberWorkload[],
  averageWeeklyOvertime: number,
  overdueTaskCount: number
) {
  if (workloads.length === 0) {
    return 100;
  }

  const highLoadRatio =
    workloads.filter(
      ({ estimatedHours }) =>
        estimatedHours / WEEKLY_CAPACITY_HOURS >= HIGH_LOAD_THRESHOLD
    ).length / workloads.length;
  const overtimePenalty = Math.min(
    50,
    (averageWeeklyOvertime / WEEKLY_CAPACITY_HOURS) * 50
  );
  const highLoadPenalty = highLoadRatio * 30;
  const overdueCompletionPenalty = Math.min(
    25,
    (overdueTaskCount / workloads.length) * OVERDUE_TASK_PENALTY_PER_MEMBER
  );
  const taskOverloadRatio =
    workloads.filter(
      ({ activeTaskCount }) => activeTaskCount > HIGH_TASK_COUNT_THRESHOLD
    ).length / workloads.length;
  const taskOverloadPenalty = taskOverloadRatio * TASK_OVERLOAD_PENALTY;

  return Math.round(
    Math.max(
      0,
      100 -
        overtimePenalty -
        highLoadPenalty -
        overdueCompletionPenalty -
        taskOverloadPenalty
    )
  );
}

export function calculateSustainedHighLoad(workloads: MemberWorkload[]) {
  return workloads.filter(
    ({ estimatedHours, sprints }) =>
      estimatedHours / WEEKLY_CAPACITY_HOURS >= HIGH_LOAD_THRESHOLD &&
      sprints.size >= 3
  );
}

type RiskStatus = 'high' | 'elevated' | 'healthy';

function getRiskStatus(workload: MemberWorkload): RiskStatus {
  if (
    workload.estimatedHours > WEEKLY_CAPACITY_HOURS ||
    workload.overdueTaskCount > 0 
  ) {
    return 'high';
  }

  if (
    workload.estimatedHours / WEEKLY_CAPACITY_HOURS >= HIGH_LOAD_THRESHOLD ||
    workload.activeTaskCount > HIGH_TASK_COUNT_THRESHOLD
  ) {
    return 'elevated';
  }

  return 'healthy';
}

function getMemberRisk(workload: MemberWorkload): RiskStatus | 'critical' {
  return workload.estimatedHours / WEEKLY_CAPACITY_HOURS >= 1.1
    ? 'critical'
    : getRiskStatus(workload);
}

function getMemberMessage(
  workload: MemberWorkload,
  riskLevel: RiskStatus | 'critical',
) {
  if (riskLevel === 'critical') {
    return `Fatigue score elevated (${Math.round(
      Math.min(100, (workload.estimatedHours / WEEKLY_CAPACITY_HOURS) * 80 + workload.overdueTaskCount * 5),
    )}/100)`;
  }
  if (riskLevel === 'high') {
    return workload.overdueTaskCount > 0
      ? `${workload.overdueTaskCount} late completion${workload.overdueTaskCount === 1 ? '' : 's'}`
      : 'Workload is above weekly capacity';
  }
  if (riskLevel === 'elevated') {
    return `${workload.activeTaskCount} active tasks require monitoring`;
  }
  return 'Balanced work pattern • Healthy sprint rhythm';
}

export async function getBurnoutMembers(
  userId: string,
  role: string,
  filters: { department?: string; riskStatus?: string } = {},
) {
  const tasks = await prisma.task.findMany({
    where:
      role === 'ADMIN'
        ? filters.department
          ? { assignee: { department: filters.department } }
          : {}
        : {
            project: { managerId: userId },
            ...(filters.department
              ? { assignee: { department: filters.department } }
              : {}),
          },
    select: {
      estimatedHours: true,
      status: true,
      sprint: true,
      dueDate: true,
      completedAt: true,
      assignee: {
        select: {
          id: true,
          fullName: true,
          department: true,
          role: true,
          teamName: true,
        },
      },
    },
  });
  const workloads = buildMemberWorkloads(tasks);
  const activeMonitors = await prisma.loadMonitoring.findMany({
    where: {
      managerId: userId,
      active: true,
      employeeId: { in: workloads.map((workload) => workload.id) },
    },
    select: { employeeId: true, status: true },
  });
  const monitorMap = new Map(
    activeMonitors.map((monitor) => [monitor.employeeId, monitor.status]),
  );
  const members = workloads
    .map((workload) => {
      const riskLevel = getMemberRisk(workload);
      const filterRisk = riskLevel === 'critical' ? 'high' : riskLevel;
      if (filters.riskStatus && filterRisk !== filters.riskStatus) {
        return null;
      }

      const capacity = Math.round(
        (workload.estimatedHours / WEEKLY_CAPACITY_HOURS) * 100,
      );
      const offHours = workload.overdueTaskCount > 0 ? 'High' : 'Minimal';
      const needsRedistribution =
        capacity > 100 || workload.activeTaskCount > HIGH_TASK_COUNT_THRESHOLD;
      const redistributionCount = Math.max(
        1,
        workload.activeTaskCount - HIGH_TASK_COUNT_THRESHOLD,
      );
      const action1 =
        riskLevel === 'critical' || riskLevel === 'high'
          ? 'Schedule 1-on-1'
          : riskLevel === 'elevated'
            ? 'Monitor Load'
            : 'Healthy Load Rhythm';
      const action2 =
        riskLevel === 'healthy'
          ? 'Can Absorb 1 Task'
          : needsRedistribution
            ? `Redistribute ${redistributionCount} Task${redistributionCount === 1 ? '' : 's'}`
            : riskLevel === 'elevated'
              ? 'Re-focus Task Scopes'
              : 'Review Task Balance';
      return {
        id: workload.id,
        initials: workload.fullName
          .split(/\s+/)
          .map((part) => part[0] ?? '')
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        name: workload.fullName,
        role: workload.role === 'EMPLOYEE' ? 'Team Member' : workload.role,
        squad: workload.teamName ?? workload.department ?? 'Project Team',
        risk:
          riskLevel === 'critical'
            ? 'CRITICAL RISK'
            : riskLevel === 'high'
              ? 'HIGH RISK'
              : riskLevel === 'elevated'
                ? 'ELEVATED RISK'
                : 'OPTIMAL / HEALTHY',
        riskLevel,
        message: getMemberMessage(workload, riskLevel),
        metrics: [
          {
            title: 'Workload Capacity',
            value: `${capacity}%`,
            detail: `(${workload.estimatedHours}h / ${WEEKLY_CAPACITY_HOURS}h)`,
            valueClass: capacity > 100 ? 'metric-red' : capacity >= 90 ? 'metric-amber' : 'metric-green',
            progressClass: capacity > 100 ? 'progress-red-100' : capacity >= 90 ? 'progress-amber-95' : 'progress-green-60',
          },
          {
            title: 'Off-hours Slack',
            value: offHours,
            detail: workload.overdueTaskCount > 0 ? 'Activity needs review' : 'No late activity recorded',
            valueClass: offHours === 'High' ? 'metric-amber' : 'metric-green',
          },
          {
            title: 'Weekend Activity',
            value: `${workload.completedTaskCount} Completions`,
            detail: `${workload.activeTaskCount} active tasks`,
            valueClass: workload.completedTaskCount > 0 ? 'metric-amber' : 'metric-green',
          },
          {
            title: 'Time-off Balance',
            value: 'Not tracked',
            detail: 'PTO data is not available',
            valueClass: 'metric-white',
          },
        ],
        action1,
        action2,
        action1Icon:
          riskLevel === 'critical' || riskLevel === 'high'
            ? 'calendar'
            : riskLevel === 'healthy'
              ? undefined
              : 'eye',
        action1Type:
          riskLevel === 'critical'
            ? 'red'
            : riskLevel === 'healthy'
              ? 'dark'
              : 'blue',
        healthy: riskLevel === 'healthy',
        monitored: monitorMap.has(workload.id),
        monitoringStatus: monitorMap.get(workload.id),
      };
    })
    .filter((member): member is NonNullable<typeof member> => member !== null)
    .sort((left, right) => {
      const order = { critical: 0, high: 1, elevated: 2, healthy: 3 };
      return order[left.riskLevel] - order[right.riskLevel];
    });

  return { members, monitoredMembers: members.length };
}

export async function getBurnoutAnalytics(
  userId: string,
  role: string,
  filters: { department?: string; riskStatus?: string } = {}
) {
  const tasks = await prisma.task.findMany({
    where:
      role === 'ADMIN'
        ? filters.department
          ? { assignee: { department: filters.department } }
          : {}
        : {
            project: { managerId: userId },
            ...(filters.department
              ? { assignee: { department: filters.department } }
              : {}),
          },
    select: {
      estimatedHours: true,
      status: true,
      sprint: true,
      dueDate: true,
      completedAt: true,
      assignee: { select: { id: true, fullName: true, department: true } },
    },
  });
  const workloads = buildMemberWorkloads(tasks);
  const riskStatusCounts = workloads.reduce<Record<RiskStatus, number>>(
    (counts, workload) => {
      counts[getRiskStatus(workload)] += 1;
      return counts;
    },
    { high: 0, elevated: 0, healthy: 0 }
  );
  const filteredWorkloads = filters.riskStatus
    ? workloads.filter((workload) => getRiskStatus(workload) === filters.riskStatus)
    : workloads;
  const highBurnoutMembers = calculateHighBurnoutMembers(filteredWorkloads);
  const averageWeeklyOvertime = calculateAverageWeeklyOvertime(filteredWorkloads);
  const overdueCompletedTasks = filteredWorkloads.reduce(
    (total, workload) => total + workload.overdueTaskCount,
    0
  );
  const overloadedTaskMembers = filteredWorkloads.filter(
    ({ activeTaskCount }) => activeTaskCount > HIGH_TASK_COUNT_THRESHOLD
  );
  const teamWellBeingScore = calculateTeamWellBeingScore(
    filteredWorkloads,
    averageWeeklyOvertime,
    overdueCompletedTasks
  );
  const sustainedHighLoadMembers = calculateSustainedHighLoad(filteredWorkloads);

  return {
    highBurnoutMembers: highBurnoutMembers.length,
    averageWeeklyOvertime: Number(averageWeeklyOvertime.toFixed(1)),
    teamWellBeingScore,
    sustainedHighLoadMembers: sustainedHighLoadMembers.length,
    overdueCompletedTasks,
    overloadedTaskMembers: overloadedTaskMembers.length,
    monitoredMembers: filteredWorkloads.length,
    riskStatusCounts,
  };
}
