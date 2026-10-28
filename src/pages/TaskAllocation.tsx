import {
  Check,
  ChevronDown,
  Download,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

import {
  assignTask,
  autoAssignTasks,
  getDepartments,
  getAllocation,
  getAllocationWebSocketUrl,
} from "../services/api";
import { AppNavbar } from "../components/AppNavbar";
import { complexityLabel } from "../utils/taskLabels";

type MemberStatus = "Overloaded" | "Optimal" | "Available";

type TaskTone = "red" | "amber" | "green" | "blue" | "muted";

type AllocationTask = {
  id: string;
  task: string;
  description: string | null;
  hours: number;
  tone: TaskTone;
  status: string;
  priority: number;
  priorityLabel: string;
  complexity: number;
  sprint: string | null;
  department: string;
  project: string;
  startDate: string | null;
  endDate: string | null;
  dueDate: string | null;
};

type Member = {
  initials: string;
  name: string;
  role: string;
  squad: string;
  department?: string | null;
  hours: number;
  capacity: number;
  status: MemberStatus;
  tasks: AllocationTask[];
};

type QueueTask = {
  id: string;
  task: string;
  priority: "Urgent" | "High Priority" | "Med Priority";
  complexity: number;
  hours: string;
  department: string;
  options: Array<{ id: string; name: string }>;
};

type AllocationMetrics = {
  allocatedHours: number;
  capacityHours: number;
  overloadedMembers: number;
  unassignedTasks: number;
  velocity: number;
};

type AllocationResponse = {
  metrics: AllocationMetrics;
  members: Array<{
    id: string;
    fullName: string;
    role: string;
    teamName: string | null;
    department: string | null;
    hours: number;
    capacity: number;
    status: MemberStatus;
    tasks: AllocationTask[];
  }>;
  queue: Array<{
    id: string;
    task: string;
    priority: QueueTask["priority"];
    complexity: number;
    hours: string;
    department: string;
    options: Array<{ id: string; name: string }>;
  }>;
};

type DepartmentsResponse = {
  departments: Array<{ id: string; name: string }>;
};

type AutoAssignSuggestion = {
  taskId: string;
  taskTitle: string;
  estimatedHours: number;
  complexity: "Low" | "Medium" | "High";
  userId: string;
  userName: string;
  confidence: number;
  reason: string;
  hoursAfter: number;
};

type AutoAssignResponse = {
  applied: boolean;
  suggestions: AutoAssignSuggestion[];
  skipped: Array<{ taskId: string; taskTitle: string; reason: string }>;
};

const demoQueue = [
  {
    task: "Stripe Billing Portal Webhooks",
    priority: "High Priority",
    hours: "12h",
    department: "Backend",
    options: ["Alex Rivera", "Jamie Lin", "Marcus Vance", "Sophia Chen"],
  },
  {
    task: "User Profile Modal Dialog",
    priority: "Med Priority",
    hours: "6h",
    department: "UI/Frontend",
    options: ["Alex Rivera", "Jamie Lin", "Sophia Chen", "Liam Davis"],
  },
  {
    task: "Security Audit NPM Patches",
    priority: "Urgent",
    hours: "8h",
    department: "DevOps / QA",
    options: ["Marcus Vance", "Sophia Chen", "Liam Davis"],
  },
];

const statusFilters: Array<MemberStatus | "All"> = [
  "All",
  "Overloaded",
  "Optimal",
  "Available",
];

function getStatusClass(status: MemberStatus) {
  switch (status) {
    case "Overloaded":
      return "status-overloaded";
    case "Optimal":
      return "status-optimal";
    case "Available":
      return "status-available";
    default:
      return "";
  }
}

function getTaskToneClass(tone: TaskTone) {
  return `task-dot-${tone}`;
}

const taskStatusLabels: Record<string, string> = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

function getTaskStatusLabel(status: string) {
  return taskStatusLabels[status] ?? status.replace(/_/g, " ");
}

function getTaskStatusClass(status: string) {
  return `pf-task-detail-status-${status.toLowerCase().replace(/_/g, "-")}`;
}

function getPriorityLabel(task: AllocationTask) {
  if (task.priorityLabel) return task.priorityLabel;
  if (task.priority <= 1) return "Urgent";
  if (task.priority === 2) return "High Priority";
  if (task.priority === 3) return "Medium Priority";
  return "Low Priority";
}

function formatTaskDate(value: string | null | undefined) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="pf-allocation-sidebar pf-allocation-animated-sidebar">
      <div className="pf-allocation-sidebar-top">
        <div className="pf-allocation-brand">
          <div className="pf-allocation-brand-mark">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M16 2.5L27.5 9.14V12L16 5.36L4.5 12V9.14L16 2.5Z"
                fill="#34d399"
              />
              <path
                d="M4.5 12V22.86L7.5 24.59V13.73L16 18.64V15.78L4.5 12Z"
                fill="#059669"
              />
              <path
                d="M27.5 12V22.86L24.5 24.59V13.73L16 18.64V15.78L27.5 12Z"
                fill="#10b981"
              />
              <path
                d="M7.5 24.59L16 29.5L24.5 24.59V21.73L16 26.64L7.5 21.73V24.59Z"
                fill="#34d399"
              />
              <path
                d="M16 10L21.5 13.18L16 16.36L10.5 13.18L16 10Z"
                fill="#6ee7b7"
              />
              <path
                d="M10.5 13.18L16 16.36V22.73L10.5 19.55V13.18Z"
                fill="#059669"
              />
              <path
                d="M21.5 13.18L16 16.36V22.73L21.5 19.55V13.18Z"
                fill="#00e599"
              />
            </svg>
          </div>

          <div>
            <div className="pf-allocation-brand-title">
              ProjectFlow
            </div>

            <div className="pf-allocation-brand-subtitle">
            </div>
          </div>
        </div>

        <nav className="pf-allocation-sidebar-nav">
          <button
            type="button"
            className="pf-allocation-nav-item"
            onClick={() => navigate("/manager-dashboard")}
          >
            <LayoutDashboard />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className="pf-allocation-nav-item"
          >
            <TrendingUp />
            <span>Project Timeline</span>
          </button>

          <button
            type="button"
            className="pf-allocation-nav-item pf-allocation-nav-active"
          >
            <Users />
            <span>Team Workload</span>
          </button>

          <button
            type="button"
            className="pf-allocation-nav-item"
            onClick={() =>
              navigate("/manager/burnout-detection")
            }
          >
            <Zap />
            <span>Burnout Detection</span>
          </button>
        </nav>
      </div>

      <div className="pf-allocation-sidebar-bottom">
        <button
          type="button"
          className="pf-allocation-new-project"
          onClick={() => navigate("/manager/new-project")}
        >
          <Plus />
          <span>New Project</span>
        </button>

        <button
          type="button"
          className="pf-allocation-logout"
          onClick={() => navigate("/manager/login")}
        >
          <LogOut />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

function MetricCard({
  label,
  value,
  suffix,
  badge,
  badgeClass,
  progress,
  progressClass,
  detail,
  detailClass,
}: {
  label: string;
  value: string;
  suffix?: string;
  badge: string;
  badgeClass: string;
  progress: number;
  progressClass: string;
  detail: string;
  detailClass: string;
}) {
  return (
    <article className="pf-allocation-kpi pf-allocation-animated-kpi">
      <div className="pf-allocation-kpi-top">
        <span className="pf-allocation-kpi-label">
          {label}
        </span>

        <span
          className={`pf-allocation-kpi-badge ${badgeClass}`}
        >
          {badge}
        </span>
      </div>

      <div className="pf-allocation-kpi-value-row">
        <div>
          <span className="pf-allocation-kpi-value">
            {value}
          </span>

          {suffix && (
            <span className="pf-allocation-kpi-unit">
              {suffix}
            </span>
          )}
        </div>

        <span
          className={`pf-allocation-kpi-detail ${detailClass}`}
        >
          {detail}
        </span>
      </div>

      <div className="pf-allocation-kpi-progress">
        <div
          className={`pf-allocation-kpi-progress-fill pf-allocation-animated-kpi-fill ${progressClass}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </article>
  );
}

function KPISection({ metrics }: { metrics: AllocationMetrics }) {
  const utilization = metrics.capacityHours
    ? Math.round((metrics.allocatedHours / metrics.capacityHours) * 100)
    : 0;

  return (
    <section className="pf-allocation-kpi-grid">
      <MetricCard
        label="TOTAL ALLOCATED HOURS"
        value={`${metrics.allocatedHours}h`}
        suffix={`/ ${metrics.capacityHours}h`}
        badge={`${utilization}% Utilized`}
        badgeClass="kpi-badge-green"
        progress={utilization}
        progressClass="kpi-fill-green"
        detail={`${utilization}% of capacity utilized`}
        detailClass="detail-green"
      />

      <MetricCard
        label="OVERBURDENED MEMBERS"
        value={`${metrics.overloadedMembers}`}
        suffix="Members (>100%)"
        badge="Immediate Attention"
        badgeClass="kpi-badge-red"
        progress={Math.min(metrics.overloadedMembers * 20, 100)}
        progressClass="kpi-fill-red"
        detail={metrics.overloadedMembers ? "Action required: Rebalance tasks" : "No members over capacity"}
        detailClass="detail-red"
      />

      <MetricCard
        label="UNASSIGNED BACKLOG"
        value={`${metrics.unassignedTasks}`}
        suffix="Pending tasks"
        badge="Pending Dispatch"
        badgeClass="kpi-badge-blue"
        progress={metrics.unassignedTasks ? 100 : 0}
        progressClass="kpi-fill-blue"
        detail={metrics.unassignedTasks ? "Waiting for dispatch" : "Queue is clear"}
        detailClass="detail-blue"
      />

      <MetricCard
        label="TEAM VELOCITY"
        value={`${metrics.velocity}%`}
        suffix="of sprint target"
        badge={metrics.velocity >= 80 ? "Ahead of Forecast" : "Needs Attention"}
        badgeClass="kpi-badge-amber"
        progress={metrics.velocity}
        progressClass="kpi-fill-amber"
        detail={`${metrics.velocity}% of tracked tasks complete`}
        detailClass="detail-amber"
      />
    </section>
  );
}

function Filters({
  department,
  setDepartment,
  departments,
  status,
  setStatus,
  memberCount,
}: {
  department: string;
  setDepartment: (value: string) => void;
  departments: Array<{ id: string; name: string }>;
  status: MemberStatus | "All";
  setStatus: (value: MemberStatus | "All") => void;
  memberCount: number;
}) {
  return (
    <section className="pf-allocation-filter-bar pf-allocation-animated-filter-bar">
      <div className="pf-allocation-squad-filters">
        {["All Departments", ...departments.map((item) => item.name)].map((item) => (
          <button
            type="button"
            key={item}
            className={
              department === item
                ? "pf-allocation-filter-button active"
                : "pf-allocation-filter-button"
            }
            onClick={() => setDepartment(item)}
          >
            {item}
            {item === "All Departments" && ` (${memberCount})`}
          </button>
        ))}
      </div>

      <div className="pf-allocation-status-filters">
        <span className="pf-allocation-status-label">
          Status:
        </span>

        {statusFilters.map((item) => (
          <button
            type="button"
            key={item}
            className={
              status === item
                ? `pf-allocation-status-button active ${getStatusClass(
                    item === "All" ? "Optimal" : item,
                  )}`
                : "pf-allocation-status-button"
            }
            onClick={() => setStatus(item)}
          >
            {item === "All" ? "All Members" : item}
          </button>
        ))}
      </div>
    </section>
  );
}

function MemberCard({ member }: { member: Member }) {
  const [selectedTask, setSelectedTask] = useState<AllocationTask | null>(null);

  const isOverloaded = member.status === "Overloaded";

  useEffect(() => {
    if (!selectedTask) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedTask(null);
    };
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTask]);

  const availableHours = Math.max(40 - member.hours, 0);

  const borderClass = isOverloaded
    ? "member-border-red"
    : member.status === "Available"
      ? "member-border-green"
      : "member-border-blue";

  const avatarClass = isOverloaded
    ? "member-avatar-red"
    : member.status === "Available"
      ? "member-avatar-green"
      : "member-avatar-blue";

  const statusBadgeClass = isOverloaded
    ? "member-badge-red"
    : member.status === "Available"
      ? "member-badge-green"
      : "member-badge-amber";

  const progressClass = isOverloaded
    ? "member-progress-red"
    : member.status === "Available"
      ? "member-progress-green"
      : "member-progress-blue";

  const hoursClass = isOverloaded
    ? "hours-red"
    : member.status === "Available"
      ? "hours-green"
      : "hours-blue";

  return (
    <article
      className={`pf-allocation-member-card ${borderClass} pf-allocation-animated-member`}
    >
      <div className="pf-allocation-member-top">
        <div className="pf-allocation-member-identity">
          <div
            className={`pf-allocation-member-avatar ${avatarClass}`}
          >
            {member.initials}
          </div>

          <div className="pf-allocation-member-info">
            <div className="pf-allocation-member-name-row">
              <h3>{member.name}</h3>

              <span
                className={`pf-allocation-member-status ${statusBadgeClass}`}
              >
                {member.status.toUpperCase()} ·{" "}
                {member.capacity}%
              </span>
            </div>

            <p>
              {member.role} • {member.department ?? "Unassigned department"}
            </p>
          </div>
        </div>

        <div className="pf-allocation-member-hours">
          <div>
            <span className={hoursClass}>
              {member.hours}h
            </span>

            <span className="hours-total"> / 40h</span>
          </div>

          <small className={hoursClass}>
            {isOverloaded
              ? `+${member.hours - 40}h over capacity`
              : `${availableHours}h ${
                  member.status === "Available"
                    ? "open headroom"
                    : "headroom available"
                }`}
          </small>
        </div>
      </div>

      <div className="pf-allocation-member-progress">
        <div
          className={`pf-allocation-member-progress-fill pf-allocation-animated-member-progress ${progressClass}`}
          style={{
            width: `${Math.min(member.capacity, 100)}%`,
          }}
        />
      </div>

      <div className="pf-allocation-assigned-tasks">
        <span className="assigned-label">
          Assigned Tasks:
        </span>

        {member.tasks.map((task) => (
          <button
            type="button"
            className="pf-allocation-task-pill pf-allocation-animated-task-pill"
            key={task.id}
            onClick={() => setSelectedTask(task)}
            aria-haspopup="dialog"
            title={`View details for ${task.task}`}
          >
            <span
              className={`pf-allocation-task-dot ${getTaskToneClass(
                task.tone,
              )}`}
            />

            <span>{task.task}</span>

            <small>{task.hours}h</small>
          </button>
        ))}
      </div>

      {selectedTask &&
        createPortal(
          <div
            className="pf-task-detail-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedTask(null);
              }
            }}
          >
            <section
              className="pf-task-detail-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`task-detail-${selectedTask.id}`}
            >
              <div className="pf-task-detail-heading">
                <div className="pf-task-detail-title">
                  <span
                    className={`pf-allocation-task-dot ${getTaskToneClass(
                      selectedTask.tone,
                    )}`}
                  />

                  <div>
                    <p>{selectedTask.project}</p>

                    <h2 id={`task-detail-${selectedTask.id}`}>
                      {selectedTask.task}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close task details"
                  onClick={() => setSelectedTask(null)}
                  autoFocus
                >
                  <X />
                </button>
              </div>

              <div className="pf-task-detail-badges">
                <span
                  className={`pf-task-detail-badge ${getTaskStatusClass(
                    selectedTask.status,
                  )}`}
                >
                  {getTaskStatusLabel(selectedTask.status)}
                </span>

                <span className="pf-task-detail-badge pf-task-detail-priority">
                  {getPriorityLabel(selectedTask)}
                </span>

                <span className="pf-task-detail-badge pf-task-detail-hours">
                  {selectedTask.hours}h estimated
                </span>
              </div>

              <dl className="pf-task-detail-meta">
                <div>
                  <dt>Complexity</dt>
                  <dd>{complexityLabel(selectedTask.complexity)} complexity</dd>
                </div>

                <div>
                  <dt>Sprint</dt>
                  <dd>{selectedTask.sprint || "Not set"}</dd>
                </div>

                <div>
                  <dt>Department</dt>
                  <dd>{selectedTask.department}</dd>
                </div>

                <div>
                  <dt>Project</dt>
                  <dd>{selectedTask.project}</dd>
                </div>

                <div>
                  <dt>Start date</dt>
                  <dd>{formatTaskDate(selectedTask.startDate)}</dd>
                </div>

                <div>
                  <dt>Due date</dt>
                  <dd>{formatTaskDate(selectedTask.dueDate)}</dd>
                </div>
              </dl>

              <div className="pf-task-detail-description">
                <h3>Description</h3>

                <p>
                  {selectedTask.description ||
                    "No description has been added for this task yet."}
                </p>
              </div>

              <div className="pf-task-detail-footer">
                <div className="pf-task-detail-assignee">
                  <span
                    className={`pf-allocation-member-avatar ${avatarClass}`}
                  >
                    {member.initials}
                  </span>

                  <div>
                    <small>Assigned to</small>
                    <strong>{member.name}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="pf-task-detail-close"
                  onClick={() => setSelectedTask(null)}
                >
                  Close
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </article>
  );
}

function TeamHealth({ members }: { members: Member[] }) {
  const health = members.map((member) => [
    member.initials,
    member.name,
    member.status === "Overloaded"
      ? "HIGH RISK"
      : member.status === "Optimal"
        ? "MEDIUM"
        : "HEALTHY",
    member.status === "Overloaded"
      ? "health-high"
      : member.status === "Optimal"
        ? "health-medium"
        : "health-healthy",
  ]);
  const overloadedNames = members
    .filter((member) => member.status === "Overloaded")
    .map((member) => member.name)
    .join(" and ");

  return (
    <article className="pf-allocation-side-card pf-allocation-animated-side-card">
      <div className="pf-allocation-side-card-heading">
        <div>
          <HeartPulse />
          <h2>Team Health &amp; Burnout</h2>
        </div>

        <span className="pf-allocation-live-pill">
          Live
        </span>
      </div>

      <div className="pf-allocation-health-list">
        {health.map(([initials, name, risk, tone]) => (
          <div
            className="pf-allocation-health-row pf-allocation-animated-health-row"
            key={name}
          >
            <div className="pf-allocation-health-person">
              <span>{initials}</span>
              <strong>{name}</strong>
            </div>

            <em className={tone}>{risk}</em>
          </div>
        ))}
      </div>

      <div className="pf-allocation-health-summary">
        <div className="summary-icon">
          <Zap />
        </div>

        <div>
          <strong>Rebalancing recommended</strong>

          <p>
            {overloadedNames
              ? `${overloadedNames} ${overloadedNames.includes(" and ") ? "are" : "is"} above the healthy workload threshold.`
              : "No team members are currently above the healthy workload threshold."}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="pf-allocation-review-button"
      >
        Review Workload
        <span>→</span>
      </button>
    </article>
  );
}

function AutoAssignPanel({
  queueCount,
  onApplied,
}: {
  queueCount: number;
  onApplied: () => Promise<void>;
}) {
  const [result, setResult] = useState<AutoAssignResponse | null>(null);
  const [busy, setBusy] = useState<"preview" | "apply" | string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const preview = async () => {
    setBusy("preview");
    setError("");
    setMessage("");
    try {
      setResult(await autoAssignTasks<AutoAssignResponse>({ dryRun: true }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to generate suggestions.");
    } finally {
      setBusy(null);
    }
  };

  const applyAll = async () => {
    setBusy("apply");
    setError("");
    try {
      const data = await autoAssignTasks<AutoAssignResponse>({ dryRun: false });
      setMessage(
        `${data.suggestions.length} task${data.suggestions.length === 1 ? "" : "s"} auto-assigned` +
          (data.skipped.length ? `, ${data.skipped.length} left for manual assignment.` : "."),
      );
      setResult(data.skipped.length ? { applied: true, suggestions: [], skipped: data.skipped } : null);
      await onApplied();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Auto-assignment failed.");
    } finally {
      setBusy(null);
    }
  };

  const acceptOne = async (suggestion: AutoAssignSuggestion) => {
    setBusy(suggestion.taskId);
    setError("");
    try {
      await assignTask(suggestion.taskId, suggestion.userId);
      setResult((current) =>
        current
          ? { ...current, suggestions: current.suggestions.filter((item) => item.taskId !== suggestion.taskId) }
          : current,
      );
      await onApplied();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to assign task.");
    } finally {
      setBusy(null);
    }
  };

  const suggestions = result && !result.applied ? result.suggestions : [];
  const skipped = result?.skipped ?? [];

  return (
    <article className="pf-allocation-side-card pf-auto-assign-card">
      <div className="pf-allocation-side-card-heading">
        <div>
          <Sparkles />
          <h2>AI Auto-Assign</h2>
        </div>
        <span className="pf-allocation-live-pill">ML</span>
      </div>

      <p className="pf-auto-assign-copy">
        Matches each unassigned task to the team member whose skills, department and free hours fit best.
        Review the picks or let it assign everything. Manual assignment below still works.
      </p>

      <div className="pf-auto-assign-actions">
        <button
          type="button"
          className="pf-auto-assign-button"
          disabled={busy !== null || queueCount === 0}
          onClick={() => void preview()}
        >
          {busy === "preview" ? "Analysing..." : "Preview Suggestions"}
        </button>
        <button
          type="button"
          className="pf-auto-assign-button pf-auto-assign-primary"
          disabled={busy !== null || queueCount === 0}
          onClick={() => void applyAll()}
        >
          {busy === "apply" ? "Assigning..." : "Auto-Assign All"}
        </button>
      </div>

      {error && <p className="pf-auto-assign-error">{error}</p>}
      {message && <p className="pf-auto-assign-success">{message}</p>}

      {suggestions.length > 0 && (
        <div className="pf-auto-assign-list">
          {suggestions.map((item) => (
            <div className="pf-auto-assign-item" key={item.taskId}>
              <div className="pf-auto-assign-item-top">
                <strong>{item.taskTitle}</strong>
                <span className="pf-auto-assign-confidence">{item.confidence}% match</span>
              </div>
              <p>
                - <strong>{item.userName}</strong> · {item.estimatedHours}h · {item.complexity} complexity
              </p>
              <small>{item.reason}</small>
              <button
                type="button"
                className="pf-auto-assign-accept"
                disabled={busy !== null}
                onClick={() => void acceptOne(item)}
              >
                {busy === item.taskId ? "Assigning..." : "Accept"}
              </button>
            </div>
          ))}
        </div>
      )}

      {skipped.length > 0 && (
        <div className="pf-auto-assign-list">
          <span className="pf-auto-assign-skipped-label">Needs manual assignment</span>
          {skipped.map((item) => (
            <div className="pf-auto-assign-item pf-auto-assign-item-skipped" key={item.taskId}>
              <strong>{item.taskTitle}</strong>
              <small>{item.reason}</small>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function UnassignedQueue({
  queue,
  onAssigned,
}: {
  queue: QueueTask[];
  onAssigned: () => Promise<void>;
}) {
  const [assigned, setAssigned] = useState<
    Record<string, string>
  >({});
  const [assigningTask, setAssigningTask] = useState<string | null>(null);

  const assign = async (taskId: string, userId: string) => {
    if (!userId) return;
    setAssigningTask(taskId);
    try {
      await assignTask(taskId, userId);
      const selectedMember = queue
        .flatMap((item) => item.options)
        .find((option) => option.id === userId);
      setAssigned((current) => ({
        ...current,
        [taskId]: selectedMember?.name ?? userId,
      }));
      await onAssigned();
    } finally {
      setAssigningTask(null);
    }
  };

  return (
    <article className="pf-allocation-side-card pf-allocation-animated-side-card">
      <div className="pf-allocation-side-card-heading">
        <div>
          <span className="pf-allocation-queue-icon">
            <Users />
          </span>

          <h2>Unassigned Queue</h2>
        </div>

        <span className="pf-allocation-pending-count">
          {queue.length} Pending
        </span>
      </div>

      <div className="pf-allocation-queue-list">
        {queue.map((item) => (
          <div
            className="pf-allocation-queue-item pf-allocation-animated-queue-item"
            key={item.id}
          >
            <div className="pf-allocation-queue-item-top">
              <h3>{item.task}</h3>

              <span
                className={`queue-priority queue-${item.priority
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                {item.priority}
              </span>
            </div>

            <p>
              Est: <strong>{item.hours}</strong> •{" "}
              {item.department}
            </p>

            <div className="pf-allocation-select-wrapper">
              <select
                value={assigned[item.id] ?? ""}
                onChange={(event) => void assign(item.id, event.target.value)}
                disabled={assigningTask === item.id}
                aria-label={`Assign ${item.task}`}
              >
                <option value="">
                  Assign to member...
                </option>

                {item.options.map((option) => (
                  <option
                    key={option.id}
                    value={option.id}
                  >
                    {option.name}
                  </option>
                ))}
              </select>

              <ChevronDown />
            </div>

            {assigned[item.id] && (
              <div className="pf-allocation-assignment-confirmed pf-allocation-assignment-animation">
                <Check />
                Assigned to {assigned[item.id]}
              </div>
            )}
          </div>
        ))}
      </div>
    </article>
  );
}

