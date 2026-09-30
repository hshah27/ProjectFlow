import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Settings,
  TrendingUp,
  UserRound,
  Users,
  Zap,
} from "lucide-react";

import { getUserName } from "./DashboardLayout";

/* =========================================================
   TYPES
========================================================= */

type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

type NavItem = {
  label: string;
  path: string;
  icon: React.ComponentType<IconProps>;
};

type TeamMember = {
  name: string;
  initials: string;
  subtitle: string;
  status: "HIGH RISK" | "MED RISK" | "HEALTHY";
};

type ProjectData = {
  name: string;
  values: number[];
  colorClass: string;
};

/* =========================================================
   SIDEBAR
========================================================= */

const navItems: NavItem[] = [
  {
    label: "Overview",
    path: "/manager-dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Project Timeline",
    path: "/manager-dashboard",
    icon: TrendingUp,
  },
  {
    label: "Team Workload",
    path: "/manager/task-allocation",
    icon: Users,
  },
  {
    label: "Burnout Detection",
    path: "/manager/burnout-detection",
    icon: Zap,
  },
];

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (item: NavItem) => {
    if (item.label === "Overview") {
      return location.pathname === "/manager-dashboard";
    }

    if (item.label === "Team Workload") {
      return location.pathname === "/manager/task-allocation";
    }

    if (item.label === "Burnout Detection") {
      return location.pathname === "/manager/burnout-detection";
    }

    return false;
  };

  return (
    <aside className="manager-sidebar manager-animated-sidebar">
      <div className="manager-sidebar-brand manager-animated-brand">
        <div className="manager-brand-icon manager-brand-icon-animated">
          <span>◇</span>
        </div>

        <div className="manager-brand-text">
          <div className="manager-brand-name">ProjectFlow</div>
          <div className="manager-brand-subtitle">MANAGER PORTAL</div>
        </div>
      </div>

      <nav className="manager-sidebar-nav">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const active = isActive(item);

          return (
            <Link
              key={item.label}
              to={item.path}
              className={`manager-nav-item manager-animated-nav-item ${
                active ? "manager-nav-item-active" : ""
              }`}
              style={{
                animationDelay: `${0.18 + index * 0.08}s`,
              }}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.4 : 1.9}
                className="manager-nav-icon"
              />

              <span>{item.label}</span>

              {item.label === "Burnout Detection" && (
                <span className="manager-burnout-dot manager-burnout-dot-animated" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="manager-sidebar-bottom">
        <button
          type="button"
          className="manager-new-project-button manager-animated-sidebar-button"
          onClick={() => navigate("/manager/new-project")}
        >
          <Plus size={20} />
          <span>New Project</span>
        </button>

        <button
          type="button"
          className="manager-logout-button manager-animated-sidebar-button"
          onClick={() => navigate("/manager/login")}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

/* =========================================================
   TOPBAR
========================================================= */

function Topbar() {
  const navigate = useNavigate();
  const userName = getUserName();

  return (
    <header className="manager-topbar manager-animated-topbar">
      <div className="manager-topbar-left">
        <div className="manager-topbar-logo manager-topbar-logo-animated">
          ProjectFlow
        </div>

        <nav className="manager-top-navigation">
          <button
            type="button"
            className="manager-top-link manager-top-link-active manager-animated-top-link"
            onClick={() => navigate("/manager-dashboard")}
          >
            Dashboard
          </button>

          <button
            type="button"
            className="manager-top-link manager-animated-top-link"
            onClick={() => navigate("/manager-dashboard")}
          >
            Projects
          </button>

          <button
            type="button"
            className="manager-top-link manager-animated-top-link"
            onClick={() => navigate("/manager/task-allocation")}
          >
            Team
          </button>

          <button
            type="button"
            className="manager-top-link manager-animated-top-link"
            onClick={() => navigate("/manager-dashboard")}
          >
            Reports
          </button>
        </nav>
      </div>

      <div className="manager-topbar-right">
        <button
          type="button"
          className="manager-header-icon-button manager-animated-icon-button"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="manager-notification-dot manager-notification-pulse" />
        </button>

        <button
          type="button"
          className="manager-header-icon-button manager-animated-icon-button"
          aria-label="Settings"
        >
          <Settings size={18} />
        </button>

        <div className="manager-header-divider" />

        <button
          type="button"
          className="manager-profile-button manager-animated-profile"
          onClick={() => navigate("/profile")}
          aria-label="Open profile"
        >
          <span className="manager-profile-avatar">
            {userName.charAt(0).toUpperCase()}
          </span>
        </button>
      </div>
    </header>
  );
}

/* =========================================================
   KPI CARD
========================================================= */

type KPIProps = {
  title: string;
  value: string;
  change: string;
  status: string;
  variant: "green" | "red" | "blue";
  icon: React.ComponentType<IconProps>;
};

function KPICard({
  title,
  value,
  change,
  status,
  variant,
  icon: Icon,
}: KPIProps) {
  return (
    <div className={`manager-kpi-card manager-kpi-${variant} manager-animated-kpi`}>
      <div className="manager-kpi-top">
        <div>
          <div className="manager-kpi-title">{title}</div>

          <div className="manager-kpi-value manager-animated-value">
            {value}
          </div>
        </div>

        <div className="manager-kpi-icon manager-animated-kpi-icon">
          <Icon size={21} strokeWidth={2} />
        </div>
      </div>

      <div className="manager-kpi-bottom">
        <span className="manager-kpi-status">{status}</span>
        <span className="manager-kpi-change">{change}</span>
      </div>
    </div>
  );
}

/* =========================================================
   PROJECT PROGRESS
========================================================= */

const projectData: ProjectData[] = [
  {
    name: "Project Alpha",
    values: [28, 36, 32, 48, 67, 76],
    colorClass: "manager-line-green",
  },
  {
    name: "Project Beta",
    values: [23, 29, 39, 33, 46, 57],
    colorClass: "manager-line-cyan",
  },
  {
    name: "Project Gamma",
    values: [18, 24, 28, 31, 39, 45],
    colorClass: "manager-line-blue",
  },
];

function buildLinePoints(values: number[]) {
  const width = 760;
  const height = 190;
  const paddingX = 20;
  const paddingY = 15;

  const min = 10;
  const max = 90;

  return values
    .map((value, index) => {
      const x =
        paddingX +
        (index * (width - paddingX * 2)) / (values.length - 1);

      const y =
        height -
        paddingY -
        ((value - min) / (max - min)) * (height - paddingY * 2);

      return `${x},${y}`;
    })
    .join(" ");
}

function ProjectProgressCard() {
  const [period, setPeriod] = React.useState<"Week" | "Month">("Month");

  return (
    <section className="manager-panel manager-project-progress manager-animated-panel">
      <div className="manager-panel-header">
        <div className="manager-panel-heading">
          <div className="manager-panel-icon manager-animated-panel-icon">
            <TrendingUp size={20} />
          </div>

          <div>
            <h2>Project Progress</h2>
            <p>Current progress across active projects</p>
          </div>
        </div>

        <div className="manager-period-switch manager-animated-control">
          <button
            type="button"
            className={period === "Week" ? "active" : ""}
            onClick={() => setPeriod("Week")}
          >
            Week
          </button>

          <button
            type="button"
            className={period === "Month" ? "active" : ""}
            onClick={() => setPeriod("Month")}
          >
            Month
          </button>
        </div>
      </div>

      <div className="manager-chart-wrapper">
        <div className="manager-chart-grid">
          <span />
          <span />
          <span />
          <span />
        </div>

        <svg
          className="manager-progress-chart"
          viewBox="0 0 800 210"
          preserveAspectRatio="none"
          aria-label="Project progress chart"
        >
          {projectData.map((project, projectIndex) => (
            <React.Fragment key={project.name}>
              <polyline
                points={buildLinePoints(project.values)}
                className={`manager-chart-line manager-chart-line-animated ${project.colorClass}`}
                style={{
                  animationDelay: `${0.45 + projectIndex * 0.18}s`,
                }}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {project.values.map((value, index) => {
                const points = buildLinePoints(project.values)
                  .split(" ")
                  .map((point) => point.split(","));

                const [x, y] = points[index];

                return (
                  <circle
                    key={`${project.name}-${index}`}
                    cx={x}
                    cy={y}
                    r="4"
                    className={`manager-chart-dot manager-chart-dot-animated ${project.colorClass}`}
                    style={{
                      animationDelay: `${
                        0.85 + projectIndex * 0.18 + index * 0.07
                      }s`,
                    }}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </svg>

        <div className="manager-chart-labels manager-chart-labels-animated">
          <span>Week 1</span>
          <span>Week 2</span>
          <span>Week 3</span>
          <span>Week 4</span>
          <span>Week 5</span>
          <span>Week 6</span>
        </div>
      </div>

      <div className="manager-chart-legend manager-chart-legend-animated">
        <span>
          <i className="legend-dot legend-green" />
          Project Alpha
        </span>

        <span>
          <i className="legend-dot legend-cyan" />
          Project Beta
        </span>

        <span>
          <i className="legend-dot legend-blue" />
          Project Gamma
        </span>
      </div>
    </section>
  );
}

/* =========================================================
   TEAM HEALTH
========================================================= */

const teamMembers: TeamMember[] = [
  {
    name: "Alex R.",
    initials: "A",
    subtitle: "12h+ overtime this week",
    status: "HIGH RISK",
  },
  {
    name: "Jamie L.",
    initials: "J",
    subtitle: "Back-to-back deadlines",
    status: "MED RISK",
  },
  {
    name: "Sam T.",
    initials: "S",
    subtitle: "Balanced workload",
    status: "HEALTHY",
  },
];

function TeamHealthCard() {
  const navigate = useNavigate();

  return (
    <section className="manager-panel manager-team-health manager-animated-panel">
      <div className="manager-panel-header">
        <div className="manager-panel-heading">
          <div className="manager-panel-icon manager-panel-icon-large manager-animated-panel-icon">
            <Zap size={25} />
          </div>

          <div>
            <h2>Team Health &amp; Burnout</h2>
          </div>
        </div>

        <span className="manager-live-badge manager-live-badge-animated">
          Live
        </span>
      </div>

      <div className="manager-team-list">
        {teamMembers.map((member, index) => (
          <div
            className="manager-team-member manager-animated-list-item"
            key={member.name}
            style={{
              animationDelay: `${0.45 + index * 0.1}s`,
            }}
          >
            <div className="manager-member-left">
              <div className="manager-member-avatar">
                {member.initials}
              </div>

              <div>
                <div className="manager-member-name">{member.name}</div>

                <div className="manager-member-subtitle">
                  {member.subtitle}
                </div>
              </div>
            </div>

            <span
              className={`manager-risk-badge ${
                member.status === "HIGH RISK"
                  ? "risk-high manager-risk-pulse"
                  : member.status === "MED RISK"
                  ? "risk-medium"
                  : "risk-healthy"
              }`}
            >
              {member.status}
            </span>
          </div>
        ))}
      </div>

      <div className="manager-health-summary manager-animated-summary">
        <div className="manager-health-summary-icon">
          <Activity size={30} />
        </div>

        <div>
          <div className="manager-health-summary-title">
            Team wellbeing requires attention
          </div>

          <div className="manager-health-summary-text">
            2 team members may need workload adjustments.
          </div>
        </div>
      </div>

      <button
        type="button"
        className="manager-health-link manager-animated-link"
        onClick={() => navigate("/manager/burnout-detection")}
      >
        View Burnout Detection
        <ArrowRight size={15} />
      </button>
    </section>
  );
}

/* =========================================================
   TASK ALLOCATION
========================================================= */

function TaskAllocationCard() {
  const navigate = useNavigate();

  return (
    <section className="manager-panel manager-task-panel manager-animated-panel">
      <div className="manager-panel-header">
        <div className="manager-panel-heading">
          <div className="manager-panel-icon manager-animated-panel-icon">
            <ClipboardList size={21} />
          </div>

          <div>
            <h2>Task Allocation</h2>
            <p>Manage workload across your team</p>
          </div>
        </div>

        <div className="manager-task-actions">
          <button
            type="button"
            className="manager-primary-small-button manager-animated-button"
            onClick={() => navigate("/manager/task-allocation/assign")}
          >
            <Plus size={18} />
            <span>Assign Task</span>
          </button>

          <button
            type="button"
            className="manager-secondary-small-button manager-animated-button"
            onClick={() => navigate("/manager/task-allocation")}
          >
            Rebalance
          </button>
        </div>
      </div>

      <div className="manager-task-stats">
        <div
          className="manager-task-stat manager-animated-stat"
          style={{ animationDelay: "0.45s" }}
        >
          <div className="manager-task-stat-icon blue">
            <ClipboardList size={19} />
          </div>

          <div>
            <strong>24</strong>
            <span>Total Tasks</span>
          </div>
        </div>

        <div
          className="manager-task-stat manager-animated-stat"
          style={{ animationDelay: "0.53s" }}
        >
          <div className="manager-task-stat-icon green">
            <CheckCircle2 size={19} />
          </div>

          <div>
            <strong>18</strong>
            <span>Assigned</span>
          </div>
        </div>

        <div
          className="manager-task-stat manager-animated-stat"
          style={{ animationDelay: "0.61s" }}
        >
          <div className="manager-task-stat-icon orange">
            <Clock3 size={19} />
          </div>

          <div>
            <strong>5</strong>
            <span>Unassigned</span>
          </div>
        </div>

        <div
          className="manager-task-stat manager-animated-stat"
          style={{ animationDelay: "0.69s" }}
        >
          <div className="manager-task-stat-icon red">
            <AlertTriangle size={19} />
          </div>

          <div>
            <strong>4</strong>
            <span>Overdue</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   UPCOMING DEADLINES
========================================================= */

function UpcomingDeadlinesCard() {
  const deadlines = [
    {
      title: "Alpha release",
      project: "Project Alpha",
      date: "Sep 22",
      status: "3 days",
    },
    {
      title: "Backend integration",
      project: "Project Beta",
      date: "Sep 25",
      status: "6 days",
    },
    {
      title: "UI review",
      project: "Project Gamma",
      date: "Sep 28",
      status: "9 days",
    },
  ];

  return (
    <section className="manager-panel manager-deadlines-panel manager-animated-panel">
      <div className="manager-panel-header">
        <div className="manager-panel-heading">
          <div className="manager-panel-icon manager-animated-panel-icon">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2>Upcoming Deadlines</h2>
            <p>Important project milestones</p>
          </div>
        </div>

        <button
          type="button"
          className="manager-view-all-button manager-animated-link"
          onClick={() => undefined}
        >
          View all
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="manager-deadline-list">
        {deadlines.map((deadline, index) => (
          <div
            className="manager-deadline-item manager-animated-list-item"
            key={deadline.title}
            style={{
              animationDelay: `${0.45 + index * 0.1}s`,
            }}
          >
            <div className="manager-deadline-date">
              <span>{deadline.date.split(" ")[0]}</span>
              <small>SEP</small>
            </div>

            <div className="manager-deadline-content">
              <strong>{deadline.title}</strong>
              <span>{deadline.project}</span>
            </div>

            <span className="manager-deadline-status">
              {deadline.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   MANAGER ATTENTION
========================================================= */

function ManagerAttentionCard() {
  const navigate = useNavigate();

  return (
    <section className="manager-panel manager-attention-panel manager-animated-panel">
      <div className="manager-panel-header">
        <div className="manager-panel-heading">
          <div className="manager-panel-icon manager-warning-icon manager-animated-panel-icon">
            <AlertTriangle size={20} />
          </div>

          <div>
            <h2>Manager Attention</h2>
            <p>Items that may require your action</p>
          </div>
        </div>
      </div>

      <div className="manager-attention-list">
        <button
          type="button"
          className="manager-attention-item manager-animated-attention-item"
          style={{ animationDelay: "0.45s" }}
          onClick={() => navigate("/manager/task-allocation")}
        >
          <div className="manager-attention-item-icon">
            <Users size={18} />
          </div>

          <div className="manager-attention-item-content">
            <strong>3 members are overloaded</strong>
            <span>Review team workload distribution</span>
          </div>

          <ChevronRight size={17} />
        </button>

        <button
          type="button"
          className="manager-attention-item manager-animated-attention-item"
          style={{ animationDelay: "0.55s" }}
          onClick={() => navigate("/manager/burnout-detection")}
        >
          <div className="manager-attention-item-icon manager-danger-icon">
            <Zap size={18} />
          </div>

          <div className="manager-attention-item-content">
            <strong>2 burnout alerts detected</strong>
            <span>Review team wellbeing signals</span>
          </div>

          <ChevronRight size={17} />
        </button>

        <button
          type="button"
          className="manager-attention-item manager-animated-attention-item"
          style={{ animationDelay: "0.65s" }}
          onClick={() => navigate("/manager/task-allocation")}
        >
          <div className="manager-attention-item-icon manager-blue-icon">
            <ClipboardList size={18} />
          </div>

          <div className="manager-attention-item-content">
            <strong>5 tasks need assignment</strong>
            <span>Allocate pending tasks to employees</span>
          </div>

          <ChevronRight size={17} />
        </button>
      </div>
    </section>
  );
}

/* =========================================================
   MANAGER DASHBOARD
========================================================= */

export function ManagerDashboard() {
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = () => {
    setRefreshing(true);

    window.setTimeout(() => {
      setRefreshing(false);
    }, 700);
  };

  return (
    <div className="manager-dashboard-page manager-dashboard-animated">
      <Sidebar />

      <div className="manager-main manager-animated-main">
        <Topbar />

        <main className="manager-content manager-animated-content">
          {/* PAGE HEADER */}
          <div className="manager-page-header manager-animated-page-header">
            <div className="manager-page-title-area">
              <div className="manager-title-row">
                <h1>Manager Dashboard</h1>

                <span className="manager-live-overview manager-live-overview-animated">
                  <span />
                  Live Overview
                </span>
              </div>

              <p>
                Monitor active projects, team capacity, task allocation, and
                workload health across your organization.
              </p>
            </div>

            <div className="manager-header-actions manager-animated-header-actions">
              <button
                type="button"
                className="manager-date-button manager-animated-header-button"
                title="Current reporting period"
              >
                <CalendarDays size={21} />

                <span>
                  <strong>Oct 1 -</strong>
                  <strong>Oct 31,</strong>
                  <strong>2023</strong>
                </span>
              </button>

              <button
                type="button"
                className="manager-export-button manager-animated-header-button"
                onClick={() => undefined}
              >
                <Download size={20} />

                <span>
                  Export
                  <br />
                  Report
                </span>
              </button>

              <button
                type="button"
                className="manager-refresh-button manager-animated-header-button"
                onClick={handleRefresh}
                aria-label="Refresh dashboard"
              >
                <RefreshCw
                  size={18}
                  className={refreshing ? "manager-spin" : ""}
                />
              </button>
            </div>
          </div>

          {/* KPI GRID */}
          <section className="manager-kpi-grid">
            <KPICard
              title="Active Projects"
              value="12"
              status="On Track"
              change="+2 this month"
              variant="green"
              icon={BarChart3}
            />

            <KPICard
              title="Projects On Track"
              value="85%"
              status="Healthy"
              change="+6% vs last month"
              variant="green"
              icon={CheckCircle2}
            />

            <KPICard
              title="Overdue Tasks"
              value="4"
              status="Needs Attention"
              change="+1 this week"
              variant="red"
              icon={AlertTriangle}
            />

            <KPICard
              title="Team Capacity"
              value="92%"
              status="High Load"
              change="+4% utilization"
              variant="blue"
              icon={Users}
            />
          </section>

          {/* FIRST CONTENT ROW */}
          <section className="manager-content-grid manager-grid-primary">
            <ProjectProgressCard />
            <TeamHealthCard />
          </section>

          {/* SECOND CONTENT ROW */}
          <section className="manager-content-grid manager-grid-secondary">
            <TaskAllocationCard />
            <UpcomingDeadlinesCard />
          </section>

          {/* THIRD CONTENT ROW */}
          <section className="manager-content-grid manager-grid-single">
            <ManagerAttentionCard />
          </section>
        </main>
      </div>

      {/* =====================================================
          PAGE-SCOPED STYLES
      ===================================================== */}
    </div>
  );
}

export default ManagerDashboard;