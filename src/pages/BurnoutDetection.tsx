import React from "react";
import { useNavigate } from "react-router-dom";
import { Settings, Bell } from "lucide-react";

type IconName =
  | "dashboard"
  | "timeline"
  | "users"
  | "bolt"
  | "plus"
  | "logout"
  | "bell"
  | "settings"
  | "calendar"
  | "download"
  | "eye"
  | "check"
  | "warning";

type RiskLevel =
  | "critical"
  | "high"
  | "elevated"
  | "healthy";

interface Metric {
  title: string;
  value: string;
  detail: string;
  valueClass: string;
  progressClass?: string;
}

interface Member {
  initials: string;
  name: string;
  role: string;
  squad: string;
  risk: string;
  riskLevel: RiskLevel;
  message: string;
  metrics: Metric[];
  action1: string;
  action2: string;
  action1Icon?: IconName;
  action1Type: "red" | "blue" | "dark" | "green-dark";
  healthy?: boolean;
}

const members: Member[] = [
  {
    initials: "AR",
    name: "Alex Rivera",
    role: "Senior UI/UX Designer",
    squad: "Squad Alpha",
    risk: "CRITICAL RISK",
    riskLevel: "critical",
    message:
      "Fatigue Score: 94/100 (Immediate action required)",
    metrics: [
      {
        title: "Workload Capacity",
        value: "118%",
        detail: "(47h / 40h)",
        valueClass: "metric-red",
        progressClass: "progress-red-100",
      },
      {
        title: "Off-hours Slack",
        value: "High",
        detail: "Active after 10:30 PM",
        valueClass: "metric-amber",
      },
      {
        title: "Weekend Activity",
        value: "4 Reviews",
        detail: "Past 2 weekends active",
        valueClass: "metric-red",
      },
      {
        title: "Time-off Balance",
        value: "18 Days Unused",
        detail: "No PTO in 140+ days",
        valueClass: "metric-white",
      },
    ],
    action1: "Schedule 1-on-1",
    action2: "Redistribute 2 Tasks",
    action1Icon: "calendar",
    action1Type: "red",
  },

  {
    initials: "MV",
    name: "Marcus Vance",
    role: "Principal Backend Architect",
    squad: "Cloud Infra",
    risk: "HIGH RISK",
    riskLevel: "high",
    message:
      "Velocity dropped -15% (Severe cognitive fatigue)",
    metrics: [
      {
        title: "Workload Capacity",
        value: "112%",
        detail: "(45h / 40h)",
        valueClass: "metric-red",
        progressClass: "progress-red-90",
      },
      {
        title: "On-Call Alerts",
        value: "9 Incidents",
        detail: "3 during sleep hours",
        valueClass: "metric-red",
      },
      {
        title: "Weekend Activity",
        value: "6 Commits",
        detail: "Sunday incident fix",
        valueClass: "metric-amber",
      },
      {
        title: "Consecutive Sprints",
        value: "4 Overload",
        detail: "Avg 46h logged",
        valueClass: "metric-amber-light",
      },
    ],
    action1: "Assign On-Call Co-Pilot",
    action2: "Swap Incident Shift",
    action1Icon: "users",
    action1Type: "blue",
  },

  {
    initials: "JL",
    name: "Jamie Lin",
    role: "Lead Frontend Engineer",
    squad: "Core App",
    risk: "ELEVATED RISK",
    riskLevel: "elevated",
    message:
      "Context-switching overload (5 concurrent epics)",
    metrics: [
      {
        title: "Workload Capacity",
        value: "95%",
        detail: "(38h / 40h)",
        valueClass: "metric-amber",
        progressClass: "progress-amber-95",
      },
      {
        title: "Context Switching",
        value: "5 Epics",
        detail: "High fragmentation",
        valueClass: "metric-amber",
      },
      {
        title: "Weekend Activity",
        value: "0 Events",
        detail: "Protected weekends",
        valueClass: "metric-green",
      },
      {
        title: "Time-off Balance",
        value: "12 Days",
        detail: "No leave in 90 days",
        valueClass: "metric-white",
      },
    ],
    action1: "Monitor Load",
    action2: "Re-focus Epic Scopes",
    action1Icon: "eye",
    action1Type: "green-dark",
  },

  {
    initials: "SC",
    name: "Sophia Chen",
    role: "Frontend Engineer",
    squad: "Core App",
    risk: "OPTIMAL / HEALTHY",
    riskLevel: "healthy",
    message:
      "Balanced work pattern • Healthy sprint rhythm",
    metrics: [
      {
        title: "Workload Capacity",
        value: "60%",
        detail: "(24h / 40h)",
        valueClass: "metric-green",
        progressClass: "progress-green-60",
      },
      {
        title: "Off-hours Slack",
        value: "Minimal",
        detail: "Offline past 6:00 PM",
        valueClass: "metric-green",
      },
      {
        title: "Weekend Activity",
        value: "0 Events",
        detail: "Fully rested",
        valueClass: "metric-green",
      },
      {
        title: "Time-off Balance",
        value: "9 Days",
        detail: "PTO taken 2 wks ago",
        valueClass: "metric-white",
      },
    ],
    action1: "Healthy Load Rhythm",
    action2: "Can Absorb 1 Task",
    action1Type: "dark",
    healthy: true,
  },
];

