import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppNavbar } from "../components/AppNavbar";
import { Settings, Bell } from "lucide-react";
import {
  getBurnoutAnalytics,
  getBurnoutMembers,
  getDepartments,
  startLoadMonitoring,
  stopLoadMonitoring,
  type BurnoutAnalytics,
  type LoadMonitoringResponse,
} from "../services/api";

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
  id?: string;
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
  monitored?: boolean;
  monitoringStatus?: LoadMonitoringResponse["status"];
}

const fallbackMembers: Member[] = [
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
              navigate("/manager/team-workload")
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
          </button>
        </nav>
      </div>

      <div className="pf-burnout-sidebar-bottom">
        <button
          type="button"
          className="pf-burnout-new-project"
          onClick={() => navigate("/manager/new-project")}
        >
          <Icon name="plus" />
          New Project
        </button>
      </div>
    </aside>
  );
}

function KPISection({
  department,
  riskStatus,
}: {
  department?: string;
  riskStatus?: string;
}) {
  const [analytics, setAnalytics] = useState<BurnoutAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getBurnoutAnalytics({ department, riskStatus })
      .then(({ analytics: result }) => {
        if (active) {
          setAnalytics(result);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load burnout KPIs."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [department, riskStatus]);

  if (error) {
    return (
      <p className="pf-burnout-error" role="alert">
        {error}
      </p>
    );
  }

  if (!analytics) {
    return (
      <section className="pf-burnout-kpi-grid pf-burnout-animated-kpis">
        <p>Loading burnout KPIs...</p>
      </section>
    );
  }

  const overtimeProgress = Math.min(
    100,
    (analytics.averageWeeklyOvertime / 20) * 100
  );
  const highBurnoutProgress =
    analytics.monitoredMembers === 0
      ? 0
      : (analytics.highBurnoutMembers / analytics.monitoredMembers) * 100;
  const wellBeingProgress = analytics.teamWellBeingScore;
  const highLoadProgress =
    analytics.monitoredMembers === 0
      ? 0
      : (analytics.sustainedHighLoadMembers / analytics.monitoredMembers) * 100;

  return (
    <section className="pf-burnout-kpi-grid pf-burnout-animated-kpis">
      <div className="pf-burnout-kpi kpi-red pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            High Burnout Risk
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-red">
            {analytics.highBurnoutMembers > 0
              ? "Immediate Attention"
              : "No Immediate Risk"}
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <span className="pf-burnout-kpi-value">
            {analytics.highBurnoutMembers} Members
          </span>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-red">
            {analytics.highBurnoutMembers > 0
              ? "Immediate review recommended"
              : "No members over capacity"}
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div
            className="pf-burnout-kpi-progress-fill pf-burnout-fill-red pf-burnout-progress-animated"
            style={{ width: `${highBurnoutProgress}%` }}
          />
        </div>
      </div>

      <div className="pf-burnout-kpi kpi-amber pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            Avg Weekly Overtime
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-amber">
            {analytics.averageWeeklyOvertime > 0
              ? "Elevated Level"
              : "Within Capacity"}
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <span className="pf-burnout-kpi-value">
            {analytics.averageWeeklyOvertime.toFixed(1)} hrs
          </span>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-amber">
            {analytics.averageWeeklyOvertime > 0
              ? "Above 0 hr baseline"
              : "At 0 hr baseline"}
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div
            className="pf-burnout-kpi-progress-fill pf-burnout-fill-amber pf-burnout-progress-animated"
            style={{ width: `${overtimeProgress}%` }}
          />
        </div>
      </div>

      <div className="pf-burnout-kpi kpi-green pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            Team Well-being Score
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-amber">
            {analytics.teamWellBeingScore >= 80
              ? "Healthy"
              : analytics.teamWellBeingScore >= 60
                ? "Moderate Fatigue"
                : "High Fatigue"}
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <div>
            <span className="pf-burnout-kpi-value">
              {analytics.teamWellBeingScore}
            </span>

            <span className="pf-burnout-kpi-value-unit">
              {" "}
              / 100
            </span>
          </div>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-red">
            {analytics.teamWellBeingScore >= 80
              ? `${analytics.overdueCompletedTasks} late completions`
              : analytics.teamWellBeingScore >= 60
                ? `${analytics.overdueCompletedTasks} late, ${analytics.overloadedTaskMembers} overloaded`
                : `${analytics.overdueCompletedTasks} late completions penalized`}
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div
            className="pf-burnout-kpi-progress-fill pf-burnout-fill-green pf-burnout-progress-animated"
            style={{ width: `${wellBeingProgress}%` }}
          />
        </div>
      </div>

      <div className="pf-burnout-kpi kpi-blue pf-burnout-kpi-animated">
        <div className="pf-burnout-kpi-top">
          <span className="pf-burnout-kpi-label">
            Sustained High Load
          </span>

          <span className="pf-burnout-kpi-badge pf-burnout-kpi-badge-blue">
            &gt;=90% Capacity, 3+ Sprints
          </span>
        </div>

        <div className="pf-burnout-kpi-value-row">
          <span className="pf-burnout-kpi-value">
            {analytics.sustainedHighLoadMembers} Engineers
          </span>

          <span className="pf-burnout-kpi-change pf-burnout-kpi-change-muted">
            {analytics.sustainedHighLoadMembers > 0
              ? `${analytics.overloadedTaskMembers} with >5 active tasks`
              : analytics.overloadedTaskMembers > 0
                ? `${analytics.overloadedTaskMembers} with >5 active tasks`
                : "No sustained overload"}
          </span>
        </div>

        <div className="pf-burnout-kpi-progress">
          <div
            className="pf-burnout-kpi-progress-fill pf-burnout-fill-blue pf-burnout-progress-animated"
            style={{ width: `${highLoadProgress}%` }}
          />
        </div>
      </div>
    </section>
  );
}

function Filters({
  department,
  riskStatus,
  onDepartmentChange,
  onRiskStatusChange,
}: {
  department?: string;
  riskStatus?: string;
  onDepartmentChange: (value?: string) => void;
  onRiskStatusChange: (value?: string) => void;
}) {
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [statusCounts, setStatusCounts] = useState<
    BurnoutAnalytics["riskStatusCounts"]
  >({ high: 0, elevated: 0, healthy: 0 });
  const [filterError, setFilterError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      getDepartments<{ departments: { id: string; name: string }[] }>(),
      getBurnoutAnalytics({ department }),
    ])
      .then(([departmentResponse, analyticsResponse]) => {
        setDepartments(departmentResponse.departments);
        setStatusCounts(analyticsResponse.analytics.riskStatusCounts);
        setFilterError(null);
      })
      .catch((requestError: unknown) => {
        setFilterError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load burnout filters."
        );
      });
  }, [department]);

  return (
    <section className="pf-allocation-filter-bar pf-burnout-filter-animated">
      {filterError && (
        <p className="pf-burnout-error" role="alert">
          {filterError}
        </p>
      )}
      <div className="pf-allocation-squad-filters">
        <button
          type="button"
          className={`pf-allocation-filter-button${!department ? " active" : ""}`}
          onClick={() => onDepartmentChange(undefined)}
          aria-pressed={!department}
        >
          All Departments ({Object.values(statusCounts).reduce((sum, count) => sum + count, 0)})
        </button>

        {departments.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`pf-allocation-filter-button${department === item.name ? " active" : ""}`}
            onClick={() => onDepartmentChange(item.name)}
            aria-pressed={department === item.name}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="pf-allocation-status-filters">
        <span className="pf-allocation-status-label">
          Status:
        </span>

        <button
          type="button"
          className={`pf-allocation-status-button${!riskStatus ? " active status-optimal" : ""}`}
          onClick={() => onRiskStatusChange(undefined)}
          aria-pressed={!riskStatus}
        >
          All
        </button>

        <button
          type="button"
          className={`pf-allocation-status-button${riskStatus === "high" ? " active status-overloaded" : ""}`}
          onClick={() =>
            onRiskStatusChange(riskStatus === "high" ? undefined : "high")
          }
          aria-pressed={riskStatus === "high"}
        >
          High Risk ({statusCounts.high})
        </button>

        <button
          type="button"
          className={`pf-allocation-status-button${riskStatus === "elevated" ? " active status-optimal" : ""}`}
          onClick={() =>
            onRiskStatusChange(riskStatus === "elevated" ? undefined : "elevated")
          }
          aria-pressed={riskStatus === "elevated"}
        >
          Elevated ({statusCounts.elevated})
        </button>

        <button
          type="button"
          className={`pf-allocation-status-button${riskStatus === "healthy" ? " active status-available" : ""}`}
          onClick={() =>
            onRiskStatusChange(riskStatus === "healthy" ? undefined : "healthy")
          }
          aria-pressed={riskStatus === "healthy"}
        >
          Healthy ({statusCounts.healthy})
        </button>
      </div>
    </section>
  );
}

