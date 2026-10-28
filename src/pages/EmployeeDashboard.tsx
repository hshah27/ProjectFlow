import React, { useEffect, useState } from "react";
import { CheckSquare, HelpCircle, LayoutDashboard, LogOut, TrendingUp, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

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

        <button
          type="button"
          className="pf-burnout-logout"
          onClick={() => navigate("/employee/login")}
        >
          <Icon name="logout" />
          Logout
        </button>
      </div>
    </aside>
  );
}

export function EmployeeDashboard() {
  return (
    <div className="pf-burnout-page pf-employee-dashboard">
      <EmployeeSidebar active="overview" />

      <div className="pf-burnout-wrapper">
        <AppNavbar active="dashboard" role="employee" />

        <main className="pf-burnout-main pf-employee-main">
          <EmployeeContent />
        </main>
      </div>
    </div>
  );
}

function EmployeeContent() {
  const userName = getUserName();
  const [tasks, setTasks] = useState<DashboardTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void getTasks<DashboardTasksResponse>()
      .then((response) => setTasks(response.tasks))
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

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Welcome back, {userName}!</h1>
        </div>
      </div>

      {loading && <p className="profile-loading">Loading your task dashboard...</p>}
      {error && <p className="profile-error" role="alert">{error}</p>}

      <section className="employee-grid">
        <div>
          <article className="panel project-card">
            <span className="pill">{activeTasks} Active</span>

            <h2>Task Progress</h2>

            <p>Your current task workload</p>

            <b>
              Overall Progress <em>{completedPercent}%</em>
            </b>

            <div className="big-progress">
              <i style={{ width: `${completedPercent}%` }} />
            </div>

            <div className="phases">
              <span>
                Completed
                <br />
                <b>{completedTasks} · {completedPercent}%</b>
              </span>

              <span>
                In Progress
                <br />
                <b>{activeTasks} · {activePercent}%</b>
              </span>

              <span>
                Backlog
                <br />
                <b>{backlogTasks} · {backlogPercent}%</b>
              </span>
            </div>
          </article>

          <article className="panel tasks">
            <h2>My Tasks</h2>

            {tasks.filter((task) => task.status !== "DONE").slice(0, 3).map((task) => {
              const start = dateLabel(task.startDate, "Start");
              const due = dateLabel(task.dueDate, "Due") ?? "No due date";
              const meta = start ? `${start} · ${due} · ${task.project.name}` : `${due} · ${task.project.name}`;

              return (
                <p key={task.id}>
                  <input type="checkbox" checked={false} readOnly aria-label={`Complete ${task.title}`} />

                  <span>
                    {task.title}

                    <small>
                      {meta}
                    </small>
                  </span>

                  <em>
                    {priorityLabel(task.priority)}
                  </em>
                </p>
              );
            })}

            {!loading && tasks.filter((task) => task.status !== "DONE").length === 0 && (
              <p>No active tasks assigned.</p>
            )}
          </article>
        </div>

        <aside>
          <article className="panel stats">
            <h2>My Stats</h2>

            <div>
              <strong>
                {completedTasks}
                <small>Tasks Done</small>
              </strong>

              <strong>
                {deadlineCount}
                <small>Active Deadlines</small>
              </strong>
            </div>
          </article>
        </aside>
      </section>
    </>
  );
}

export default EmployeeDashboard;