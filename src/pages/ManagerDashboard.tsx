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
          onClick={() => navigate("/manager-dashboard")}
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
          <span className="manager-profile-avatar">S</span>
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

      <style>{`
        * {
          box-sizing: border-box;
        }

        /* ===================================================
           ANIMATION KEYFRAMES
        =================================================== */

        @keyframes manager-page-in {
          from {
            opacity: 0;
          }

          to {
            opacity: 1;
          }
        }

        @keyframes manager-sidebar-in {
          from {
            opacity: 0;
            transform: translateX(-22px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes manager-brand-in {
          from {
            opacity: 0;
            transform: translateX(-12px) scale(0.96);
          }

          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes manager-topbar-in {
          from {
            opacity: 0;
            transform: translateY(-12px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes manager-content-in {
          from {
            opacity: 0;
            transform: translateY(12px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes manager-rise-in {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.985);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes manager-pop-in {
          0% {
            opacity: 0;
            transform: scale(0.88);
          }

          70% {
            opacity: 1;
            transform: scale(1.05);
          }

          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes manager-slide-right {
          from {
            opacity: 0;
            transform: translateX(15px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes manager-icon-float {
          0%,
          100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-2px);
          }
        }

        @keyframes manager-live-pulse {
          0%,
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(0, 208, 132, 0);
          }

          50% {
            transform: scale(1.05);
            box-shadow: 0 0 0 5px rgba(0, 208, 132, 0.08);
          }
        }

        @keyframes manager-red-pulse {
          0%,
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }

          50% {
            transform: scale(1.18);
            box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.08);
          }
        }

        @keyframes manager-dot-pulse {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
          }

          50% {
            opacity: 0.6;
            transform: scale(1.35);
          }
        }

        @keyframes manager-chart-draw {
          from {
            stroke-dashoffset: 1000;
          }

          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes manager-chart-dot-pop {
          0% {
            opacity: 0;
            transform: scale(0);
          }

          65% {
            opacity: 1;
            transform: scale(1.2);
          }

          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes manager-value-pop {
          0% {
            opacity: 0;
            transform: translateY(6px) scale(0.94);
          }

          70% {
            opacity: 1;
            transform: translateY(-1px) scale(1.02);
          }

          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes manager-border-glow {
          0%,
          100% {
            box-shadow: 0 0 0 rgba(0, 208, 132, 0);
          }

          50% {
            box-shadow: 0 0 22px rgba(0, 208, 132, 0.08);
          }
        }

        /* ===================================================
           DASHBOARD BASE
        =================================================== */

        .manager-dashboard-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          background: #050d1a;
          color: #f8fafc;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
          overflow-x: hidden;
        }

        .manager-dashboard-animated {
          animation: manager-page-in 0.45s ease-out both;
        }

        /* ===================================================
           SIDEBAR
        =================================================== */

        .manager-sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          width: 247px;
          height: 100vh;
          display: flex;
          flex-direction: column;
          background: #040c18;
          border-right: 1px solid #162338;
          z-index: 50;
        }

        .manager-animated-sidebar {
          animation: manager-sidebar-in 0.6s cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .manager-sidebar-brand {
          height: 62px;
          padding: 0 19px;
          display: flex;
          align-items: center;
          gap: 11px;
          border-bottom: 1px solid #162338;
        }

        .manager-animated-brand {
          animation: manager-brand-in 0.55s ease-out 0.12s both;
        }

        .manager-brand-icon {
          width: 28px;
          height: 28px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #00d084;
          color: #001b12;
          box-shadow: 0 0 16px rgba(0, 208, 132, 0.16);
          font-size: 20px;
          font-weight: 800;
        }

        .manager-brand-icon-animated {
          transition:
            transform 0.25s ease,
            box-shadow 0.25s ease;
        }

        .manager-brand-icon-animated:hover {
          transform: rotate(8deg) scale(1.08);
          box-shadow: 0 0 25px rgba(0, 208, 132, 0.3);
        }

        .manager-brand-text {
          line-height: 1;
        }

        .manager-brand-name {
          color: #f8fafc;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.2px;
        }

        .manager-brand-subtitle {
          margin-top: 5px;
          color: #8090a7;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 0.8px;
        }

        .manager-sidebar-nav {
          padding: 23px 11px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .manager-nav-item {
          position: relative;
          min-height: 42px;
          width: 100%;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 13px;
          border-radius: 8px;
          color: #91a0b5;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .manager-animated-nav-item {
          opacity: 0;
          animation: manager-slide-right 0.45s ease-out forwards;
        }

        .manager-nav-item:hover {
          color: #e7eef8;
          background: #0d1a2d;
          transform: translateX(4px);
        }

        .manager-nav-item-active {
          background: #00d084;
          color: #001b12;
          box-shadow: 0 6px 20px rgba(0, 208, 132, 0.13);
        }

        .manager-nav-item-active:hover {
          background: #00d084;
          color: #001b12;
          transform: translateX(3px);
          box-shadow: 0 8px 24px rgba(0, 208, 132, 0.2);
        }

        .manager-nav-icon {
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }

        .manager-nav-item:hover .manager-nav-icon {
          transform: scale(1.08);
        }

        .manager-burnout-dot {
          width: 8px;
          height: 8px;
          margin-left: auto;
          border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.12);
        }

        .manager-burnout-dot-animated {
          animation: manager-red-pulse 2s ease-in-out infinite;
        }

        .manager-sidebar-bottom {
          margin-top: auto;
          padding: 16px 15px 23px;
          border-top: 1px solid #162338;
        }

        .manager-new-project-button {
          width: 100%;
          height: 42px;
          border: 0;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          background: #2563eb;
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 22px rgba(37, 99, 235, 0.2);
          transition:
            transform 0.2s ease,
            background 0.2s ease,
            box-shadow 0.2s ease;
        }

        .manager-animated-sidebar-button {
          animation: manager-rise-in 0.5s ease-out 0.55s both;
        }

        .manager-new-project-button:hover {
          background: #2f6df2;
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(37, 99, 235, 0.28);
        }

        .manager-new-project-button:active {
          transform: translateY(0) scale(0.98);
        }

        .manager-logout-button {
          width: 100%;
          margin-top: 13px;
          padding: 8px 13px;
          border: 0;
          background: transparent;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #8e9db3;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .manager-logout-button:hover {
          color: #f8fafc;
          transform: translateX(3px);
        }

        /* ===================================================
           TOPBAR
        =================================================== */

        .manager-main {
          min-width: 0;
          width: calc(100% - 247px);
          margin-left: 247px;
        }

        .manager-animated-main {
          animation: manager-content-in 0.5s ease-out 0.1s both;
        }

        .manager-topbar {
          position: sticky;
          top: 0;
          z-index: 40;
          height: 62px;
          padding: 0 29px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #071326;
          border-bottom: 1px solid #162338;
        }

        .manager-animated-topbar {
          animation: manager-topbar-in 0.5s ease-out both;
        }

        .manager-topbar-left {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 42px;
        }

        .manager-topbar-logo {
          color: #f8fafc;
          font-size: 16px;
          font-weight: 700;
        }

        .manager-topbar-logo-animated {
          transition:
            transform 0.25s ease,
            color 0.25s ease;
        }

        .manager-topbar-logo-animated:hover {
          color: #00d084;
          transform: translateX(2px);
        }

        .manager-top-navigation {
          display: flex;
          align-items: center;
          gap: 29px;
        }

        .manager-top-link {
          padding: 5px 0;
          border: 0;
          background: transparent;
          color: #9cb1ce;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .manager-animated-top-link {
          animation: manager-content-in 0.45s ease-out 0.25s both;
        }

        .manager-top-link:hover,
        .manager-top-link-active {
          color: #d8e8ff;
        }

        .manager-top-link:hover {
          transform: translateY(-1px);
        }

        .manager-topbar-right {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .manager-header-icon-button {
          position: relative;
          width: 30px;
          height: 30px;
          padding: 0;
          border: 0;
          background: transparent;
          color: #9aacbf;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition:
            color 0.2s ease,
            transform 0.2s ease,
            background 0.2s ease;
          border-radius: 7px;
        }

        .manager-animated-icon-button {
          animation: manager-pop-in 0.45s ease-out 0.35s both;
        }

        .manager-header-icon-button:hover {
          color: #f8fafc;
          background: #0d1d32;
          transform: translateY(-1px);
        }

        .manager-header-icon-button:active {
          transform: scale(0.94);
        }

        .manager-notification-dot {
          position: absolute;
          top: 5px;
          right: 4px;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ef4444;
        }

        .manager-notification-pulse {
          animation: manager-dot-pulse 1.8s ease-in-out infinite;
        }

        .manager-header-divider {
          width: 1px;
          height: 25px;
          margin: 0 3px;
          background: #26364d;
        }

        .manager-profile-button {
          width: 31px;
          height: 31px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: transparent;
          cursor: pointer;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .manager-animated-profile {
          animation: manager-pop-in 0.45s ease-out 0.45s both;
        }

        .manager-profile-button:hover {
          transform: scale(1.08);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.08);
        }

        .manager-profile-avatar {
          width: 31px;
          height: 31px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #1b2a3e;
          border: 1px solid #34465d;
          color: #dce7f5;
          font-size: 12px;
          font-weight: 700;
        }

        /* ===================================================
           CONTENT
        =================================================== */

        .manager-content {
          width: 100%;
          max-width: 1540px;
          margin: 0 auto;
          padding: 25px 31px 45px;
        }

        .manager-animated-content {
          animation: manager-content-in 0.55s ease-out 0.18s both;
        }

        .manager-page-header {
          min-height: 68px;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 19px;
        }

        .manager-animated-page-header {
          animation: manager-rise-in 0.55s ease-out 0.3s both;
        }

        .manager-page-title-area {
          min-width: 0;
        }

        .manager-title-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .manager-title-row h1 {
          margin: 0;
          color: #f8fafc;
          font-size: 29px;
          line-height: 1.15;
          font-weight: 700;
          letter-spacing: -0.7px;
        }

        .manager-live-overview {
          height: 25px;
          padding: 0 10px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border-radius: 999px;
          border: 1px solid rgba(239, 68, 68, 0.4);
          background: rgba(239, 68, 68, 0.1);
          color: #f87171;
          font-size: 10px;
          font-weight: 700;
        }

        .manager-live-overview-animated {
          animation:
            manager-pop-in 0.55s ease-out 0.55s both,
            manager-border-glow 2.5s ease-in-out 1.1s infinite;
        }

        .manager-live-overview span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ef4444;
        }

        .manager-live-overview-animated span {
          animation: manager-dot-pulse 1.5s ease-in-out infinite;
        }

        .manager-page-title-area > p {
          margin: 7px 0 0;
          color: #8fa4bf;
          font-size: 13px;
          line-height: 1.5;
        }

        .manager-header-actions {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .manager-animated-header-actions {
          animation: manager-slide-right 0.55s ease-out 0.4s both;
        }

        .manager-date-button,
        .manager-export-button,
        .manager-refresh-button {
          border: 1px solid #263951;
          background: #0c192c;
          color: #a9bad0;
          cursor: pointer;
        }

        .manager-date-button,
        .manager-export-button,
        .manager-refresh-button {
          transition:
            border-color 0.2s ease,
            background 0.2s ease,
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .manager-animated-header-button {
          animation: manager-pop-in 0.45s ease-out 0.5s both;
        }

        .manager-date-button {
          min-height: 59px;
          padding: 8px 13px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .manager-date-button > svg {
          color: #9eafc5;
          transition: transform 0.25s ease;
        }

        .manager-date-button:hover > svg {
          transform: translateY(-2px);
        }

        .manager-date-button span {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1px;
          font-size: 10px;
          line-height: 1.15;
        }

        .manager-date-button strong {
          color: #b6c6d9;
          font-weight: 600;
        }

        .manager-export-button {
          min-height: 59px;
          padding: 8px 13px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #d3dfed;
        }

        .manager-export-button svg {
          transition: transform 0.25s ease;
        }

        .manager-export-button:hover svg {
          transform: translateY(-2px);
        }

        .manager-export-button span {
          font-size: 10px;
          line-height: 1.4;
          text-align: left;
          font-weight: 600;
        }

        .manager-date-button:hover,
        .manager-export-button:hover,
        .manager-refresh-button:hover {
          border-color: #3a4f6c;
          background: #102039;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16);
        }

        .manager-refresh-button {
          width: 42px;
          height: 42px;
          display: none;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
        }

        .manager-refresh-button:active {
          transform: scale(0.95);
        }

        .manager-spin {
          animation: manager-spin 0.7s linear infinite;
        }

        @keyframes manager-spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* ===================================================
           KPI GRID
        =================================================== */

        .manager-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 18px;
        }

        .manager-kpi-card {
          min-width: 0;
          min-height: 158px;
          padding: 19px 20px 16px;
          border-radius: 11px;
          border: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          position: relative;
          transition:
            transform 0.25s ease,
            box-shadow 0.25s ease,
            border-color 0.25s ease;
        }

        .manager-animated-kpi {
          opacity: 0;
          animation: manager-rise-in 0.6s cubic-bezier(0.22, 1, 0.36, 1)
            forwards;
        }

        .manager-kpi-card:nth-child(1) {
          animation-delay: 0.45s;
        }

        .manager-kpi-card:nth-child(2) {
          animation-delay: 0.55s;
        }

        .manager-kpi-card:nth-child(3) {
          animation-delay: 0.65s;
        }

        .manager-kpi-card:nth-child(4) {
          animation-delay: 0.75s;
        }

        .manager-kpi-card::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(
            120deg,
            rgba(255, 255, 255, 0.1),
            transparent 35%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .manager-kpi-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 35px rgba(0, 0, 0, 0.2);
          border-color: rgba(255, 255, 255, 0.13);
        }

        .manager-kpi-card:hover::after {
          opacity: 1;
        }

        .manager-kpi-green {
          background: linear-gradient(
            145deg,
            #00ce84 0%,
            #00c87f 72%,
            #00b975 100%
          );
        }

        .manager-kpi-red {
          background: linear-gradient(
            145deg,
            #f34649 0%,
            #ef4144 75%,
            #e83b40 100%
          );
        }

        .manager-kpi-blue {
          background: linear-gradient(
            145deg,
            #3e83ee 0%,
            #397de8 75%,
            #3577df 100%
          );
        }

        .manager-kpi-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }

        .manager-kpi-title {
          max-width: 145px;
          color: rgba(255, 255, 255, 0.7);
          font-size: 11px;
          line-height: 1.35;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-weight: 700;
        }

        .manager-kpi-value {
          margin-top: 15px;
          color: white;
          font-size: 31px;
          line-height: 1;
          font-weight: 700;
          letter-spacing: -0.7px;
        }

        .manager-animated-value {
          animation: manager-value-pop 0.55s ease-out 0.85s both;
        }

        .manager-kpi-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.72);
          opacity: 0.9;
        }

        .manager-animated-kpi-icon {
          animation:
            manager-pop-in 0.5s ease-out 0.75s both,
            manager-icon-float 3s ease-in-out 1.5s infinite;
        }

        .manager-kpi-bottom {
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .manager-kpi-status {
          color: rgba(255, 255, 255, 0.82);
          font-size: 10px;
          font-weight: 600;
        }

        .manager-kpi-change {
          color: rgba(255, 255, 255, 0.9);
          font-size: 10px;
          font-weight: 700;
          text-align: right;
        }

        /* ===================================================
           PANELS / GRID
        =================================================== */

        .manager-content-grid {
          display: grid;
          gap: 18px;
          align-items: stretch;
        }

        .manager-grid-primary {
          grid-template-columns: minmax(0, 1.85fr) minmax(300px, 0.9fr);
          margin-bottom: 18px;
        }

        .manager-grid-secondary {
          grid-template-columns: minmax(0, 1.85fr) minmax(300px, 0.9fr);
          margin-bottom: 18px;
        }

        .manager-grid-single {
          grid-template-columns: minmax(0, 1fr);
        }

        .manager-panel {
          min-width: 0;
          background: #0a1627;
          border: 1px solid #1b2b41;
          border-radius: 11px;
          overflow: hidden;
          transition:
            transform 0.25s ease,
            border-color 0.25s ease,
            box-shadow 0.25s ease;
        }

        .manager-animated-panel {
          opacity: 0;
          animation: manager-rise-in 0.6s cubic-bezier(0.22, 1, 0.36, 1)
            forwards;
        }

        .manager-grid-primary .manager-panel:nth-child(1) {
          animation-delay: 0.75s;
        }

        .manager-grid-primary .manager-panel:nth-child(2) {
          animation-delay: 0.85s;
        }

        .manager-grid-secondary .manager-panel:nth-child(1) {
          animation-delay: 0.95s;
        }

        .manager-grid-secondary .manager-panel:nth-child(2) {
          animation-delay: 1.05s;
        }

        .manager-grid-single .manager-panel {
          animation-delay: 1.15s;
        }

        .manager-animated-panel:hover {
          transform: translateY(-3px);
          border-color: #29405b;
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.15);
        }

        .manager-panel-header {
          min-height: 78px;
          padding: 17px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid #18283c;
        }

        .manager-panel-heading {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .manager-panel-icon {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #aabbd0;
        }

        .manager-animated-panel-icon {
          transition:
            transform 0.25s ease,
            color 0.25s ease;
        }

        .manager-panel:hover .manager-animated-panel-icon {
          color: #d8e8f8;
          transform: translateY(-2px);
        }

        .manager-panel-icon-large {
          width: 43px;
          height: 43px;
        }

        .manager-panel-heading h2 {
          margin: 0;
          color: #f3f7fc;
          font-size: 16px;
          line-height: 1.25;
          font-weight: 700;
        }

        .manager-panel-heading p {
          margin: 4px 0 0;
          color: #71859e;
          font-size: 11px;
          line-height: 1.35;
        }

        /* ===================================================
           PROJECT PROGRESS
        =================================================== */

        .manager-project-progress {
          min-height: 367px;
        }

        .manager-period-switch {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 3px;
          border-radius: 7px;
          background: #0d1b2e;
          border: 1px solid #20324a;
        }

        .manager-animated-control {
          animation: manager-pop-in 0.5s ease-out 0.95s both;
        }

        .manager-period-switch button {
          min-width: 48px;
          height: 30px;
          padding: 0 9px;
          border: 0;
          border-radius: 5px;
          background: transparent;
          color: #8296ae;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            transform 0.2s ease;
        }

        .manager-period-switch button:hover {
          color: #b8c9dd;
          transform: translateY(-1px);
        }

        .manager-period-switch button:active {
          transform: scale(0.96);
        }

        .manager-period-switch button.active {
          color: #001c12;
          background: #00d084;
          box-shadow: 0 4px 12px rgba(0, 208, 132, 0.15);
        }

        .manager-chart-wrapper {
          position: relative;
          height: 240px;
          margin: 0 20px;
          padding-top: 18px;
        }

        .manager-chart-grid {
          position: absolute;
          inset: 20px 0 35px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }

        .manager-chart-grid span {
          width: 100%;
          height: 1px;
          background: #18283b;
          transition: background 0.3s ease;
        }

        .manager-chart-wrapper:hover .manager-chart-grid span {
          background: #1d3048;
        }

        .manager-progress-chart {
          position: absolute;
          left: 0;
          right: 0;
          top: 23px;
          width: 100%;
          height: 185px;
          overflow: visible;
        }

        .manager-chart-line.manager-line-green {
          stroke: #00d99a;
        }

        .manager-chart-line.manager-line-cyan {
          stroke: #43bdf4;
        }

        .manager-chart-line.manager-line-blue {
          stroke: #326ff0;
        }

        .manager-chart-line-animated {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: manager-chart-draw 1.2s
            cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .manager-chart-dot.manager-line-green {
          fill: #00d99a;
        }

        .manager-chart-dot.manager-line-cyan {
          fill: #43bdf4;
        }

        .manager-chart-dot.manager-line-blue {
          fill: #326ff0;
        }

        .manager-chart-dot-animated {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
          animation: manager-chart-dot-pop 0.4s ease-out forwards;
        }

        .manager-chart-labels {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 5px;
          display: flex;
          justify-content: space-between;
          color: #62758e;
          font-size: 9px;
          font-weight: 500;
        }

        .manager-chart-labels-animated span {
          opacity: 0;
          animation: manager-content-in 0.35s ease-out forwards;
        }

        .manager-chart-labels-animated span:nth-child(1) {
          animation-delay: 0.9s;
        }

        .manager-chart-labels-animated span:nth-child(2) {
          animation-delay: 0.95s;
        }

        .manager-chart-labels-animated span:nth-child(3) {
          animation-delay: 1s;
        }

        .manager-chart-labels-animated span:nth-child(4) {
          animation-delay: 1.05s;
        }

        .manager-chart-labels-animated span:nth-child(5) {
          animation-delay: 1.1s;
        }

        .manager-chart-labels-animated span:nth-child(6) {
          animation-delay: 1.15s;
        }

        .manager-chart-legend {
          height: 44px;
          padding: 0 23px;
          display: flex;
          align-items: center;
          gap: 22px;
          color: #8498b0;
          font-size: 10px;
          border-top: 1px solid #17263a;
        }

        .manager-chart-legend span {
          display: flex;
          align-items: center;
          gap: 7px;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .manager-chart-legend span:hover {
          color: #c4d2e2;
          transform: translateY(-1px);
        }

        .manager-chart-legend-animated span {
          opacity: 0;
          animation: manager-slide-right 0.4s ease-out forwards;
        }

        .manager-chart-legend-animated span:nth-child(1) {
          animation-delay: 1.05s;
        }

        .manager-chart-legend-animated span:nth-child(2) {
          animation-delay: 1.12s;
        }

        .manager-chart-legend-animated span:nth-child(3) {
          animation-delay: 1.19s;
        }

        .legend-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          transition: transform 0.2s ease;
        }

        .manager-chart-legend span:hover .legend-dot {
          transform: scale(1.35);
        }

        .legend-green {
          background: #00d99a;
        }

        .legend-cyan {
          background: #43bdf4;
        }

        .legend-blue {
          background: #326ff0;
        }

        /* ===================================================
           TEAM HEALTH
        =================================================== */

        .manager-team-health {
          min-height: 367px;
        }

        .manager-live-badge {
          padding: 5px 9px;
          border-radius: 999px;
          border: 1px solid rgba(0, 208, 132, 0.35);
          background: rgba(0, 208, 132, 0.08);
          color: #00d995;
          font-size: 9px;
          font-weight: 700;
        }

        .manager-live-badge-animated {
          animation: manager-live-pulse 2.2s ease-in-out 1.1s infinite;
        }

        .manager-team-list {
          padding: 14px 22px 8px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .manager-team-member {
          min-height: 57px;
          padding: 8px 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          border: 1px solid #1d3048;
          border-radius: 8px;
          background: #0c1a2e;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease,
            box-shadow 0.22s ease;
        }

        .manager-animated-list-item {
          opacity: 0;
          animation: manager-slide-right 0.45s ease-out forwards;
        }

        .manager-team-member:hover {
          transform: translateX(3px);
          border-color: #2b4664;
          background: #0e1d32;
          box-shadow: 0 7px 18px rgba(0, 0, 0, 0.12);
        }

        .manager-member-left {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .manager-member-avatar {
          width: 33px;
          height: 33px;
          flex-shrink: 0;
          border-radius: 50%;
          border: 1px solid #2b405b;
          background: #14243a;
          color: #d6e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease;
        }

        .manager-team-member:hover .manager-member-avatar {
          transform: scale(1.06);
          border-color: #426080;
        }

        .manager-member-name {
          color: #dfe9f4;
          font-size: 11px;
          font-weight: 700;
        }

        .manager-member-subtitle {
          margin-top: 3px;
          color: #647b95;
          font-size: 9px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .manager-risk-badge {
          flex-shrink: 0;
          padding: 4px 7px;
          border-radius: 4px;
          font-size: 8px;
          line-height: 1;
          font-weight: 800;
          letter-spacing: 0.2px;
        }

        .risk-high {
          color: #fb7185;
          border: 1px solid rgba(244, 63, 94, 0.4);
          background: rgba(244, 63, 94, 0.1);
        }

        .manager-risk-pulse {
          animation: manager-red-pulse 2s ease-in-out infinite;
        }

        .risk-medium {
          color: #fbbf24;
          border: 1px solid rgba(245, 158, 11, 0.4);
          background: rgba(245, 158, 11, 0.1);
        }

        .risk-healthy {
          color: #34d399;
          border: 1px solid rgba(16, 185, 129, 0.4);
          background: rgba(16, 185, 129, 0.1);
        }

        .manager-health-summary {
          margin: 7px 22px 0;
          padding: 13px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-radius: 8px;
          background: #101f34;
          border: 1px solid #20344e;
        }

        .manager-animated-summary {
          opacity: 0;
          animation: manager-rise-in 0.5s ease-out 0.82s forwards;
        }

        .manager-health-summary-icon {
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a9c2;
          background: #172a43;
          transition:
            transform 0.25s ease,
            color 0.25s ease;
        }

        .manager-health-summary:hover .manager-health-summary-icon {
          transform: scale(1.06);
          color: #b8cae0;
        }

        .manager-health-summary-title {
          color: #d8e3ef;
          font-size: 10px;
          font-weight: 700;
        }

        .manager-health-summary-text {
          margin-top: 3px;
          color: #70859f;
          font-size: 9px;
          line-height: 1.4;
        }

        .manager-health-link {
          margin: 11px 22px 15px;
          padding: 0;
          border: 0;
          background: transparent;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #5eb8ff;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .manager-animated-link {
          animation: manager-slide-right 0.4s ease-out 0.95s both;
        }

        .manager-health-link svg,
        .manager-view-all-button svg {
          transition: transform 0.2s ease;
        }

        .manager-health-link:hover {
          color: #8accff;
          transform: translateX(3px);
        }

        .manager-health-link:hover svg {
          transform: translateX(3px);
        }

        /* ===================================================
           TASK ALLOCATION
        =================================================== */

        .manager-task-panel {
          min-height: 206px;
        }

        .manager-task-actions {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .manager-primary-small-button,
        .manager-secondary-small-button {
          height: 38px;
          padding: 0 13px;
          border-radius: 7px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition:
            transform 0.2s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .manager-animated-button {
          animation: manager-pop-in 0.45s ease-out 1s both;
        }

        .manager-primary-small-button {
          border: 1px solid #3278ed;
          background: #286ce0;
          color: white;
        }

        .manager-primary-small-button:hover {
          background: #3478ec;
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(37, 99, 235, 0.2);
        }

        .manager-primary-small-button:active,
        .manager-secondary-small-button:active {
          transform: scale(0.96);
        }

        .manager-secondary-small-button {
          border: 1px solid #2b405c;
          background: #0c192c;
          color: #a7b9ce;
        }

        .manager-secondary-small-button:hover {
          background: #112238;
          border-color: #3b5471;
          transform: translateY(-2px);
        }

        .manager-task-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          padding: 17px 22px 20px;
        }

        .manager-task-stat {
          min-height: 73px;
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-radius: 8px;
          background: #0c192c;
          border: 1px solid #1b2e47;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease;
        }

        .manager-animated-stat {
          opacity: 0;
          animation: manager-rise-in 0.45s ease-out forwards;
        }

        .manager-task-stat:hover {
          transform: translateY(-3px);
          border-color: #2b4562;
          background: #0f1e33;
        }

        .manager-task-stat-icon {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease;
        }

        .manager-task-stat:hover .manager-task-stat-icon {
          transform: scale(1.07);
        }

        .manager-task-stat-icon.blue {
          color: #60a5fa;
          background: rgba(59, 130, 246, 0.12);
        }

        .manager-task-stat-icon.green {
          color: #34d399;
          background: rgba(16, 185, 129, 0.12);
        }

        .manager-task-stat-icon.orange {
          color: #fbbf24;
          background: rgba(245, 158, 11, 0.12);
        }

        .manager-task-stat-icon.red {
          color: #fb7185;
          background: rgba(244, 63, 94, 0.12);
        }

        .manager-task-stat div:last-child {
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .manager-task-stat strong {
          color: #edf4fb;
          font-size: 18px;
          line-height: 1;
        }

        .manager-task-stat span {
          margin-top: 5px;
          color: #71859d;
          font-size: 9px;
          font-weight: 600;
        }

        /* ===================================================
           DEADLINES
        =================================================== */

        .manager-deadlines-panel {
          min-height: 206px;
        }

        .manager-view-all-button {
          padding: 5px 0;
          border: 0;
          background: transparent;
          color: #6cbcff;
          display: flex;
          align-items: center;
          gap: 3px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .manager-view-all-button:hover {
          color: #9bd3ff;
          transform: translateX(3px);
        }

        .manager-view-all-button:hover svg {
          transform: translateX(3px);
        }

        .manager-deadline-list {
          padding: 12px 22px 17px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .manager-deadline-item {
          min-height: 49px;
          padding: 7px 9px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-radius: 7px;
          background: #0c192c;
          border: 1px solid #1b2e47;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease;
        }

        .manager-deadline-item:hover {
          transform: translateX(3px);
          border-color: #2b4562;
          background: #0f1e33;
        }

        .manager-deadline-date {
          width: 37px;
          height: 35px;
          flex-shrink: 0;
          border-radius: 6px;
          background: #152740;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          transition:
            transform 0.22s ease,
            background 0.22s ease;
        }

        .manager-deadline-item:hover .manager-deadline-date {
          transform: scale(1.05);
          background: #19304d;
        }

        .manager-deadline-date span {
          color: #dbe8f6;
          font-size: 12px;
          font-weight: 800;
          line-height: 1;
        }

        .manager-deadline-date small {
          margin-top: 2px;
          color: #71859d;
          font-size: 6px;
          font-weight: 800;
        }

        .manager-deadline-content {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .manager-deadline-content strong {
          color: #dce7f2;
          font-size: 10px;
          font-weight: 700;
        }

        .manager-deadline-content span {
          margin-top: 3px;
          color: #667b95;
          font-size: 8px;
        }

        .manager-deadline-status {
          color: #7f96af;
          font-size: 8px;
          font-weight: 700;
        }

        /* ===================================================
           ATTENTION
        =================================================== */

        .manager-attention-panel {
          min-height: 190px;
        }

        .manager-warning-icon {
          color: #fbbf24;
        }

        .manager-attention-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          padding: 15px 22px 20px;
        }

        .manager-attention-item {
          min-width: 0;
          padding: 13px;
          border: 1px solid #1c3048;
          border-radius: 8px;
          background: #0c192c;
          color: #aabbd0;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease,
            box-shadow 0.22s ease;
        }

        .manager-animated-attention-item {
          opacity: 0;
          animation: manager-rise-in 0.5s ease-out forwards;
        }

        .manager-attention-item:hover {
          border-color: #2d4765;
          background: #102039;
          transform: translateY(-3px);
          box-shadow: 0 9px 20px rgba(0, 0, 0, 0.13);
        }

        .manager-attention-item:active {
          transform: scale(0.99);
        }

        .manager-attention-item-icon {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fbbf24;
          background: rgba(245, 158, 11, 0.1);
          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease;
        }

        .manager-attention-item:hover .manager-attention-item-icon {
          transform: scale(1.08);
        }

        .manager-danger-icon {
          color: #fb7185;
          background: rgba(244, 63, 94, 0.1);
        }

        .manager-blue-icon {
          color: #60a5fa;
          background: rgba(59, 130, 246, 0.1);
        }

        .manager-attention-item-content {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .manager-attention-item-content strong {
          color: #dce7f2;
          font-size: 10px;
          font-weight: 700;
        }

        .manager-attention-item-content span {
          margin-top: 4px;
          color: #687e98;
          font-size: 8px;
          line-height: 1.3;
        }

        .manager-attention-item > svg {
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }

        .manager-attention-item:hover > svg {
          transform: translateX(3px);
        }

        /* ===================================================
           RESPONSIVE
        =================================================== */

        @media (max-width: 1250px) {
          .manager-content {
            padding-left: 22px;
            padding-right: 22px;
          }

          .manager-grid-primary,
          .manager-grid-secondary {
            grid-template-columns: minmax(0, 1.55fr) minmax(280px, 0.9fr);
          }

          .manager-kpi-card {
            min-height: 145px;
          }

          .manager-kpi-value {
            font-size: 28px;
          }

          .manager-task-stats {
            gap: 8px;
          }
        }

        @media (max-width: 1050px) {
          .manager-top-navigation {
            gap: 17px;
          }

          .manager-topbar-left {
            gap: 24px;
          }

          .manager-page-header {
            align-items: flex-start;
          }

          .manager-date-button,
          .manager-export-button {
            display: none;
          }

          .manager-refresh-button {
            display: flex;
          }

          .manager-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .manager-grid-primary,
          .manager-grid-secondary {
            grid-template-columns: minmax(0, 1fr);
          }

          .manager-team-health,
          .manager-project-progress {
            min-height: auto;
          }

          .manager-attention-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 780px) {
          .manager-sidebar {
            width: 215px;
          }

          .manager-main {
            width: calc(100% - 215px);
            margin-left: 215px;
          }

          .manager-top-navigation {
            display: none;
          }

          .manager-topbar {
            padding: 0 17px;
          }

          .manager-content {
            padding: 20px 15px 35px;
          }

          .manager-page-header {
            flex-direction: column;
          }

          .manager-header-actions {
            width: 100%;
          }

          .manager-kpi-grid {
            gap: 11px;
          }

          .manager-kpi-card {
            min-height: 135px;
            padding: 15px;
          }

          .manager-kpi-value {
            font-size: 25px;
          }

          .manager-task-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .manager-attention-list {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 590px) {
          .manager-sidebar {
            width: 70px;
          }

          .manager-main {
            width: calc(100% - 70px);
            margin-left: 70px;
          }

          .manager-sidebar-brand {
            justify-content: center;
            padding: 0;
          }

          .manager-brand-text {
            display: none;
          }

          .manager-sidebar-nav {
            padding: 18px 9px;
          }

          .manager-nav-item {
            justify-content: center;
            padding: 0;
          }

          .manager-nav-item span:not(.manager-burnout-dot) {
            display: none;
          }

          .manager-burnout-dot {
            position: absolute;
            margin-left: 25px;
            margin-top: -22px;
          }

          .manager-sidebar-bottom {
            padding: 12px 8px 15px;
          }

          .manager-new-project-button span,
          .manager-logout-button span {
            display: none;
          }

          .manager-new-project-button,
          .manager-logout-button {
            justify-content: center;
          }

          .manager-title-row h1 {
            font-size: 24px;
          }

          .manager-kpi-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .manager-panel-header {
            padding: 15px;
          }

          .manager-task-panel .manager-panel-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .manager-task-actions {
            width: 100%;
          }

          .manager-primary-small-button,
          .manager-secondary-small-button {
            flex: 1;
          }

          .manager-task-stats {
            padding: 12px 15px 15px;
          }

          .manager-team-list {
            padding-left: 15px;
            padding-right: 15px;
          }

          .manager-health-summary {
            margin-left: 15px;
            margin-right: 15px;
          }

          .manager-health-link {
            margin-left: 15px;
          }

          .manager-chart-legend {
            padding-left: 15px;
            padding-right: 15px;
            gap: 10px;
            flex-wrap: wrap;
          }

          .manager-deadline-list {
            padding-left: 15px;
            padding-right: 15px;
          }

          .manager-attention-list {
            padding-left: 15px;
            padding-right: 15px;
          }
        }

        /* ===================================================
           REDUCED MOTION
        =================================================== */

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }

          .manager-animated-kpi,
          .manager-animated-panel,
          .manager-animated-list-item,
          .manager-animated-stat,
          .manager-animated-attention-item {
            opacity: 1;
          }

          .manager-chart-line-animated {
            stroke-dashoffset: 0;
          }

          .manager-chart-dot-animated {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

export default ManagerDashboard;