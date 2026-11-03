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
  estimatedHours: number;
  activeTaskCount: number;
  overdueTaskCount: number;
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
      estimatedHours: 0,
      activeTaskCount: 0,
      overdueTaskCount: 0,
      department: task.assignee.department,
      sprints: new Set<string>(),
    };

    if (isActiveTask(task)) {
      workload.estimatedHours += task.estimatedHours;
      workload.activeTaskCount += 1;
    } else if (task.dueDate && task.completedAt && task.completedAt > task.dueDate) {
      workload.overdueTaskCount += 1;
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
