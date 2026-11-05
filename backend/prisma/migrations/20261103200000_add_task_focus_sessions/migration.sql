CREATE TABLE "TaskFocusSession" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "durationSeconds" INTEGER,

    CONSTRAINT "TaskFocusSession_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TaskFocusSession_taskId_userId_idx" ON "TaskFocusSession"("taskId", "userId");
CREATE INDEX "TaskFocusSession_userId_endedAt_idx" ON "TaskFocusSession"("userId", "endedAt");

ALTER TABLE "TaskFocusSession"
ADD CONSTRAINT "TaskFocusSession_taskId_fkey"
FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TaskFocusSession"
ADD CONSTRAINT "TaskFocusSession_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
