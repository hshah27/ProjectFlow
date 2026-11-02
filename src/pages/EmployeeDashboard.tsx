import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  CircleHelp,
  Clock3,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  ListTodo,
  LogOut,
  TrendingUp,
  Users,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { AppNavbar } from "../components/AppNavbar";
import { getUserName } from "./DashboardLayout";
import { getTasks } from "../services/api";

type DashboardTask = {
  id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: number;
  startDate: string | null;
  dueDate: string | null;
  project: { name: string };
};

type DashboardTasksResponse = {
  tasks: DashboardTask[];
};

function priorityLabel(priority: number) {
  if (priority <= 2) return "High";
  if (priority === 3) return "Medium";
  return "Low";
}

function dateLabel(dateString: string | null, prefix: "Start" | "Due") {
  if (!dateString) return null;

  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (prefix === "Due") {
    if (date.toDateString() === today.toDateString()) return "Due Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  }

  return `${prefix} ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

type IconName =
  | "dashboard"
  | "tasks"
  | "timeline"
  | "users"
  | "help"
  | "logout";

function Icon({
  name,
}: {
  name: IconName;
}) {
  const commonProps = {
    size: 17,
    strokeWidth: 1.9,
    "aria-hidden": true,
  };

  switch (name) {
    case "dashboard":
      return <LayoutDashboard {...commonProps} />;

    case "tasks":
      return <CheckSquare {...commonProps} />;

    case "timeline":
      return <TrendingUp {...commonProps} />;

    case "users":
      return <Users {...commonProps} />;

    case "help":
      return <HelpCircle {...commonProps} />;

    case "logout":
      return <LogOut {...commonProps} />;

    default:
      return null;
  }
}

export function EmployeeSidebar({ active = "overview" }: { active?: "overview" | "tasks" | "timeline" }) {
  const navigate = useNavigate();

  return (
    <aside className="pf-burnout-sidebar">
      <div className="pf-burnout-sidebar-top">
        {/* ProjectFlow Brand */}
        <div className="pf-burnout-brand">
          <div className="pf-burnout-brand-mark">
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

          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav
          className="pf-burnout-nav"
          aria-label="Employee Sidebar"
        >
          <button
            type="button"
            className={`pf-burnout-nav-item${active === "overview" ? " pf-burnout-nav-item-active" : ""}`}
            onClick={() => navigate("/employee-dashboard")}
            aria-current={active === "overview" ? "page" : undefined}
          >
            <Icon name="dashboard" />
            Overview
          </button>

          <button
            type="button"
            className={`pf-burnout-nav-item${active === "tasks" ? " pf-burnout-nav-item-active" : ""}`}
            onClick={() => navigate("/employee/tasks")}
            aria-current={active === "tasks" ? "page" : undefined}
          >
            <Icon name="tasks" />
            My Tasks
          </button>

          <button
            type="button"
            className={`pf-burnout-nav-item${active === "timeline" ? " pf-burnout-nav-item-active" : ""}`}
            onClick={() => navigate("/employee/project-timeline")}
            aria-current={active === "timeline" ? "page" : undefined}
          >
            <Icon name="timeline" />
            Project Timeline
          </button>

          <button
            type="button"
            className="pf-burnout-nav-item"
            onClick={() => navigate("/employee-dashboard")}
          >
            <Icon name="users" />
            Team Workload
          </button>
        </nav>
      </div>

      {/* Sidebar Bottom */}
      <div className="pf-burnout-sidebar-bottom">
        <button
          type="button"
          className="pf-burnout-new-project"
          onClick={() => {
            // Employee help center placeholder
          }}
        >
          <Icon name="help" />
          Help Center
        </button>
      </div>
    </aside>
  );
}

export function EmployeeDashboard() {
  return (
    <div className="manager-dashboard-page manager-dashboard-animated">
      <EmployeeDashboardSidebar />

      <div className="manager-main manager-animated-main">
        <AppNavbar active="dashboard" role="employee" />

        <main className="manager-content manager-animated-content">
          <EmployeeContent />
        </main>
      </div>
    </div>
  );
}

function EmployeeDashboardSidebar() {
  const items = [
    { label: "Overview", path: "/employee-dashboard", icon: LayoutDashboard },
    { label: "My Tasks", path: "/employee/tasks", icon: CheckSquare },
    { label: "Project Timeline", path: "/employee/project-timeline", icon: TrendingUp },
    { label: "Team Workload", path: "/employee-dashboard", icon: Users },
  ];

  return (
    <aside className="manager-sidebar manager-animated-sidebar">
      <div className="manager-sidebar-brand manager-animated-brand">
        <div className="manager-brand-icon manager-brand-icon-animated">
          <span aria-hidden="true">◇</span>
        </div>
        <div className="manager-brand-text">
          <div className="manager-brand-name">ProjectFlow</div>
        </div>
      </div>

      <nav className="manager-sidebar-nav" aria-label="Employee navigation">
        {items.map(({ label, path, icon: Icon }, index) => {
          const active = label === "Overview";

          return (
            <Link
              key={label}
              to={path}
              className={`manager-nav-item manager-animated-nav-item ${
                active ? "manager-nav-item-active" : ""
              }`}
              aria-current={active ? "page" : undefined}
              style={{ animationDelay: `${0.18 + index * 0.08}s` }}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.4 : 1.9}
                className="manager-nav-icon"
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="manager-sidebar-bottom">
        <button
          type="button"
          className="manager-new-project-button manager-animated-sidebar-button"
        >
          <CircleHelp size={20} />
          <span>Help Center</span>
        </button>
      </div>
    </aside>
  );
}

function EmployeeContent() {
  const userName = getUserName();
  const [tasks, setTasks] = useState<DashboardTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void getTasks<DashboardTasksResponse>()
      .then((response) => {
        if (!Array.isArray(response.tasks)) {
          throw new Error("The server returned an invalid task list.");
        }

        setTasks(response.tasks);
      })
      .catch((requestError) => {
        setTasks([]);
        setError(requestError instanceof Error ? requestError.message : "Unable to load your tasks.");
      })
      .finally(() => setLoading(false));
  }, []);

  const completedTasks = tasks.filter((task) => task.status === "DONE").length;
  const activeTasks = tasks.filter((task) => task.status === "IN_PROGRESS").length;
  const backlogTasks = tasks.filter((task) => task.status === "TODO").length;
  const totalTasks = tasks.length;
  const deadlineCount = tasks.filter((task) => task.dueDate && task.status !== "DONE").length;
  const completedPercent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const activePercent = totalTasks ? Math.round((activeTasks / totalTasks) * 100) : 0;
  const backlogPercent = totalTasks ? Math.round((backlogTasks / totalTasks) * 100) : 0;
  const activeTaskList = tasks.filter((task) => task.status !== "DONE");
  const upcomingTasks = activeTaskList
    .filter((task) => task.dueDate)
    .sort((left, right) => Date.parse(left.dueDate!) - Date.parse(right.dueDate!))
    .slice(0, 4);
  const projects = Array.from(
    tasks.reduce((projectMap, task) => {
      const summary = projectMap.get(task.project.name) ?? { total: 0, completed: 0 };
      summary.total += 1;
      if (task.status === "DONE") summary.completed += 1;
      projectMap.set(task.project.name, summary);
      return projectMap;
    }, new Map<string, { total: number; completed: number }>()),
    ([name, summary]) => ({
      name,
      ...summary,
      progress: Math.round((summary.completed / summary.total) * 100),
    }),
  );
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const overdueCount = activeTaskList.filter(
    (task) => task.dueDate && Date.parse(task.dueDate) < todayStart,
  ).length;

  return (
    <>
      <div className="manager-page-header manager-animated-page-header">
        <div className="manager-page-title-area">
          <div className="manager-title-row">
            <h1>Employee Dashboard</h1>
            <span className="manager-live-overview manager-live-overview-animated manager-employee-overview">
              <span />
              Personal Overview
            </span>
          </div>
          <p>
            Welcome back, {userName}. Track your tasks, deadlines, and progress
            across assigned projects.
          </p>
        </div>

        <div className="manager-header-actions manager-animated-header-actions">
          <div className="manager-date-button" aria-label="Today's date">
            <CalendarDays size={21} />
            <span>
              <strong>{today.toLocaleDateString(undefined, { weekday: "short" })}</strong>
              <strong>
                {today.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
              </strong>
            </span>
          </div>
          <Link
            to="/employee/tasks"
            className="manager-export-button manager-employee-tasks-link"
          >
            <ListTodo size={20} />
            <span>
              View
              <br />
              My Tasks
            </span>
          </Link>
        </div>
      </div>

      {loading && (
        <p className="employee-dashboard-notice" role="status">
          Loading your task dashboard...
        </p>
      )}
      {error && (
        <p className="employee-dashboard-notice employee-dashboard-error" role="alert">
          {error}
        </p>
      )}

      <section className="manager-kpi-grid" aria-label="Task summary">
        <EmployeeKpi
          title="Tasks Completed"
          value={String(completedTasks)}
          status="Completed"
          change={`${completedPercent}% of assigned`}
          variant="green"
          icon={CheckCircle2}
        />
        <EmployeeKpi
          title="In Progress"
          value={String(activeTasks)}
          status="Active work"
          change={`${activePercent}% of assigned`}
          variant="blue"
          icon={Clock3}
        />
        <EmployeeKpi
          title="To Do"
          value={String(backlogTasks)}
          status="Ready to start"
          change={`${backlogPercent}% of assigned`}
          variant="green"
          icon={ListTodo}
        />
        <EmployeeKpi
          title="Active Deadlines"
          value={String(deadlineCount)}
          status={overdueCount ? `${overdueCount} overdue` : "Upcoming"}
          change={overdueCount ? "Needs attention" : "Stay on track"}
          variant={overdueCount ? "red" : "blue"}
          icon={CalendarDays}
        />
      </section>

      <section className="manager-content-grid manager-grid-primary">
        <article className="manager-panel manager-project-progress manager-animated-panel">
          <div className="manager-panel-header">
            <div className="manager-panel-heading">
              <div className="manager-panel-icon manager-animated-panel-icon">
                <TrendingUp size={21} />
              </div>
              <div>
                <h2>Task Progress</h2>
                <p>Your current workload at a glance</p>
              </div>
            </div>
            <span className="manager-live-badge manager-live-badge-animated">
              {totalTasks} Total
            </span>
          </div>

          <div className="employee-progress-list">
            {[
              { label: "Completed", count: completedTasks, percent: completedPercent, color: "green" },
              { label: "In Progress", count: activeTasks, percent: activePercent, color: "cyan" },
              { label: "To Do", count: backlogTasks, percent: backlogPercent, color: "blue" },
            ].map((item, index) => (
              <div
                className="employee-progress-row manager-animated-list-item"
                key={item.label}
                style={{ animationDelay: `${0.45 + index * 0.1}s` }}
              >
                <div className="employee-progress-label">
                  <span>{item.label}</span>
                  <strong>{item.count} <small>· {item.percent}%</small></strong>
                </div>
                <div
                  className="employee-progress-track"
                  role="progressbar"
                  aria-label={`${item.label} tasks`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.percent}
                >
                  <span
                    className={`employee-progress-fill employee-progress-${item.color}`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="manager-health-summary manager-animated-summary">
              <div className="manager-health-summary-icon">
                <CheckSquare size={24} />
              </div>
              <div>
                <div className="manager-health-summary-title">
                  {completedTasks} of {totalTasks} tasks completed
                </div>
                <div className="manager-health-summary-text">
                  Keep your assigned work moving forward.
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className="manager-panel manager-team-health manager-animated-panel">
          <div className="manager-panel-header">
            <div className="manager-panel-heading">
              <div className="manager-panel-icon manager-panel-icon-large manager-animated-panel-icon">
                <CheckSquare size={25} />
              </div>
              <div>
                <h2>My Tasks</h2>
                <p>Your next items to work on</p>
              </div>
            </div>
            <span className="manager-live-badge manager-live-badge-animated">
              {activeTaskList.length} Active
            </span>
          </div>

          <div className="manager-team-list">
            {activeTaskList.slice(0, 4).map((task, index) => (
              <div
                className="manager-team-member manager-animated-list-item"
                key={task.id}
                style={{ animationDelay: `${0.45 + index * 0.1}s` }}
              >
                <div className="manager-member-left">
                  <div className="manager-member-avatar">
                    <CheckSquare size={15} />
                  </div>
                  <div className="employee-task-summary">
                    <div className="manager-member-name">{task.title}</div>
                    <div className="manager-member-subtitle">
                      {task.project.name} · {dateLabel(task.dueDate, "Due") ?? "No due date"}
                    </div>
                  </div>
                </div>
                <span className={`manager-risk-badge ${task.status === "IN_PROGRESS" ? "risk-healthy" : "risk-medium"}`}>
                  {task.status === "IN_PROGRESS" ? "IN PROGRESS" : priorityLabel(task.priority).toUpperCase()}
                </span>
              </div>
            ))}

            {!loading && !error && activeTaskList.length === 0 && (
              <p className="employee-dashboard-empty">No active tasks assigned.</p>
            )}
          </div>

          <Link to="/employee/tasks" className="manager-health-link manager-animated-link">
            View all tasks
            <ArrowRight size={15} />
          </Link>
        </article>
      </section>

      <section className="manager-content-grid manager-grid-secondary">
        <article className="manager-panel manager-task-panel manager-animated-panel">
          <div className="manager-panel-header">
            <div className="manager-panel-heading">
              <div className="manager-panel-icon manager-animated-panel-icon">
                <FolderKanban size={21} />
              </div>
              <div>
                <h2>My Projects</h2>
                <p>Progress across projects with assigned tasks</p>
              </div>
            </div>
          </div>

          <div className="manager-team-list">
            {projects.slice(0, 4).map((project, index) => (
              <div
                className="manager-team-member manager-animated-list-item"
                key={project.name}
                style={{ animationDelay: `${0.5 + index * 0.1}s` }}
              >
                <div className="manager-member-left">
                  <div className="manager-member-avatar">
                    <FolderKanban size={15} />
                  </div>
                  <div>
                    <div className="manager-member-name">{project.name}</div>
                    <div className="manager-member-subtitle">
                      {project.completed} of {project.total} tasks completed
                    </div>
                  </div>
                </div>
                <span className="manager-risk-badge risk-healthy">{project.progress}%</span>
              </div>
            ))}
            {!loading && !error && projects.length === 0 && (
              <p className="employee-dashboard-empty">No project tasks assigned yet.</p>
            )}
          </div>
        </article>

        <article className="manager-panel manager-deadlines-panel manager-animated-panel">
          <div className="manager-panel-header">
            <div className="manager-panel-heading">
              <div className="manager-panel-icon manager-animated-panel-icon">
                <CalendarDays size={21} />
              </div>
              <div>
                <h2>Upcoming Deadlines</h2>
                <p>Due dates for your active tasks</p>
              </div>
            </div>
          </div>

          <div className="manager-team-list">
            {upcomingTasks.map((task, index) => (
              <div
                className="manager-team-member manager-animated-list-item"
                key={task.id}
                style={{ animationDelay: `${0.55 + index * 0.1}s` }}
              >
                <div className="manager-member-left">
                  <div className="manager-member-avatar">
                    <CalendarDays size={15} />
                  </div>
                  <div className="employee-task-summary">
                    <div className="manager-member-name">{task.title}</div>
                    <div className="manager-member-subtitle">{task.project.name}</div>
                  </div>
                </div>
                <span className={`manager-risk-badge ${Date.parse(task.dueDate!) < todayStart ? "risk-high" : "risk-medium"}`}>
                  {dateLabel(task.dueDate, "Due")}
                </span>
              </div>
            ))}
            {!loading && !error && upcomingTasks.length === 0 && (
              <p className="employee-dashboard-empty">No upcoming deadlines.</p>
            )}
          </div>
        </article>
      </section>
    </>
  );
}

type EmployeeKpiProps = {
  title: string;
  value: string;
  status: string;
  change: string;
  variant: "green" | "red" | "blue";
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
};

function EmployeeKpi({ title, value, status, change, variant, icon: Icon }: EmployeeKpiProps) {
  return (
    <div className={`manager-kpi-card manager-kpi-${variant} manager-animated-kpi`}>
      <div className="manager-kpi-top">
        <div>
          <div className="manager-kpi-title">{title}</div>
          <div className="manager-kpi-value manager-animated-value">{value}</div>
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

export default EmployeeDashboard;