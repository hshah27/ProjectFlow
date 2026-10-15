import { Role, TaskStatus } from '@prisma/client';
import { z } from 'zod';

import { scoreMatch } from '../ml/taskMatcher.js';
import { prisma } from '../prisma.js';
import { assignTask } from './allocationService.js';

const WEEKLY_CAPACITY_HOURS = 40;
// Below this predicted success probability the task is left in the queue for a manager to assign manually.
const MIN_CONFIDENCE = 0.4;

export const autoAssignSchema = z.object({
  taskIds: z.array(z.string().trim().min(1)).optional(),
  dryRun: z.boolean().default(false),
});

export type AutoAssignInput = z.infer<typeof autoAssignSchema>;

type Suggestion = {
  taskId: string;
  taskTitle: string;
  estimatedHours: number;
  complexity: 'Low' | 'Medium' | 'High';
  userId: string;
  userName: string;
  department: string | null;
  confidence: number;
  matchedSkills: string[];
  requiredSkills: string[];
  hoursAfter: number;
  reason: string;
};

type Skipped = { taskId: string; taskTitle: string; reason: string };

function toSkillList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function buildReason(matched: string[], required: string[], departmentMatch: number, headroom: number) {
  const parts: string[] = [];
  if (required.length) parts.push(`${matched.length}/${required.length} required skills matched`);
  if (departmentMatch === 1) parts.push('same department');
  else if (departmentMatch === 0.5) parts.push('full-stack coverage');
  parts.push(`${headroom}h free capacity left after assignment`);
  return parts.join(' · ');
}

export async function autoAssignTasks(managerId: string, input: AutoAssignInput) {
  const [projects, employees] = await Promise.all([
    prisma.project.findMany({
      where: { managerId },
      select: {
        tasks: {
          select: {
            id: true,
            title: true,
            description: true,
            department: true,
            priority: true,
            complexity: true,
            estimatedHours: true,
            assigneeId: true,
            status: true,
          },
        },
      },
    }),
    // Same candidate pool as the manual Assign Task screen: every employee account.
    prisma.user.findMany({
      where: { role: Role.EMPLOYEE },
      select: { id: true, fullName: true, department: true, skills: true },
    }),
  ]);

  const tasks = projects.flatMap((project) => project.tasks);

  // Current load per person, calculated exactly like the manual allocation board does.
  const load = new Map<string, number>();
  tasks.forEach((task) => {
    if (task.assigneeId) load.set(task.assigneeId, (load.get(task.assigneeId) ?? 0) + task.estimatedHours);
  });

  const selected = input.taskIds ? new Set(input.taskIds) : null;
  const pending = tasks
    .filter((task) => !task.assigneeId && task.status !== TaskStatus.DONE && (!selected || selected.has(task.id)))
    // urgent first, then the biggest tasks (hardest to place) before small ones
    .sort((a, b) => a.priority - b.priority || b.estimatedHours - a.estimatedHours);

  const suggestions: Suggestion[] = [];
  const skipped: Skipped[] = [];

  if (!employees.length) {
    pending.forEach((task) => skipped.push({ taskId: task.id, taskTitle: task.title, reason: 'There are no employees to assign to.' }));
    return { applied: false, suggestions, skipped };
  }

  for (const task of pending) {
    const scored = employees
      .map((user) => {
        const availableHours = Math.max(WEEKLY_CAPACITY_HOURS - (load.get(user.id) ?? 0), 0);
        const match = scoreMatch({
          title: task.title,
          description: task.description,
          taskDepartment: task.department,
          estimatedHours: task.estimatedHours,
          complexityLevel: task.complexity,
          employeeSkills: toSkillList(user.skills),
          employeeDepartment: user.department,
          availableHours,
        });
        return { user, availableHours, match };
      })
      // never push someone past 40h automatically
      .filter((entry) => entry.availableHours >= task.estimatedHours)
      .sort((a, b) => b.match.score - a.match.score);

    const best = scored[0];
    if (!best) {
      skipped.push({
        taskId: task.id,
        taskTitle: task.title,
        reason: `No team member has ${task.estimatedHours}h of free capacity.`,
      });
      continue;
    }
    if (best.match.score < MIN_CONFIDENCE) {
      skipped.push({
        taskId: task.id,
        taskTitle: task.title,
        reason: `Best match is only ${Math.round(best.match.score * 100)}% confident. Assign manually.`,
      });
      continue;
    }

    load.set(best.user.id, (load.get(best.user.id) ?? 0) + task.estimatedHours);
    const headroom = best.availableHours - task.estimatedHours;
    suggestions.push({
      taskId: task.id,
      taskTitle: task.title,
      estimatedHours: task.estimatedHours,
      complexity: best.match.complexity,
      userId: best.user.id,
      userName: best.user.fullName,
      department: best.user.department,
      confidence: Math.round(best.match.score * 100),
      matchedSkills: best.match.matchedSkills,
      requiredSkills: best.match.requiredSkills,
      hoursAfter: WEEKLY_CAPACITY_HOURS - headroom,
      reason: buildReason(best.match.matchedSkills, best.match.requiredSkills, best.match.departmentMatch, headroom),
    });
  }

  if (input.dryRun) {
    return { applied: false, suggestions, skipped };
  }

  // Apply through the same function the manual flow uses, so validation and records are identical.
  const applied: Suggestion[] = [];
  for (const suggestion of suggestions) {
    try {
      await assignTask(managerId, suggestion.taskId, suggestion.userId);
      applied.push(suggestion);
    } catch (error) {
      skipped.push({
        taskId: suggestion.taskId,
        taskTitle: suggestion.taskTitle,
        reason: error instanceof Error ? error.message : 'Assignment failed.',
      });
    }
  }

  return { applied: true, suggestions: applied, skipped };
}
