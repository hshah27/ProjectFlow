import { prisma } from '../prisma.js';

function utcDateOnly(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export async function createDueDateNotifications(userId: string) {
  const today = new Date();
  const tomorrow = utcDateOnly(today) + 24 * 60 * 60 * 1000;
  const tasks = await prisma.task.findMany({
    where: {
      status: { not: 'DONE' },
      dueDate: { not: null },
      OR: [
        { assigneeId: userId },
        { assignments: { some: { userId } } },
      ],
    },
    select: { id: true, title: true, dueDate: true },
  });

  for (const task of tasks) {
    if (!task.dueDate || utcDateOnly(task.dueDate) !== tomorrow) continue;

    const type = `TASK_DUE_SOON:${task.id}`;
    const existing = await prisma.notification.findFirst({
      where: { userId, type },
      select: { id: true },
    });
    if (existing) continue;

    await prisma.notification.create({
      data: {
        userId,
        type,
        message: `Task "${task.title}" is due tomorrow.`,
      },
    });
  }
}

export async function getNotifications(userId: string) {
  await createDueDateNotifications(userId);
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: {
      id: true,
      type: true,
      message: true,
      readAt: true,
      createdAt: true,
    },
  });
}
