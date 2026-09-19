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
      <style>{`
        .pf-allocation-page {
          min-height: 100vh;
          height: 100vh;
          width: 100%;
          display: flex;
          overflow: hidden;
          background: #050d1b;
          color: #e5edf8;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .pf-allocation-page * {
          box-sizing: border-box;
        }

        .pf-allocation-sidebar {
          width: 247px;
          min-width: 247px;
          height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background: #050d19;
          border-right: 1px solid #182235;
          color: #94a6bf;
          z-index: 20;
        }

        .pf-allocation-sidebar-top {
          padding-top: 18px;
        }

        .pf-allocation-brand {
          height: 64px;
          padding: 0 24px;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .pf-allocation-brand-mark {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pf-allocation-brand-mark svg {
          width: 28px;
          height: 28px;
        }

        .pf-allocation-brand-title {
          color: #f5f8fc;
          font-size: 16px;
          font-weight: 700;
          line-height: 1;
          letter-spacing: -0.2px;
        }

        .pf-allocation-brand-subtitle {
          margin-top: 5px;
          color: #7890ae;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
        }

        .pf-allocation-sidebar-nav {
          margin-top: 25px;
          padding: 0 12px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .pf-allocation-nav-item {
          position: relative;
          width: 100%;
          min-height: 41px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #91a2bb;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 13px;
          text-align: left;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition:
            color 0.18s ease,
            background 0.18s ease,
            transform 0.18s ease;
        }

        .pf-allocation-nav-item:hover {
          color: #fff;
          background: #0d1a2b;
          transform: translateX(3px);
        }

        .pf-allocation-nav-item svg {
          width: 19px;
          height: 19px;
          stroke-width: 1.8;
        }

        .pf-allocation-nav-active {
          color: #f7fffb;
          background: linear-gradient(
            90deg,
            #08d79a,
            #06c98d
          );
          box-shadow: 0 4px 18px rgba(0, 220, 130, 0.16);
        }

        .pf-allocation-nav-active:hover {
          color: #fff;
          background: linear-gradient(
            90deg,
            #08d79a,
            #06c98d
          );
          transform: translateX(3px);
        }

        .pf-allocation-nav-alert {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #ff5d61;
          margin-left: auto;
          box-shadow: 0 0 0 2px rgba(5, 13, 25, 0.35);
          animation: allocationAlertPulse 1.8s ease-in-out infinite;
        }

        .pf-allocation-sidebar-bottom {
          padding: 0 15px 17px;
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .pf-allocation-new-project {
          width: 100%;
          height: 42px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(37, 99, 235, 0.16);
          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease,
            background 0.18s ease;
        }

        .pf-allocation-new-project:hover {
          background: #3472eb;
          transform: translateY(-2px);
          box-shadow: 0 9px 24px rgba(37, 99, 235, 0.25);
        }

        .pf-allocation-new-project:active {
          transform: translateY(0);
        }

        .pf-allocation-new-project svg {
          width: 17px;
          height: 17px;
        }

        .pf-allocation-logout {
          height: 32px;
          border: 0;
          background: transparent;
          color: #8fa1ba;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 12px;
          font-size: 14px;
          cursor: pointer;
          text-align: left;
          transition:
            color 0.18s ease,
            transform 0.18s ease;
        }

        .pf-allocation-logout:hover {
          color: #fff;
          transform: translateX(3px);
        }

        .pf-allocation-logout svg {
          width: 18px;
          height: 18px;
        }

        .pf-allocation-main {
          flex: 1;
          min-width: 0;
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .pf-allocation-header {
          height: 63px;
          min-height: 63px;
          border-bottom: 1px solid #182235;
          background: #091525;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 30px;
        }

        .pf-allocation-header-left {
          display: flex;
          align-items: center;
          gap: 40px;
        }

        .pf-allocation-header-brand {
          color: #eef4fc;
          font-size: 16px;
          font-weight: 700;
        }

        .pf-allocation-header-nav {
          display: flex;
          align-items: center;
          gap: 29px;
        }

        .pf-allocation-header-nav button {
          border: 0;
          background: transparent;
          color: #93a6c1;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          padding: 6px 0;
          transition:
            color 0.18s ease,
            transform 0.18s ease;
        }

        .pf-allocation-header-nav button:hover {
          color: #fff;
          transform: translateY(-1px);
        }

        .pf-allocation-header-nav-active {
          color: #c8d6e9 !important;
        }

        .pf-allocation-header-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .pf-allocation-icon-button {
          position: relative;
          width: 23px;
          height: 23px;
          min-width: 23px;
          min-height: 23px;
          border: 0;
          background: transparent;
          color: #92a5bf;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition:
            color 0.18s ease,
            transform 0.18s ease;
        }

        .pf-allocation-icon-button:hover {
          color: #fff;
          transform: translateY(-2px);
        }

        .pf-allocation-icon-button svg {
          width: 17px;
          height: 17px;
          min-width: 17px;
          min-height: 17px;
          stroke-width: 1.8;
        }

        .pf-allocation-settings-button {
          width: 23px !important;
          height: 23px !important;
          min-width: 23px !important;
          min-height: 23px !important;
          max-width: 23px !important;
          max-height: 23px !important;
          padding: 0 !important;
        }

        .pf-allocation-settings-button
          .pf-allocation-settings-icon {
          width: 18px !important;
          height: 18px !important;
          min-width: 18px !important;
          min-height: 18px !important;
          max-width: 18px !important;
          max-height: 18px !important;
          display: block !important;
          stroke-width: 1.8 !important;
        }

        .pf-allocation-notification-dot {
          position: absolute;
          top: 0;
          right: 0;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ff5961;
          animation: allocationNotificationPulse 1.8s ease-in-out infinite;
        }

        .pf-allocation-header-divider {
          width: 1px;
          height: 22px;
          background: #273348;
        }

        .pf-allocation-avatar {
          width: 31px;
          height: 31px;
          border-radius: 50%;
          border: 1px solid #34445c;
          background: #1c2b42;
          color: #dbe7f5;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition:
            transform 0.18s ease,
            border-color 0.18s ease,
            box-shadow 0.18s ease;
        }

        .pf-allocation-avatar:hover {
          transform: translateY(-2px) scale(1.04);
          border-color: #4a6281;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
        }

        .pf-allocation-content {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 29px 31px 42px;
          background: #050d1b;
        }

        .pf-allocation-content::-webkit-scrollbar {
          width: 6px;
        }

        .pf-allocation-content::-webkit-scrollbar-track {
          background: #070f1c;
        }

        .pf-allocation-content::-webkit-scrollbar-thumb {
          background: #1d2a40;
          border-radius: 20px;
        }

        .pf-allocation-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 25px;
        }

        .pf-allocation-heading-left h1 {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #f7f9fc;
          font-size: 31px;
          line-height: 1.1;
          font-weight: 750;
          letter-spacing: -0.8px;
        }

        .pf-allocation-live-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(127, 29, 29, 0.35);
          border: 1px solid rgba(239, 68, 68, 0.55);
          color: #ff6267;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2px;
          animation: allocationLiveGlow 2.2s ease-in-out infinite;
        }

        .pf-allocation-live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ff5a5f;
          animation: allocationLiveDot 1.5s ease-in-out infinite;
        }

        .pf-allocation-heading-left p {
          margin: 7px 0 0;
          color: #92a9c5;
          font-size: 14px;
          line-height: 1.45;
        }

        .pf-allocation-heading-actions {
          display: flex;
          gap: 10px;
          flex-shrink: 0;
          padding-top: 5px;
        }

        .pf-allocation-heading-action {
          height: 38px;
          padding: 0 13px;
          border-radius: 8px;
          border: 1px solid #24344b;
          background: #0b1627;
          color: #b6c7dc;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          transition:
            transform 0.18s ease,
            border-color 0.18s ease,
            color 0.18s ease,
            background 0.18s ease,
            box-shadow 0.18s ease;
        }

        .pf-allocation-heading-action:hover {
          border-color: #3a4f6d;
          color: #fff;
          background: #0e1a2d;
          transform: translateY(-2px);
          box-shadow: 0 7px 18px rgba(0, 0, 0, 0.18);
        }

        .pf-allocation-heading-action:active {
          transform: translateY(0);
        }

        .pf-allocation-heading-action svg {
          width: 15px;
          height: 15px;
        }

        .pf-allocation-heading-action-primary {
          background: #2563eb;
          border-color: #2563eb;
          color: #fff;
          padding-left: 15px;
          padding-right: 15px;
        }

        .pf-allocation-heading-action-primary:hover {
          background: #3472eb;
          border-color: #3472eb;
        }

        .pf-allocation-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 27px;
        }

        .pf-allocation-kpi {
          min-height: 142px;
          padding: 19px 19px 17px;
          border-radius: 11px;
          border: 1px solid #1b2a3f;
          background: #0b1627;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease,
            box-shadow 0.22s ease;
        }

        .pf-allocation-kpi:hover {
          transform: translateY(-4px);
          border-color: #29405e;
          background: #0d192b;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
        }

        .pf-allocation-kpi-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .pf-allocation-kpi-label {
          color: #8d9fb7;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }

        .pf-allocation-kpi-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
          transition: transform 0.18s ease;
        }

        .pf-allocation-kpi:hover .pf-allocation-kpi-badge {
          transform: scale(1.03);
        }

        .kpi-badge-green {
          color: #20d99a;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.22);
        }

        .kpi-badge-red {
          color: #ff626a;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.25);
        }

        .kpi-badge-blue {
          color: #60a5fa;
          background: rgba(37, 99, 235, 0.1);
          border: 1px solid rgba(37, 99, 235, 0.28);
        }

        .kpi-badge-amber {
          color: #fbbf24;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.23);
        }

        .pf-allocation-kpi-value-row {
          margin-top: 8px;
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 10px;
        }

        .pf-allocation-kpi-value {
          color: #f7f9fd;
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.8px;
        }

        .pf-allocation-kpi-unit {
          color: #7e91aa;
          font-size: 12px;
          margin-left: 5px;
        }

        .pf-allocation-kpi-detail {
          font-size: 10px;
          font-weight: 600;
          white-space: nowrap;
        }

        .detail-green {
          color: #18d798;
        }

        .detail-red {
          color: #ff5f68;
        }

        .detail-blue {
          color: #60a5fa;
        }

        .detail-amber {
          color: #fbbf24;
        }

        .pf-allocation-kpi-progress {
          height: 5px;
          margin-top: 15px;
          overflow: hidden;
          border-radius: 999px;
          background: #1a293e;
        }

        .pf-allocation-kpi-progress-fill {
          height: 100%;
          border-radius: inherit;
        }

        .kpi-fill-green {
          background: #0fd695;
        }

        .kpi-fill-red {
          background: #ff535d;
        }

        .kpi-fill-blue {
          background: #3b82f6;
        }

        .kpi-fill-amber {
          background: #fbbf24;
        }

        .pf-allocation-filter-bar {
          min-height: 54px;
          padding: 8px 12px;
          border-radius: 11px;
          border: 1px solid #1a2a40;
          background: #0b1627;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 20px;
        }

        .pf-allocation-squad-filters,
        .pf-allocation-status-filters {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 4px;
        }

        .pf-allocation-filter-button,
        .pf-allocation-status-button {
          border: 0;
          background: transparent;
          color: #8fa5c0;
          border-radius: 7px;
          padding: 8px 10px;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition:
            color 0.16s ease,
            background 0.16s ease,
            transform 0.16s ease;
        }

        .pf-allocation-filter-button:hover,
        .pf-allocation-status-button:hover {
          color: #fff;
          background: #101f34;
          transform: translateY(-1px);
        }

        .pf-allocation-filter-button:active,
        .pf-allocation-status-button:active {
          transform: translateY(0);
        }

        .pf-allocation-filter-button.active {
          color: #fff;
          background: #1e5eea;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.22);
        }

        .pf-allocation-status-label {
          color: #7187a3;
          font-size: 10px;
          margin-right: 4px;
        }

        .pf-allocation-status-button.active {
          color: #dce8f8;
          background: #13233a;
        }

        .pf-allocation-status-button.status-overloaded.active {
          color: #ff737a;
        }

        .pf-allocation-status-button.status-optimal.active {
          color: #fbc84b;
        }

        .pf-allocation-status-button.status-available.active {
          color: #21d99a;
        }

        .pf-allocation-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 330px;
          gap: 18px;
          align-items: start;
        }

        .pf-allocation-members-section {
          min-width: 0;
        }

        .pf-allocation-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 11px;
        }

        .pf-allocation-section-heading-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pf-allocation-section-heading-left svg {
          width: 17px;
          height: 17px;
          color: #ff5b62;
          animation: allocationSectionIconPulse 2.4s ease-in-out infinite;
        }

        .pf-allocation-section-heading h2 {
          margin: 0;
          color: #f3f7fc;
          font-size: 15px;
          font-weight: 700;
        }

        .pf-allocation-section-count {
          color: #7087a3;
          font-size: 10px;
        }

        .pf-allocation-member-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .pf-allocation-member-card {
          border-radius: 11px;
          border: 1px solid #1a293d;
          background: #0b1627;
          padding: 17px 19px;
          transition:
            transform 0.22s ease,
            background 0.22s ease,
            border-color 0.22s ease,
            box-shadow 0.22s ease;
        }

        .pf-allocation-member-card:hover {
          background: #0c182a;
          border-color: #243952;
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.16);
        }

        .member-border-red {
          border-left: 3px solid #ff525d;
        }

        .member-border-green {
          border-left: 3px solid #10c98d;
        }

        .member-border-blue {
          border-left: 3px solid #3b82f6;
        }

        .pf-allocation-member-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .pf-allocation-member-identity {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .pf-allocation-member-avatar {
          width: 42px;
          height: 42px;
          min-width: 42px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease;
        }

        .pf-allocation-member-card:hover
          .pf-allocation-member-avatar {
          transform: scale(1.06);
          box-shadow: 0 6px 15px rgba(0, 0, 0, 0.18);
        }

        .member-avatar-red {
          color: #ff8990;
          background: rgba(127, 29, 29, 0.45);
          border: 1px solid rgba(239, 68, 68, 0.45);
        }

        .member-avatar-green {
          color: #46e0ad;
          background: rgba(5, 78, 59, 0.4);
          border: 1px solid rgba(16, 185, 129, 0.4);
        }

        .member-avatar-blue {
          color: #72adff;
          background: rgba(30, 58, 138, 0.38);
          border: 1px solid rgba(59, 130, 246, 0.4);
        }

        .pf-allocation-member-info {
          min-width: 0;
        }

        .pf-allocation-member-name-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .pf-allocation-member-name-row h3 {
          margin: 0;
          color: #f1f5fa;
          font-size: 13px;
          font-weight: 700;
        }

        .pf-allocation-member-info p {
          margin: 5px 0 0;
          color: #8297b2;
          font-size: 10px;
        }

        .pf-allocation-member-status {
          padding: 3px 6px;
          border-radius: 4px;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.25px;
          transition: transform 0.18s ease;
        }

        .pf-allocation-member-card:hover
          .pf-allocation-member-status {
          transform: translateY(-1px);
        }

        .member-badge-red {
          color: #ff666d;
          background: rgba(127, 29, 29, 0.28);
          border: 1px solid rgba(239, 68, 68, 0.38);
        }

        .member-badge-amber {
          color: #fbc84a;
          background: rgba(120, 53, 15, 0.25);
          border: 1px solid rgba(245, 158, 11, 0.3);
        }

        .member-badge-green {
          color: #20d99a;
          background: rgba(6, 78, 59, 0.26);
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .pf-allocation-member-hours {
          flex-shrink: 0;
          text-align: right;
        }

        .pf-allocation-member-hours > div {
          font-size: 12px;
          font-weight: 600;
        }

        .pf-allocation-member-hours small {
          display: block;
          margin-top: 4px;
          font-size: 9px;
          font-weight: 600;
        }

        .hours-red {
          color: #ff626a;
        }

        .hours-blue {
          color: #60a5fa;
        }

        .hours-green {
          color: #20d99a;
        }

        .hours-total {
          color: #8195af;
        }

        .pf-allocation-member-progress {
          height: 5px;
          margin-top: 14px;
          background: #18273c;
          border-radius: 999px;
          overflow: hidden;
        }

        .pf-allocation-member-progress-fill {
          height: 100%;
          border-radius: inherit;
        }

        .member-progress-red {
          background: #ff5962;
        }

        .member-progress-blue {
          background: #3b82f6;
        }

        .member-progress-green {
          background: #0fd394;
        }

        .pf-allocation-assigned-tasks {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 12px;
        }

        .assigned-label {
          color: #8297b2;
          font-size: 9px;
          margin-right: 1px;
        }

        .pf-allocation-task-pill {
          min-height: 25px;
          padding: 4px 8px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #1c2c43;
          background: #101c2f;
          border-radius: 6px;
          color: #b7c6d9;
          font-size: 9px;
          transition:
            transform 0.18s ease,
            border-color 0.18s ease,
            background 0.18s ease;
        }

        .pf-allocation-task-pill:hover {
          transform: translateY(-2px);
          border-color: #2c4360;
          background: #142238;
        }

        .pf-allocation-task-pill small {
          color: #7f94ae;
          font-size: 8px;
        }

        .pf-allocation-task-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .task-dot-red {
          background: #ff5962;
        }

        .task-dot-amber {
          background: #fbbf24;
        }

        .task-dot-green {
          background: #18d89a;
        }

        .task-dot-blue {
          background: #38bdf8;
        }

        .task-dot-muted {
          background: #8293a9;
        }

        .pf-allocation-sidebar-content {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .pf-allocation-side-card {
          border-radius: 11px;
          border: 1px solid #1a293d;
          background: #0b1627;
          padding: 16px;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            box-shadow 0.22s ease;
        }

        .pf-allocation-side-card:hover {
          transform: translateY(-3px);
          border-color: #243952;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.16);
        }

        .pf-allocation-side-card-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 12px;
          border-bottom: 1px solid #1b293d;
        }

        .pf-allocation-side-card-heading > div {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pf-allocation-side-card-heading h2 {
          margin: 0;
          color: #f1f5fa;
          font-size: 12px;
          font-weight: 700;
        }

        .pf-allocation-side-card-heading svg {
          width: 16px;
          height: 16px;
          color: #ff5d64;
        }

        .pf-allocation-live-pill {
          padding: 4px 8px;
          border-radius: 999px;
          background: #182c4d;
          color: #a7c6ee;
          font-size: 8px;
          font-weight: 700;
          animation: allocationLiveGlow 2.4s ease-in-out infinite;
        }

        .pf-allocation-health-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-top: 12px;
        }

        .pf-allocation-health-row {
          min-height: 43px;
          padding: 7px 9px;
          border: 1px solid #1b2b42;
          border-radius: 7px;
          background: #0e1a2d;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          transition:
            transform 0.18s ease,
            border-color 0.18s ease,
            background 0.18s ease;
        }

        .pf-allocation-health-row:hover {
          transform: translateX(3px);
          border-color: #2a405d;
          background: #101f34;
        }

        .pf-allocation-health-person {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pf-allocation-health-person span {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: #172b47;
          border: 1px solid #29415f;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #c1d0e2;
          font-size: 8px;
          font-weight: 700;
          transition: transform 0.18s ease;
        }

        .pf-allocation-health-row:hover
          .pf-allocation-health-person span {
          transform: scale(1.07);
        }

        .pf-allocation-health-person strong {
          color: #d9e3ef;
          font-size: 10px;
        }

        .pf-allocation-health-row em {
          font-style: normal;
          font-size: 8px;
          font-weight: 800;
          padding: 4px 6px;
          border-radius: 4px;
        }

        .health-high {
          color: #ff626a;
          background: rgba(127, 29, 29, 0.35);
        }

        .health-medium {
          color: #fbc84b;
          background: rgba(120, 53, 15, 0.3);
        }

        .health-healthy {
          color: #20d99a;
          background: rgba(6, 78, 59, 0.3);
        }

        .pf-allocation-health-summary {
          margin-top: 12px;
          padding: 11px;
          border: 1px solid #253650;
          border-radius: 8px;
          background: #0d192c;
          display: flex;
          gap: 9px;
        }

        .summary-icon {
          width: 26px;
          height: 26px;
          min-width: 26px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4db8ff;
          background: rgba(37, 99, 235, 0.12);
          animation: allocationSummaryPulse 2.5s ease-in-out infinite;
        }

        .summary-icon svg {
          width: 14px;
          height: 14px;
        }

        .pf-allocation-health-summary strong {
          color: #f0f4f9;
          font-size: 9px;
        }

        .pf-allocation-health-summary p {
          margin: 4px 0 0;
          color: #8398b1;
          font-size: 8px;
          line-height: 1.45;
        }

        .pf-allocation-review-button {
          width: 100%;
          height: 34px;
          margin-top: 9px;
          border: 0;
          border-radius: 6px;
          background: #2563eb;
          color: #fff;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
          transition:
            transform 0.18s ease,
            background 0.18s ease,
            box-shadow 0.18s ease;
        }

        .pf-allocation-review-button:hover {
          background: #3472eb;
          transform: translateY(-2px);
          box-shadow: 0 7px 18px rgba(37, 99, 235, 0.2);
        }

        .pf-allocation-review-button:active {
          transform: translateY(0);
        }

        .pf-allocation-review-button span {
          margin-left: 7px;
          font-size: 12px;
          transition: transform 0.18s ease;
          display: inline-block;
        }

        .pf-allocation-review-button:hover span {
          transform: translateX(3px);
        }

        .pf-allocation-queue-icon {
          color: #8fa5c0 !important;
        }

        .pf-allocation-pending-count {
          padding: 4px 7px;
          border-radius: 999px;
          background: #18263b;
          color: #a7b9d0;
          font-size: 8px;
          font-weight: 700;
        }

        .pf-allocation-queue-list {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-top: 12px;
        }

        .pf-allocation-queue-item {
          padding: 11px;
          border-radius: 8px;
          border: 1px solid #1a2a40;
          background: #0e192b;
          transition:
            transform 0.18s ease,
            border-color 0.18s ease,
            background 0.18s ease;
        }

        .pf-allocation-queue-item:hover {
          transform: translateX(-2px);
          border-color: #2b405c;
          background: #101e32;
        }

        .pf-allocation-queue-item-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
        }

        .pf-allocation-queue-item h3 {
          margin: 0;
          color: #f0f4fa;
          font-size: 9px;
          line-height: 1.35;
        }

        .queue-priority {
          flex-shrink: 0;
          padding: 3px 5px;
          border-radius: 4px;
          font-size: 7px;
          font-weight: 800;
        }

        .queue-high-priority {
          color: #ff666d;
          background: rgba(127, 29, 29, 0.32);
          border: 1px solid rgba(239, 68, 68, 0.25);
        }

        .queue-med-priority {
          color: #fbc84b;
          background: rgba(120, 53, 15, 0.3);
          border: 1px solid rgba(245, 158, 11, 0.24);
        }

        .queue-urgent {
          color: #ff626a;
          background: rgba(127, 29, 29, 0.38);
          border: 1px solid rgba(239, 68, 68, 0.35);
          animation: allocationUrgentPulse 2.3s ease-in-out infinite;
        }

        .pf-allocation-queue-item > p {
          margin: 6px 0 9px;
          color: #8094ae;
          font-size: 8px;
        }

        .pf-allocation-queue-item > p strong {
          color: #aebfd3;
        }

        .pf-allocation-select-wrapper {
          position: relative;
        }

        .pf-allocation-select-wrapper select {
          width: 100%;
          height: 32px;
          appearance: none;
          padding: 0 30px 0 9px;
          border: 1px solid #283850;
          border-radius: 6px;
          outline: none;
          background: #080f1c;
          color: #aebfd3;
          font-size: 9px;
          cursor: pointer;
          transition:
            border-color 0.18s ease,
            background 0.18s ease;
        }

        .pf-allocation-select-wrapper select:hover {
          border-color: #344a67;
          background: #0a1423;
        }

        .pf-allocation-select-wrapper select:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.08);
        }

        .pf-allocation-select-wrapper svg {
          position: absolute;
          width: 13px;
          height: 13px;
          right: 8px;
          top: 9px;
          color: #71859f;
          pointer-events: none;
          transition: transform 0.18s ease;
        }

        .pf-allocation-select-wrapper:hover svg {
          transform: translateY(1px);
        }

        .pf-allocation-assignment-confirmed {
          margin-top: 7px;
          color: #20d99a;
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 8px;
          font-weight: 600;
        }

        .pf-allocation-assignment-confirmed svg {
          width: 12px;
          height: 12px;
        }

        /* =====================================================
           ANIMATION SYSTEM
           ===================================================== */

        .pf-allocation-animated-sidebar {
          animation: allocationSidebarIn 0.7s cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .pf-allocation-animated-header {
          animation: allocationHeaderIn 0.65s ease-out 0.08s both;
        }

        .pf-allocation-animated-page .pf-allocation-heading {
          animation: allocationFadeSlideUp 0.65s ease-out 0.16s both;
        }

        .pf-allocation-animated-page .pf-allocation-kpi-grid {
          animation: allocationFadeSlideUp 0.65s ease-out 0.24s both;
        }

        .pf-allocation-animated-kpi {
          animation: allocationCardIn 0.65s cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .pf-allocation-animated-kpi:nth-child(1) {
          animation-delay: 0.28s;
        }

        .pf-allocation-animated-kpi:nth-child(2) {
          animation-delay: 0.36s;
        }

        .pf-allocation-animated-kpi:nth-child(3) {
          animation-delay: 0.44s;
        }

        .pf-allocation-animated-kpi:nth-child(4) {
          animation-delay: 0.52s;
        }

        .pf-allocation-animated-kpi-fill {
          transform-origin: left center;
          animation: allocationProgressFill 1.1s
            cubic-bezier(0.22, 1, 0.36, 1) 0.72s both;
        }

        .pf-allocation-animated-filter-bar {
          animation: allocationFadeSlideUp 0.65s ease-out 0.58s both;
        }

        .pf-allocation-animated-member {
          animation: allocationMemberIn 0.65s
            cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .pf-allocation-animated-member:nth-child(1) {
          animation-delay: 0.68s;
        }

        .pf-allocation-animated-member:nth-child(2) {
          animation-delay: 0.76s;
        }

        .pf-allocation-animated-member:nth-child(3) {
          animation-delay: 0.84s;
        }

        .pf-allocation-animated-member:nth-child(4) {
          animation-delay: 0.92s;
        }

        .pf-allocation-animated-member:nth-child(5) {
          animation-delay: 1s;
        }

        .pf-allocation-animated-member-progress {
          transform-origin: left center;
          animation: allocationProgressFill 1s
            cubic-bezier(0.22, 1, 0.36, 1) 1.05s both;
        }

        .pf-allocation-animated-side-card {
          animation: allocationSideCardIn 0.7s
            cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .pf-allocation-side-card:nth-child(1) {
          animation-delay: 0.7s;
        }

        .pf-allocation-side-card:nth-child(2) {
          animation-delay: 0.82s;
        }

        .pf-allocation-animated-health-row {
          animation: allocationRowIn 0.45s ease-out both;
        }

        .pf-allocation-animated-health-row:nth-child(1) {
          animation-delay: 1s;
        }

        .pf-allocation-animated-health-row:nth-child(2) {
          animation-delay: 1.08s;
        }

        .pf-allocation-animated-health-row:nth-child(3) {
          animation-delay: 1.16s;
        }

        .pf-allocation-animated-health-row:nth-child(4) {
          animation-delay: 1.24s;
        }

        .pf-allocation-animated-queue-item {
          animation: allocationQueueIn 0.5s ease-out both;
        }

        .pf-allocation-animated-queue-item:nth-child(1) {
          animation-delay: 1.02s;
        }

        .pf-allocation-animated-queue-item:nth-child(2) {
          animation-delay: 1.1s;
        }

        .pf-allocation-animated-queue-item:nth-child(3) {
          animation-delay: 1.18s;
        }

        .pf-allocation-assignment-animation {
          animation: allocationConfirmationIn 0.35s ease-out both;
        }

        @keyframes allocationSidebarIn {
          from {
            opacity: 0;
            transform: translateX(-24px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes allocationHeaderIn {
          from {
            opacity: 0;
            transform: translateY(-14px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes allocationFadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes allocationCardIn {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.98);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes allocationMemberIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes allocationSideCardIn {
          from {
            opacity: 0;
            transform: translateX(18px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes allocationRowIn {
          from {
            opacity: 0;
            transform: translateX(10px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes allocationQueueIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes allocationProgressFill {
          from {
            transform: scaleX(0);
          }

          to {
            transform: scaleX(1);
          }
        }

        @keyframes allocationConfirmationIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes allocationLiveGlow {
          0%,
          100% {
            box-shadow: 0 0 0 rgba(239, 68, 68, 0);
          }

          50% {
            box-shadow: 0 0 14px rgba(239, 68, 68, 0.14);
          }
        }

        @keyframes allocationLiveDot {
          0%,
          100% {
            opacity: 0.65;
            transform: scale(0.85);
          }

          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        @keyframes allocationNotificationPulse {
          0%,
          100% {
            opacity: 0.7;
            transform: scale(0.85);
          }

          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        @keyframes allocationAlertPulse {
          0%,
          100% {
            box-shadow:
              0 0 0 2px rgba(5, 13, 25, 0.35),
              0 0 0 rgba(255, 93, 97, 0);
          }

          50% {
            box-shadow:
              0 0 0 2px rgba(5, 13, 25, 0.35),
              0 0 10px rgba(255, 93, 97, 0.45);
          }
        }

        @keyframes allocationSectionIconPulse {
          0%,
          100% {
            opacity: 0.75;
          }

          50% {
            opacity: 1;
          }
        }

        @keyframes allocationSummaryPulse {
          0%,
          100% {
            box-shadow: 0 0 0 rgba(37, 99, 235, 0);
          }

          50% {
            box-shadow: 0 0 12px rgba(37, 99, 235, 0.16);
          }
        }

        @keyframes allocationUrgentPulse {
          0%,
          100% {
            box-shadow: 0 0 0 rgba(239, 68, 68, 0);
          }

          50% {
            box-shadow: 0 0 9px rgba(239, 68, 68, 0.13);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pf-allocation-page *,
          .pf-allocation-page *::before,
          .pf-allocation-page *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }

        @media (max-width: 1250px) {
          .pf-allocation-sidebar {
            width: 215px;
            min-width: 215px;
          }

          .pf-allocation-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .pf-allocation-main-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .pf-allocation-sidebar-content {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 850px) {
          .pf-allocation-sidebar {
            width: 190px;
            min-width: 190px;
          }

          .pf-allocation-header-nav {
            display: none;
          }

          .pf-allocation-content {
            padding: 22px 18px 35px;
          }

          .pf-allocation-heading {
            flex-direction: column;
          }

          .pf-allocation-heading-actions {
            width: 100%;
          }

          .pf-allocation-heading-action {
            flex: 1;
            justify-content: center;
          }

          .pf-allocation-filter-bar {
            align-items: flex-start;
            flex-direction: column;
          }

          .pf-allocation-sidebar-content {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .pf-allocation-sidebar {
            width: 72px;
            min-width: 72px;
          }

          .pf-allocation-brand {
            padding: 0;
            justify-content: center;
          }

          .pf-allocation-brand > div:last-child,
          .pf-allocation-nav-item span:not(.pf-allocation-nav-alert),
          .pf-allocation-new-project span,
          .pf-allocation-logout span {
            display: none;
          }

          .pf-allocation-nav-item {
            justify-content: center;
            padding: 0;
          }

          .pf-allocation-new-project {
            width: 42px;
            margin: auto;
          }

          .pf-allocation-logout {
            justify-content: center;
            padding: 0;
          }

          .pf-allocation-header {
            padding: 0 16px;
          }

          .pf-allocation-header-left {
            gap: 0;
          }

          .pf-allocation-kpi-grid {
            grid-template-columns: 1fr;
          }

          .pf-allocation-heading-left h1 {
            font-size: 25px;
            flex-wrap: wrap;
          }

          .pf-allocation-main-grid {
            grid-template-columns: 1fr;
          }

          .pf-allocation-member-top {
            align-items: flex-start;
            flex-direction: column;
          }

          .pf-allocation-member-hours {
            text-align: left;
          }
        }
      `}</style>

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