const sprints = [
  {
    name: "Sprint 22 (Aug 15 - Aug 28)",
    total: "43.2 hrs total",
    overtime: "(+3.2h)",
    standard: "80%",
    overtimeWidth: "8%",
    overtimeClass: "pf-burnout-bar-red",
  },
  {
    name: "Sprint 23 (Aug 29 - Sep 11)",
    total: "45.8 hrs total",
    overtime: "(+5.8h)",
    standard: "80%",
    overtimeWidth: "14%",
    overtimeClass: "pf-burnout-bar-red-80",
  },
  {
    name: "Sprint 24 (Sep 12 - Sep 25)",
    total: "48.5 hrs total",
    overtime: "(+8.5h)",
    standard: "80%",
    overtimeWidth: "21%",
    overtimeClass: "pf-burnout-bar-red-100",
  },
  {
    name: "Sprint 25 (Sep 26 - Oct 09)",
    total: "51.4 hrs total",
    overtime: "(+11.4h Peak)",
    standard: "75%",
    overtimeWidth: "28%",
    overtimeClass: "pf-burnout-bar-red-100",
  },
];

function Icon({
  name,
  className = "",
}: {
  name: IconName;
  className?: string;
}) {
  const commonProps = {
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24",
    className,
    "aria-hidden": true,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...commonProps}>
          <path
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "timeline":
      return (
        <svg {...commonProps}>
          <path
            d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "users":
      return (
        <svg {...commonProps}>
          <path
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "bolt":
      return (
        <svg
          className={className}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M13 10V3L4 14h7v7l9-11h-7z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    case "plus":
      return (
        <svg {...commonProps}>
          <path
            d="M12 4v16m8-8H4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    case "logout":
      return (
        <svg {...commonProps}>
          <path
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "bell":
      return (
        <Bell
          className={className}
          aria-hidden="true"
          strokeWidth={1.8}
        />
      );

    case "settings":
      return (
        <Settings
          className={className}
          aria-hidden="true"
          strokeWidth={1.8}
        />
      );

    case "calendar":
      return (
        <svg {...commonProps}>
          <path
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    case "download":
      return (
        <svg {...commonProps}>
          <path
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    case "eye":
      return (
        <svg {...commonProps}>
          <path
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
          <path
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    case "check":
      return (
        <svg {...commonProps}>
          <path
            d="M5 13l4 4L19 7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    case "warning":
      return (
        <svg {...commonProps}>
          <path
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      );

    default:
      return null;
  }
}

function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="pf-burnout-sidebar pf-burnout-animated-sidebar">
      <div className="pf-burnout-sidebar-top">
        <div className="pf-burnout-brand">
          <div className="pf-burnout-brand-mark pf-burnout-brand-mark-animated">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8L19.5 8 12 11.2 4.5 8 12 4.8zM4 9.6l7 3.7v7.5l-7-3.5V9.6zm9 11.2v-7.5l7-3.7v7.7l-7 3.5z" />
            </svg>
          </div>

          <div>
            <span className="pf-burnout-brand-title">
              ProjectFlow
            </span>

            <span className="pf-burnout-brand-subtitle">
              MANAGER PORTAL
            </span>
          </div>
        </div>

        <nav
          className="pf-burnout-nav"
          aria-label="Sidebar"
        >
          <button
            type="button"
            className="pf-burnout-nav-item"
            onClick={() =>
              navigate("/manager-dashboard")
            }
          >
            <Icon name="dashboard" />
            Overview
          </button>

          <button
            type="button"
            className="pf-burnout-nav-item"
          >
            <Icon name="timeline" />
            Project Timeline
          </button>

          <button
            type="button"
            className="pf-burnout-nav-item"
            onClick={() =>
              navigate("/manager/task-allocation")
            }
          >
            <Icon name="users" />
            Team Workload
          </button>

          <button
            type="button"
            className="pf-burnout-nav-item pf-burnout-nav-item-active"
          >
            <div className="pf-burnout-nav-active-content">
              <Icon name="bolt" />
              <span>Burnout Detection</span>
            </div>

            <span className="pf-burnout-alert-dot pf-burnout-alert-dot-animated" />
          </button>
        </nav>
      </div>

      <div className="pf-burnout-sidebar-bottom">
        <button
          type="button"
          className="pf-burnout-new-project"
        >
          <Icon name="plus" />
          New Project
        </button>

        <button
          type="button"
          className="pf-burnout-logout"
          onClick={() =>
            navigate("/manager/login")
          }
        >
          <Icon name="logout" />
          Logout
        </button>
      </div>
    </aside>
  );
}

function Header() {
  const navigate = useNavigate();

  return (
    <header className="pf-burnout-header pf-burnout-animated-header">
      <div className="pf-burnout-header-left">
        <span className="pf-burnout-header-brand">
          ProjectFlow
        </span>

        <nav className="pf-burnout-header-nav">
          <button
            type="button"
            className="pf-burnout-header-nav-item"
          >
            Dashboard
          </button>

          <button
            type="button"
            className="pf-burnout-header-nav-item"
          >
            Projects
          </button>

          <button
            type="button"
            className="pf-burnout-header-nav-active"
          >
            Team
          </button>

          <button
            type="button"
            className="pf-burnout-header-nav-item"
          >
            Reports
          </button>
        </nav>
      </div>

      <div className="pf-burnout-header-right">
        <button
          type="button"
          className="pf-burnout-icon-button pf-burnout-icon-hover"
          aria-label="Notifications"
        >
          <Icon name="bell" />
          <span className="pf-burnout-notification-dot" />
        </button>

        <button
          type="button"
          className="pf-burnout-icon-button pf-burnout-icon-hover"
          aria-label="Settings"
        >
          <Icon name="settings" />
        </button>

        <div className="pf-burnout-header-divider" />

        <button
          type="button"
          className="pf-burnout-avatar pf-burnout-avatar-hover"
          onClick={() => navigate("/profile")}
          aria-label="Profile"
        >
          S
        </button>
      </div>
    </header>
  );
}

function KPISection() {
  return (
    <section className="pf-burnout-kpi-grid pf-burnout-animated-kpis">
      <div className="pf-burnout-kpi kpi-red pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            High Burnout Risk
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-red">
            Immediate Attention
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <span className="pf-burnout-kpi-value">
            3 Members
          </span>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-red">
            ↓ +1 vs last sprint
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div className="pf-burnout-kpi-progress-fill pf-burnout-fill-red pf-burnout-progress-animated" />
        </div>
      </div>

      <div className="pf-burnout-kpi kpi-amber pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            Avg Weekly Overtime
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-amber">
            Elevated Level
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <span className="pf-burnout-kpi-value">
            11.4 hrs
          </span>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-amber">
            ↑ +2.3 hrs threshold
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div className="pf-burnout-kpi-progress-fill pf-burnout-fill-amber pf-burnout-progress-animated" />
        </div>
      </div>

      <div className="pf-burnout-kpi kpi-green pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            Team Well-being Score
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-amber">
            Moderate Fatigue
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <div>
            <span className="pf-burnout-kpi-value">
              68
            </span>

            <span className="pf-burnout-kpi-value-unit">
              {" "}
              / 100
            </span>
          </div>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-red">
            -4 pts this month
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div className="pf-burnout-kpi-progress-fill pf-burnout-fill-green pf-burnout-progress-animated" />
        </div>
      </div>

      <div className="pf-burnout-kpi kpi-blue pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            Sustained High Load
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-blue">
            &gt;85% Capacity
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <span className="pf-burnout-kpi-value">
            5 Engineers
          </span>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-muted">
            3+ Sprints in a row
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div className="pf-burnout-kpi-progress-fill pf-burnout-fill-blue pf-burnout-progress-animated" />
        </div>
      </div>
    </section>
  );
}

function Filters() {
  return (
    <section className="pf-burnout-filter-bar pf-burnout-filter-animated">
      <div className="pf-burnout-squad-filters">
        <button
          type="button"
          className="pf-burnout-filter-button active"
        >
          All Squads (16)
        </button>

        <button
          type="button"
          className="pf-burnout-filter-button"
        >
          Frontend Squad
        </button>

        <button
          type="button"
          className="pf-burnout-filter-button"
        >
          Backend &amp; Cloud
        </button>

        <button
          type="button"
          className="pf-burnout-filter-button"
        >
          UI/UX Design
        </button>

        <button
          type="button"
          className="pf-burnout-filter-button"
        >
          QA &amp; Sec
        </button>
      </div>

      <div className="pf-burnout-risk-filters">
        <span className="pf-burnout-risk-label">
          Risk Status:
        </span>

        <button
          type="button"
          className="pf-burnout-risk-button pf-burnout-risk-high"
        >
          <span />
          High Risk (3)
        </button>

        <button
          type="button"
          className="pf-burnout-risk-button pf-burnout-risk-elevated"
        >
          <span />
          Elevated (4)
        </button>

        <button
          type="button"
          className="pf-burnout-risk-button pf-burnout-risk-healthy"
        >
          <span />
          Healthy (9)
        </button>
      </div>
    </section>
  );
}

function MemberCard({
  member,
  index,
}: {
  member: Member;
  index: number;
}) {
  const borderClass =
    member.riskLevel === "critical"
      ? "pf-burnout-border-critical"
      : member.riskLevel === "high"
        ? "pf-burnout-border-high"
        : member.riskLevel === "elevated"
          ? "pf-burnout-border-elevated"
          : "pf-burnout-border-healthy";

  const statusClass =
    member.riskLevel === "elevated"
      ? "status-amber"
      : member.riskLevel === "healthy"
        ? "status-green"
        : "status-red";

  const badgeClass =
    member.riskLevel === "critical"
      ? "badge-critical"
      : member.riskLevel === "high"
        ? "badge-high"
        : member.riskLevel === "elevated"
          ? "badge-elevated"
          : "badge-healthy";

  const messageClass =
    member.riskLevel === "healthy"
      ? "message-green"
      : member.riskLevel === "elevated"
        ? "message-amber"
        : "message-red";

  return (
    <article
      className={`pf-burnout-member-card ${borderClass} pf-burnout-member-animated`}
      style={{
        animationDelay: `${0.08 + index * 0.1}s`,
      }}
    >
      <div className="pf-burnout-member-inner">
        <div className="pf-burnout-member-identity">
          <div className="pf-burnout-member-avatar-wrap">
            <div className="pf-burnout-member-avatar pf-burnout-member-avatar-animated">
              {member.initials}
            </div>

            <span
              className={`pf-burnout-member-status ${statusClass} ${
                member.riskLevel !== "healthy"
                  ? "pf-burnout-status-pulse"
                  : ""
              }`}
            />
          </div>

          <div className="pf-burnout-member-info">
            <div className="pf-burnout-member-name-row">
              <h3 className="pf-burnout-member-name">
                {member.name}
              </h3>

              <span
                className={`pf-burnout-risk-badge ${badgeClass}`}
              >
                {member.risk}
              </span>
            </div>

            <p className="pf-burnout-member-role">
              {member.role} • {member.squad}
            </p>

            <p
              className={`pf-burnout-member-message ${messageClass}`}
            >
              {member.message}
            </p>
          </div>
        </div>

        <div className="pf-burnout-metrics">
          {member.metrics.map((metric) => (
            <div
              className="pf-burnout-metric"
              key={metric.title}
            >
              <span className="pf-burnout-metric-title">
                {metric.title}
              </span>

              <div className="pf-burnout-metric-value-row">
                <span
                  className={`pf-burnout-metric-value ${metric.valueClass}`}
                >
                  {metric.value}
                </span>

                <span className="pf-burnout-metric-detail">
                  {metric.detail}
                </span>
              </div>

              {metric.progressClass && (
                <div className="pf-burnout-metric-progress">
                  <div
                    className={`pf-burnout-metric-progress-fill ${metric.progressClass} pf-burnout-metric-progress-animated`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pf-burnout-member-actions">
          {member.healthy ? (
            <>
              <span className="pf-burnout-healthy-status">
                <Icon name="check" />
                Healthy Load Rhythm
              </span>

              <button
                type="button"
                className="pf-burnout-member-action action-dark pf-burnout-action-hover"
              >
                Can Absorb 1 Task
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`pf-burnout-member-action pf-burnout-action-hover ${
                  member.action1Type === "red"
                    ? "action-red"
                    : member.action1Type === "blue"
                      ? "action-blue"
                      : "action-dark action-dark-green-icon"
                }`}
              >
                {member.action1Icon && (
                  <Icon name={member.action1Icon} />
                )}

                {member.action1}
              </button>

              <button
                type="button"
                className={`pf-burnout-member-action pf-burnout-action-hover ${
                  member.action1Type === "green-dark"
                    ? "action-dark-muted"
                    : "action-dark"
                }`}
              >
                {member.action2}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function Analytics() {
  return (
    <section className="pf-burnout-analytics pf-burnout-analytics-animated">
      <div className="pf-burnout-analytics-card pf-burnout-chart-card pf-burnout-analytics-card-hover">
        <div>
          <div className="pf-burnout-analytics-heading">
            <div>
              <h3 className="pf-burnout-analytics-title">
                Fatigue &amp; Overtime Trend (Last 6 Sprints)
              </h3>

              <p className="pf-burnout-analytics-description">
                Average weekly logged hours vs overtime threshold per
                sprint
              </p>
            </div>

            <div className="pf-burnout-chart-legend">
              <span className="pf-burnout-legend-item">
                <span className="pf-burnout-legend-square legend-blue" />
                Standard (40h)
              </span>

              <span className="pf-burnout-legend-item legend-red-text">
                <span className="pf-burnout-legend-square legend-red" />
                Overtime Hours
              </span>
            </div>
          </div>

          <div className="pf-burnout-bars">
            {sprints.map((sprint, index) => (
              <div
                className="pf-burnout-bar-row pf-burnout-bar-row-animated"
                key={sprint.name}
                style={{
                  animationDelay: `${0.1 + index * 0.1}s`,
                }}
              >
                <div className="pf-burnout-bar-label">
                  <span>{sprint.name}</span>

                  <span className="pf-burnout-bar-value">
                    {sprint.total}{" "}
                    <span className="pf-burnout-bar-overtime">
                      {sprint.overtime}
                    </span>
                  </span>
                </div>

                <div className="pf-burnout-bar-track">
                  <div
                    className="pf-burnout-bar-standard pf-burnout-chart-bar-animated"
                    style={{
                      width: sprint.standard,
                    }}
                  />

                  <div
                    className={`${sprint.overtimeClass} pf-burnout-chart-bar-animated`}
                    style={{
                      width: sprint.overtimeWidth,
                    }}
                  />
                </div>
              </div>
            ))}

            <div
              className="pf-burnout-bar-row pf-burnout-bar-row-animated"
              style={{
                animationDelay: "0.5s",
              }}
            >
              <div className="pf-burnout-bar-label">
                <span className="pf-burnout-current-label">
                  <span className="pf-burnout-current-dot" />
                  Sprint 26 (Current - In Progress)
                </span>

                <span className="pf-burnout-current-value">
                  On track for 49.0 hrs
                </span>
              </div>

              <div className="pf-burnout-bar-track">
                <div
                  className="pf-burnout-bar-standard pf-burnout-chart-bar-animated"
                  style={{ width: "78%" }}
                />

                <div
                  className="pf-burnout-bar-amber pf-burnout-chart-bar-animated"
                  style={{ width: "20%" }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pf-burnout-warning-signal pf-burnout-warning-animated">
          <Icon name="warning" />

          <p>
            <strong>Warning Signal:</strong>{" "}
            Overtime hours have increased for 4 consecutive sprints,
            heavily correlated with recent mobile release deadlines.
          </p>
        </div>
      </div>

      <div className="pf-burnout-analytics-card pf-burnout-warning-card pf-burnout-analytics-card-hover">
        <div>
          <h3 className="pf-burnout-analytics-title">
            Early Warning Factors
          </h3>

          <p className="pf-burnout-analytics-description">
            Aggregated behavioral indicators across 16 contributors
          </p>

          <div className="pf-burnout-factors">
            <div className="pf-burnout-factor pf-burnout-factor-hover">
              <div className="pf-burnout-factor-content">
                <span className="pf-burnout-factor-title">
                  Late Night Activity (&gt;8:00 PM)
                </span>

                <p className="pf-burnout-factor-description">
                  Frequent Git commits &amp; PR reviews past work hours
                </p>
              </div>

              <span className="pf-burnout-factor-badge factor-red">
                28% of Team
              </span>
            </div>

            <div className="pf-burnout-factor pf-burnout-factor-hover">
              <div className="pf-burnout-factor-content">
                <span className="pf-burnout-factor-title">
                  Context Switching Stress
                </span>

                <p className="pf-burnout-factor-description">
                  Engineers actively assigned to &gt;3 simultaneous
                  initiatives
                </p>
              </div>

              <span className="pf-burnout-factor-badge factor-amber">
                4 Engineers
              </span>
            </div>

            <div className="pf-burnout-factor pf-burnout-factor-hover">
              <div className="pf-burnout-factor-content">
                <span className="pf-burnout-factor-title">
                  Time-Off Deprivation
                </span>

                <p className="pf-burnout-factor-description">
                  High-risk members without any vacation or sick leave
                  in 90+ days
                </p>
              </div>

              <span className="pf-burnout-factor-badge factor-red">
                60% High Risk
              </span>
            </div>
          </div>
        </div>

        <div className="pf-burnout-ai-box pf-burnout-ai-animated">
          <div className="pf-burnout-ai-heading">
            <Icon name="bolt" />
            <h4>AI Recommended Interventions</h4>
          </div>

          <ul className="pf-burnout-ai-list">
            <li>
              Cap Sprint 27 scope commitments for{" "}
              <strong>Squad Alpha</strong> by 20%.
            </li>

            <li>
              Instigate mandatory On-Call rotation handover for{" "}
              <strong>Marcus Vance</strong>.
            </li>

            <li>
              Declare a{" "}
              <strong className="ai-green">
                No-Meeting Focus Friday
              </strong>{" "}
              to reduce context switching.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function BurnoutDetection() {
  return (
    <div className="pf-burnout-page pf-burnout-page-animated">
      <Sidebar />

      <div className="pf-burnout-wrapper">
        <Header />

        <main className="pf-burnout-main">
          <section className="pf-burnout-page-heading pf-burnout-heading-animated">
            <div className="pf-burnout-heading-content">
              <div className="pf-burnout-heading-title-row">
                <h1 className="pf-burnout-title">
                  Burnout Detection &amp; Team Well-being
                </h1>

                <span className="pf-burnout-live-badge">
                  <span className="pf-burnout-live-dot pf-burnout-live-dot-animated" />
                  Live Monitoring
                </span>
              </div>

              <p className="pf-burnout-description">
                AI-driven workload fatigue analysis, overtime stress
                indicators, and early intervention signals across squads.
              </p>
            </div>

            <div className="pf-burnout-heading-actions">
              <button
                type="button"
                className="pf-burnout-action-button pf-burnout-heading-button-hover"
              >
                <Icon name="settings" />
                Set Alert Thresholds
              </button>

              <button
                type="button"
                className="pf-burnout-action-button pf-burnout-heading-button-hover"
              >
                <Icon name="download" />
                Export Well-being Report
              </button>
            </div>
          </section>

          <KPISection />

          <Filters />

          <section className="pf-burnout-watchlist pf-burnout-watchlist-animated">
            <div className="pf-burnout-section-heading">
              <h2 className="pf-burnout-section-title">
                <span>
                  Critical Watchlist &amp; Individual Diagnostic Signals
                </span>

                <span className="pf-burnout-section-subtitle">
                  (Sorted by urgency factor)
                </span>
              </h2>

              <span className="pf-burnout-section-count">
                Showing 5 of 16 Monitored Engineers
              </span>
            </div>

            <div className="pf-burnout-member-list">
              {members.map((member, index) => (
                <MemberCard
                  key={member.name}
                  member={member}
                  index={index}
                />
              ))}
            </div>
          </section>

          <Analytics />
        </main>
      </div>

      <style>{`
        /* =========================================================
           BURNOUT DETECTION PAGE ANIMATIONS
           ========================================================= */

        @keyframes burnoutPageFade {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes burnoutSidebarSlide {
          from {
            opacity: 0;
            transform: translateX(-28px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes burnoutHeaderSlide {
          from {
            opacity: 0;
            transform: translateY(-18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes burnoutHeadingRise {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes burnoutKpiRise {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes burnoutFilterRise {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes burnoutCardRise {
          from {
            opacity: 0;
            transform: translateY(32px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes burnoutAnalyticsRise {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes burnoutProgressGrow {
          from {
            transform: scaleX(0);
            transform-origin: left center;
          }
          to {
            transform: scaleX(1);
            transform-origin: left center;
          }
        }

        @keyframes burnoutBarGrow {
          from {
            transform: scaleX(0);
            transform-origin: left center;
          }
          to {
            transform: scaleX(1);
            transform-origin: left center;
          }
        }

        @keyframes burnoutPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 1;
          }

          50% {
            transform: scale(1.18);
            opacity: 0.7;
          }
        }

        @keyframes burnoutStatusPulse {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }

          50% {
            box-shadow: 0 0 0 5px rgba(239, 68, 68, 0.12);
          }
        }

        @keyframes burnoutWarningPulse {
          0%,
          100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-2px);
          }
        }

        @keyframes burnoutAiGlow {
          0%,
          100% {
            box-shadow: 0 0 0 rgba(0, 208, 132, 0);
          }

          50% {
            box-shadow: 0 0 24px rgba(0, 208, 132, 0.08);
          }
        }

        @keyframes burnoutBrandFloat {
          0%,
          100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-2px);
          }
        }

        .pf-burnout-page-animated {
          animation: burnoutPageFade 0.55s ease-out both;
        }

        .pf-burnout-animated-sidebar {
          animation: burnoutSidebarSlide 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .pf-burnout-brand-mark-animated {
          animation: burnoutBrandFloat 3s ease-in-out infinite;
        }

        .pf-burnout-animated-header {
          animation: burnoutHeaderSlide 0.55s ease-out 0.08s both;
        }

        .pf-burnout-heading-animated {
          animation: burnoutHeadingRise 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        .pf-burnout-animated-kpis .pf-burnout-kpi-animated {
          animation: burnoutKpiRise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .pf-burnout-animated-kpis .pf-burnout-kpi-animated:nth-child(1) {
          animation-delay: 0.18s;
        }

        .pf-burnout-animated-kpis .pf-burnout-kpi-animated:nth-child(2) {
          animation-delay: 0.26s;
        }

        .pf-burnout-animated-kpis .pf-burnout-kpi-animated:nth-child(3) {
          animation-delay: 0.34s;
        }

        .pf-burnout-animated-kpis .pf-burnout-kpi-animated:nth-child(4) {
          animation-delay: 0.42s;
        }

        .pf-burnout-kpi-animated {
          transition:
            transform 0.28s ease,
            box-shadow 0.28s ease;
        }

        .pf-burnout-kpi-animated:hover {
          transform: translateY(-5px);
        }

        .pf-burnout-progress-animated {
          transform-origin: left center;
          animation: burnoutProgressGrow 1s cubic-bezier(0.22, 1, 0.36, 1) 0.65s both;
        }

        .pf-burnout-filter-animated {
          animation: burnoutFilterRise 0.55s ease-out 0.48s both;
        }

        .pf-burnout-filter-button,
        .pf-burnout-risk-button {
          transition:
            transform 0.2s ease,
            opacity 0.2s ease,
            background-color 0.2s ease;
        }

        .pf-burnout-filter-button:hover,
        .pf-burnout-risk-button:hover {
          transform: translateY(-2px);
        }

        .pf-burnout-watchlist-animated {
          animation: burnoutHeadingRise 0.6s ease-out 0.55s both;
        }

        .pf-burnout-member-animated {
          opacity: 0;
          animation: burnoutCardRise 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
          transition:
            transform 0.28s ease,
            box-shadow 0.28s ease;
        }

        .pf-burnout-member-animated:hover {
          transform: translateY(-5px);
        }

        .pf-burnout-member-avatar-animated {
          transition:
            transform 0.25s ease,
            box-shadow 0.25s ease;
        }

        .pf-burnout-member-animated:hover
          .pf-burnout-member-avatar-animated {
          transform: scale(1.05);
        }

        .pf-burnout-status-pulse {
          animation: burnoutStatusPulse 2s ease-in-out infinite;
        }

        .pf-burnout-alert-dot-animated,
        .pf-burnout-live-dot-animated {
          animation: burnoutPulse 1.8s ease-in-out infinite;
        }

        .pf-burnout-icon-hover {
          transition:
            transform 0.2s ease,
            color 0.2s ease;
        }

        .pf-burnout-icon-hover:hover {
          transform: translateY(-2px) scale(1.06);
        }

        .pf-burnout-avatar-hover {
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .pf-burnout-avatar-hover:hover {
          transform: translateY(-2px) scale(1.04);
        }

        .pf-burnout-heading-button-hover {
          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease;
        }

        .pf-burnout-heading-button-hover:hover {
          transform: translateY(-2px);
        }

        .pf-burnout-action-hover {
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            filter 0.2s ease;
        }

        .pf-burnout-action-hover:hover {
          transform: translateY(-2px);
          filter: brightness(1.08);
        }

        .pf-burnout-analytics-animated {
          animation: burnoutAnalyticsRise 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.7s both;
        }

        .pf-burnout-analytics-card-hover {
          transition:
            transform 0.28s ease,
            box-shadow 0.28s ease;
        }

        .pf-burnout-analytics-card-hover:hover {
          transform: translateY(-4px);
        }

        .pf-burnout-bar-row-animated {
          opacity: 0;
          animation: burnoutCardRise 0.55s ease-out both;
        }

        .pf-burnout-chart-bar-animated {
          transform-origin: left center;
          animation: burnoutBarGrow 1s cubic-bezier(0.22, 1, 0.36, 1) 0.8s both;
        }

        .pf-burnout-warning-animated {
          animation:
            burnoutCardRise 0.6s ease-out 1s both,
            burnoutWarningPulse 3s ease-in-out 1.8s infinite;
        }

        .pf-burnout-factor-hover {
          transition:
            transform 0.22s ease,
            padding-left 0.22s ease;
        }

        .pf-burnout-factor-hover:hover {
          transform: translateX(4px);
        }

        .pf-burnout-ai-animated {
          animation:
            burnoutAnalyticsRise 0.6s ease-out 1.15s both,
            burnoutAiGlow 3s ease-in-out 2s infinite;
        }

        .pf-burnout-live-badge {
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .pf-burnout-live-badge:hover {
          transform: translateY(-2px);
        }

        @media (prefers-reduced-motion: reduce) {
          .pf-burnout-page-animated,
          .pf-burnout-animated-sidebar,
          .pf-burnout-animated-header,
          .pf-burnout-heading-animated,
          .pf-burnout-kpi-animated,
          .pf-burnout-filter-animated,
          .pf-burnout-watchlist-animated,
          .pf-burnout-member-animated,
          .pf-burnout-analytics-animated,
          .pf-burnout-bar-row-animated,
          .pf-burnout-warning-animated,
          .pf-burnout-ai-animated {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }

          .pf-burnout-progress-animated,
          .pf-burnout-chart-bar-animated {
            animation: none !important;
            transform: none !important;
          }

          .pf-burnout-brand-mark-animated,
          .pf-burnout-alert-dot-animated,
          .pf-burnout-live-dot-animated,
          .pf-burnout-status-pulse {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export default BurnoutDetection;