function MemberCard({
  member,
  index,
  isMonitoring,
  onMonitorLoad,
}: {
  member: Member;
  index: number;
  isMonitoring: boolean;
  onMonitorLoad: (member: Member) => void;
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
                onClick={() => {
                  if (member.action1 === "Monitor Load") {
                    onMonitorLoad(member);
                  }
                }}
                aria-pressed={member.action1 === "Monitor Load" ? isMonitoring : undefined}
              >
                {member.action1Icon && (
                  <Icon name={member.action1Icon} />
                )}

                {isMonitoring && member.action1 === "Monitor Load"
                  ? "Monitoring Load"
                  : member.action1}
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
  const [department, setDepartment] = useState<string>();
  const [riskStatus, setRiskStatus] = useState<string>();
  const [members, setMembers] = useState<Member[]>(fallbackMembers);
  const [monitoredMembers, setMonitoredMembers] = useState(fallbackMembers.length);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [monitoringMember, setMonitoringMember] = useState<Member | null>(null);
  const [monitoringBusy, setMonitoringBusy] = useState(false);

  useEffect(() => {
    let active = true;

    getBurnoutMembers({ department, riskStatus })
      .then(({ members: result, monitoredMembers: count }) => {
        if (active) {
          setMembers(result);
          setMonitoredMembers(count);
          setMonitoringMember(
            result.find((member) => member.monitored) ?? null,
          );
          setMembersError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setMembersError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load monitored members.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [department, riskStatus]);

  return (
    <div className="pf-burnout-page pf-burnout-page-animated">
      <Sidebar />

      <div className="pf-burnout-wrapper">
        <AppNavbar active="team" />

        <main className="pf-burnout-main">
          <section className="pf-burnout-page-heading pf-burnout-heading-animated">
            <div className="pf-burnout-heading-content">
              <div className="pf-burnout-heading-title-row">
                <h1 className="pf-burnout-title">
                  Burnout Detection &amp; Team Well-being
                </h1>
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

          <KPISection department={department} riskStatus={riskStatus} />

          <Filters
            department={department}
            riskStatus={riskStatus}
            onDepartmentChange={setDepartment}
            onRiskStatusChange={setRiskStatus}
          />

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
                Showing {members.length} of {monitoredMembers} Monitored Engineers
              </span>
            </div>

            {membersError && (
              <p className="pf-burnout-error" role="alert">
                {membersError}
              </p>
            )}

            {monitoringMember && (
              <div className="pf-burnout-monitoring-status" role="status">
                Monitoring load for <strong>{monitoringMember.name}</strong>.
                {" "}
                Current capacity:{" "}
                <strong>
                  {monitoringMember.metrics[0]?.value ?? "Unavailable"}
                </strong>
                <button
                  type="button"
                  className="pf-burnout-member-action action-dark pf-burnout-monitoring-stop"
                  disabled={monitoringBusy}
                  onClick={async () => {
                    if (!monitoringMember.id) return;
                    setMonitoringBusy(true);
                    try {
                      await stopLoadMonitoring(monitoringMember.id);
                      setMonitoringMember(null);
                      setMembers((current) =>
                        current.map((member) =>
                          member.id === monitoringMember.id
                            ? { ...member, monitored: false }
                            : member,
                        ),
                      );
                    } finally {
                      setMonitoringBusy(false);
                    }
                  }}
                >
                  Stop Monitoring
                </button>
              </div>
            )}

            <div className="pf-burnout-member-list">
              {members.map((member, index) => (
                <MemberCard
                  key={member.name}
                  member={member}
                  index={index}
                  isMonitoring={monitoringMember?.name === member.name}
                  onMonitorLoad={async (selectedMember) => {
                    if (!selectedMember.id || monitoringBusy) return;
                    setMonitoringBusy(true);
                    try {
                      const result = await startLoadMonitoring(selectedMember.id);
                      const monitored = {
                        ...selectedMember,
                        monitored: result.monitored,
                        monitoringStatus: result.status,
                      };
                      setMonitoringMember(monitored);
                      setMembers((current) =>
                        current.map((item) =>
                          item.id === selectedMember.id ? monitored : item,
                        ),
                      );
                    } finally {
                      setMonitoringBusy(false);
                    }
                  }}
                />
              ))}
            </div>
          </section>

          <Analytics />
        </main>
      </div>
    </div>
  );
}

export default BurnoutDetection;