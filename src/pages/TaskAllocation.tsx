import {
  Bell,
  Check,
  ChevronDown,
  Download,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { assignTask, getAllocation } from "../services/api";
import { getUserName } from "./DashboardLayout";

type MemberStatus = "Overloaded" | "Optimal" | "Available";

type TaskTone = "red" | "amber" | "green" | "blue" | "muted";

type Member = {
  initials: string;
  name: string;
  role: string;
  squad: string;
  hours: number;
  capacity: number;
  status: MemberStatus;
  tasks: [string, number, TaskTone][];
};

type QueueTask = {
  id: string;
  task: string;
  priority: "Urgent" | "High Priority" | "Med Priority";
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
    tasks: Array<{ task: string; hours: number; tone: TaskTone }>;
  }>;
  queue: Array<{
    id: string;
    task: string;
    priority: QueueTask["priority"];
    hours: string;
    department: string;
    options: Array<{ id: string; name: string }>;
  }>;
};

const members: Member[] = [
  {
    initials: "AR",
    name: "Alex Rivera",
    role: "Senior UI/UX Designer",
    squad: "Squad Alpha",
    hours: 47,
    capacity: 118,
    status: "Overloaded",
    tasks: [
      ["Design System Migration", 18, "red"],
      ["Checkout Flow Redesign", 15, "amber"],
      ["Design QA & Handoff", 14, "green"],
    ],
  },
  {
    initials: "JL",
    name: "Jamie Lin",
    role: "Lead Frontend Engineer",
    squad: "Core App Squad",
    hours: 34,
    capacity: 85,
    status: "Optimal",
    tasks: [
      ["Auth Flow V2 Refactor", 16, "green"],
      ["GraphQL Client Integration", 12, "blue"],
      ["PR Code Reviews", 6, "muted"],
    ],
  },
  {
    initials: "MV",
    name: "Marcus Vance",
    role: "Principal Backend Architect",
    squad: "Infra Squad",
    hours: 44,
    capacity: 110,
    status: "Overloaded",
    tasks: [
      ["PostgreSQL Index Re-architecture", 20, "red"],
      ["K8s Cluster Upgrade & Canary", 24, "amber"],
    ],
  },
  {
    initials: "SC",
    name: "Sophia Chen",
    role: "Frontend Engineer",
    squad: "Core App Squad",
    hours: 24,
    capacity: 60,
    status: "Available",
    tasks: [
      ["UI Kit Token Synchronization", 18, "green"],
      ["Sprint Bug Fixes", 6, "muted"],
    ],
  },
  {
    initials: "LD",
    name: "Liam Davis",
    role: "Senior QA & Automation",
    squad: "Quality Squad",
    hours: 32,
    capacity: 80,
    status: "Optimal",
    tasks: [
      ["Playwright E2E Test Suite", 20, "blue"],
      ["Release 2.4 Smoke Testing", 12, "amber"],
    ],
  },
];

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

const squads = [
  "All Squads",
  "UI/UX Design",
  "Frontend",
  "Backend & Cloud",
  "QA & Sec",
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
              MANAGER PORTAL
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

            <span className="pf-allocation-nav-alert" />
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

function Header() {
  const navigate = useNavigate();
  const userName = getUserName();

  return (
    <header className="pf-allocation-header pf-allocation-animated-header">
      <div className="pf-allocation-header-left">
        <span className="pf-allocation-header-brand">
          ProjectFlow
        </span>

        <nav className="pf-allocation-header-nav">
          <button
            type="button"
            className="pf-allocation-header-nav-item"
          >
            Dashboard
          </button>

          <button
            type="button"
            className="pf-allocation-header-nav-item"
          >
            Projects
          </button>

          <button
            type="button"
            className="pf-allocation-header-nav-active"
          >
            Team
          </button>

          <button
            type="button"
            className="pf-allocation-header-nav-item"
          >
            Reports
          </button>
        </nav>
      </div>

      <div className="pf-allocation-header-right">
        <button
          type="button"
          className="pf-allocation-icon-button"
          aria-label="Notifications"
        >
          <Bell />
          <span className="pf-allocation-notification-dot" />
        </button>

        <button
          type="button"
          className="pf-allocation-icon-button pf-allocation-settings-button"
          aria-label="Settings"
        >
          <Settings className="pf-allocation-settings-icon" />
        </button>

        <div className="pf-allocation-header-divider" />

        <button
          type="button"
          className="pf-allocation-avatar"
          onClick={() => navigate("/profile")}
          aria-label="Profile"
        >
          {userName.charAt(0).toUpperCase()}
        </button>
      </div>
    </header>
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
  squad,
  setSquad,
  status,
  setStatus,
  memberCount,
}: {
  squad: string;
  setSquad: (value: string) => void;
  status: MemberStatus | "All";
  setStatus: (value: MemberStatus | "All") => void;
  memberCount: number;
}) {
  return (
    <section className="pf-allocation-filter-bar pf-allocation-animated-filter-bar">
      <div className="pf-allocation-squad-filters">
        {squads.map((item) => (
          <button
            type="button"
            key={item}
            className={
              squad === item
                ? "pf-allocation-filter-button active"
                : "pf-allocation-filter-button"
            }
            onClick={() => setSquad(item)}
          >
            {item}
            {item === "All Squads" && ` (${memberCount})`}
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
  const isOverloaded = member.status === "Overloaded";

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
              {member.role} • {member.squad}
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

        {member.tasks.map(([task, hours, tone]) => (
          <span
            className="pf-allocation-task-pill pf-allocation-animated-task-pill"
            key={task}
          >
            <span
              className={`pf-allocation-task-dot ${getTaskToneClass(
                tone,
              )}`}
            />

            <span>{task}</span>

            <small>{hours}h</small>
          </span>
        ))}
      </div>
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

  const [squad, setSquad] = useState("All Squads");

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
      const data = await getAllocation<AllocationResponse>();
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
          hours: member.hours,
          capacity: member.capacity,
          status: member.status,
          tasks: member.tasks.map((task) => [
            task.task,
            task.hours,
            task.tone,
          ]),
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
  }, []);

  const filteredMembers = useMemo(() => {
    return (allocation?.members ?? []).filter((member) => {
      const matchesStatus =
        status === "All" || member.status === status;

      const searchableSquad = `${member.squad} ${member.role}`.toLowerCase();
      const matchesSquad =
        squad === "All Squads" ||
        (squad === "UI/UX Design" && searchableSquad.includes("ui/ux")) ||
        (squad === "Frontend" && searchableSquad.includes("frontend")) ||
        (squad === "Backend & Cloud" && searchableSquad.includes("backend")) ||
        (squad === "QA & Sec" && searchableSquad.includes("qa"));

      return matchesStatus && matchesSquad;
    });
  }, [squad, status]);

  return (
    <div className="pf-allocation-page pf-allocation-animated-page">

      <Sidebar />

      <section className="pf-allocation-main">
        <Header />

        <main className="pf-allocation-content">
          <section className="pf-allocation-heading">
            <div className="pf-allocation-heading-left">
              <h1>
                Team Workload &amp; Task Allocation

                <span className="pf-allocation-live-badge">
                  <span className="pf-allocation-live-dot" />
                  Live Allocation
                </span>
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
            squad={squad}
            setSquad={setSquad}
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