export function MTaskAllocation() {
  const navigate = useNavigate();

  const [department, setDepartment] = useState("All Departments");
  const [departments, setDepartments] = useState<DepartmentsResponse["departments"]>([]);

  const [status, setStatus] =
    useState<MemberStatus | "All">("All");

  const [allocation, setAllocation] = useState<{
    metrics: AllocationMetrics;
    members: Member[];
    queue: QueueTask[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAllocation = async () => {
    try {
      setError("");
      const [data, departmentData] = await Promise.all([
        getAllocation<AllocationResponse>(),
        getDepartments<DepartmentsResponse>(),
      ]);
      setDepartments(departmentData.departments);
      setAllocation({
        metrics: data.metrics,
        members: data.members.map((member) => ({
          id: member.id,
          initials: member.fullName
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase(),
          name: member.fullName,
          role: member.role,
          squad: member.teamName ?? member.department ?? "Unassigned squad",
          department: member.department,
          hours: member.hours,
          capacity: member.capacity,
          status: member.status,
          tasks: member.tasks,
        })),
        queue: data.queue,
      });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load team allocation.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAllocation();

    let socket: WebSocket | undefined;
    let reconnectTimer: number | undefined;
    let disposed = false;

    const connect = () => {
      if (disposed) return;

      socket = new WebSocket(getAllocationWebSocketUrl());
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as { type?: string };
          if (message.type === "allocation.updated") void loadAllocation();
        } catch {
          // Ignore malformed socket messages and keep the connection alive.
        }
      };
      socket.onclose = () => {
        if (!disposed) {
          reconnectTimer = window.setTimeout(connect, 3000);
        }
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, []);

  const filteredMembers = useMemo(() => {
    return (allocation?.members ?? []).filter((member) => {
      const matchesStatus =
        status === "All" || member.status === status;

      const matchesDepartment =
        department === "All Departments" || member.department === department;

      return matchesStatus && matchesDepartment;
    });
  }, [allocation, department, status]);

  return (
    <div className="pf-allocation-page pf-allocation-animated-page">

      <Sidebar />

      <section className="pf-allocation-main">
        <AppNavbar active="team" />

        <main className="pf-allocation-content">
          <section className="pf-allocation-heading">
            <div className="pf-allocation-heading-left">
              <h1>
                Team Workload &amp; Task Allocation
              </h1>

              <p>
                Distribute tasks, balance sprint capacity,
                and prevent engineer burnout across active
                squads.
              </p>
            </div>

            <div className="pf-allocation-heading-actions">
              <button
                type="button"
                className="pf-allocation-heading-action"
                onClick={() => window.print()}
              >
                <Download />
                Export Allocation
              </button>

              <button
                type="button"
                className="pf-allocation-heading-action pf-allocation-heading-action-primary"
                onClick={() =>
                  navigate("/manager/task-allocation/assign")
                }
              >
                <Plus />
                Assign Task
              </button>
            </div>
          </section>

          {loading && <p className="pf-allocation-loading">Loading live allocation...</p>}
          {error && <p className="pf-allocation-loading">{error}</p>}

          <KPISection
            metrics={allocation?.metrics ?? {
              allocatedHours: 0,
              capacityHours: 0,
              overloadedMembers: 0,
              unassignedTasks: 0,
              velocity: 0,
            }}
          />

          <Filters
            department={department}
            setDepartment={setDepartment}
            departments={departments}
            status={status}
            setStatus={setStatus}
            memberCount={allocation?.members.length ?? 0}
          />

          <div className="pf-allocation-main-grid">
            <section className="pf-allocation-members-section">
              <div className="pf-allocation-section-heading">
                <div className="pf-allocation-section-heading-left">
                  <Users />
                  <h2>Team Members</h2>
                </div>

                <span className="pf-allocation-section-count">
                  {filteredMembers.length} members shown
                </span>
              </div>

              <div className="pf-allocation-member-list">
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member) => (
                    <MemberCard
                      key={member.name}
                      member={member}
                    />
                  ))
                ) : (
                  <div className="pf-allocation-member-card">
                    <div
                      style={{
                        padding: "25px",
                        textAlign: "center",
                        color: "#8398b1",
                        fontSize: "12px",
                      }}
                    >
                      No team members match the selected
                      filters.
                    </div>
                  </div>
                )}
              </div>
            </section>

            <aside className="pf-allocation-sidebar-content">
              <TeamHealth members={allocation?.members ?? []} />
              <AutoAssignPanel
                queueCount={allocation?.queue.length ?? 0}
                onApplied={loadAllocation}
              />
              <UnassignedQueue
                queue={allocation?.queue ?? []}
                onAssigned={loadAllocation}
              />
            </aside>
          </div>
        </main>
      </section>
    </div>
  );
}