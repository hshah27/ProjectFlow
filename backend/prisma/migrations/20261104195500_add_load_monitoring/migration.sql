CREATE TABLE "LoadMonitoring" (
    "id" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'MONITORING',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "stoppedAt" TIMESTAMP(3),
    "lastEvaluatedAt" TIMESTAMP(3),
    CONSTRAINT "LoadMonitoring_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LoadMonitoring_managerId_employeeId_key" ON "LoadMonitoring"("managerId", "employeeId");
CREATE INDEX "LoadMonitoring_employeeId_active_idx" ON "LoadMonitoring"("employeeId", "active");
ALTER TABLE "LoadMonitoring" ADD CONSTRAINT "LoadMonitoring_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LoadMonitoring" ADD CONSTRAINT "LoadMonitoring_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
