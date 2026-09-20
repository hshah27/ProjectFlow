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

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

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
  task: string;
  priority: "Urgent" | "High Priority" | "Med Priority";
  hours: string;
  department: string;
  options: string[];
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

const queue: QueueTask[] = [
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
          S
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

function KPISection() {
  return (
    <section className="pf-allocation-kpi-grid">
      <MetricCard
        label="TOTAL ALLOCATED HOURS"
        value="342h"
        suffix="/ 380h"
        badge="90% Utilized"
        badgeClass="kpi-badge-green"
        progress={90}
        progressClass="kpi-fill-green"
        detail="90% of capacity utilized"
        detailClass="detail-green"
      />

      <MetricCard
        label="OVERBURDENED MEMBERS"
        value="3"
        suffix="Members (>100%)"
        badge="Immediate Attention"
        badgeClass="kpi-badge-red"
        progress={65}
        progressClass="kpi-fill-red"
        detail="Action required: Rebalance tasks"
        detailClass="detail-red"
      />

      <MetricCard
        label="UNASSIGNED BACKLOG"
        value="3"
        suffix="Pending tasks"
        badge="Pending Dispatch"
        badgeClass="kpi-badge-blue"
        progress={42}
        progressClass="kpi-fill-blue"
        detail="24h waiting for dispatch"
        detailClass="detail-blue"
      />

      <MetricCard
        label="TEAM VELOCITY"
        value="86%"
        suffix="of sprint target"
        badge="Ahead of Forecast"
        badgeClass="kpi-badge-amber"
        progress={86}
        progressClass="kpi-fill-amber"
        detail="Tracking ahead of forecast"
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
}: {
  squad: string;
  setSquad: (value: string) => void;
  status: MemberStatus | "All";
  setStatus: (value: MemberStatus | "All") => void;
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
            {item === "All Squads" && " (16)"}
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

function TeamHealth() {
  const health = [
    ["AR", "Alex R.", "HIGH RISK", "health-high"],
    ["MV", "Marcus V.", "HIGH RISK", "health-high"],
    ["JL", "Jamie L.", "MEDIUM", "health-medium"],
    ["SC", "Sophia C.", "HEALTHY", "health-healthy"],
  ];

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
            Alex and Marcus are above the healthy workload
            threshold. Consider moving 2 tasks to available
            engineers.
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

function UnassignedQueue() {
  const [assigned, setAssigned] = useState<
    Record<string, string>
  >({});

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
          3 Pending
        </span>
      </div>

      <div className="pf-allocation-queue-list">
        {queue.map((item) => (
          <div
            className="pf-allocation-queue-item pf-allocation-animated-queue-item"
            key={item.task}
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
                value={assigned[item.task] ?? ""}
                onChange={(event) =>
                  setAssigned({
                    ...assigned,
                    [item.task]: event.target.value,
                  })
                }
                aria-label={`Assign ${item.task}`}
              >
                <option value="">
                  Assign to member...
                </option>

                {item.options.map((option) => (
                  <option
                    key={option}
                    value={option}
                  >
                    {option}
                  </option>
                ))}
              </select>

              <ChevronDown />
            </div>

            {assigned[item.task] && (
              <div className="pf-allocation-assignment-confirmed pf-allocation-assignment-animation">
                <Check />
                Assigned to {assigned[item.task]}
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

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesStatus =
        status === "All" || member.status === status;

      const matchesSquad =
        squad === "All Squads" ||
        (squad === "UI/UX Design" &&
          member.role.includes("UI/UX")) ||
        (squad === "Frontend" &&
          member.role.includes("Frontend")) ||
        (squad === "Backend & Cloud" &&
          member.role.includes("Backend")) ||
        (squad === "QA & Sec" &&
          member.role.includes("QA"));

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

          <KPISection />

          <Filters
            squad={squad}
            setSquad={setSquad}
            status={status}
            setStatus={setStatus}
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
              <TeamHealth />
              <UnassignedQueue />
            </aside>
          </div>
        </main>
      </section>
    </div>
  );
}