import React from "react";
import { Bell, CheckSquare, HelpCircle, LayoutDashboard, LogOut, Settings, TrendingUp, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getUserName } from "./DashboardLayout";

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

function Sidebar() {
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

            <span className="pf-burnout-brand-subtitle">
              EMPLOYEE PORTAL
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
            className="pf-burnout-nav-item pf-burnout-nav-item-active"
            onClick={() => navigate("/employee-dashboard")}
          >
            <Icon name="dashboard" />
            Overview
          </button>

          <button
            type="button"
            className="pf-burnout-nav-item"
            onClick={() => navigate("/employee-dashboard")}
          >
            <Icon name="tasks" />
            My Tasks
          </button>

          <button
            type="button"
            className="pf-burnout-nav-item"
            onClick={() => navigate("/employee-dashboard")}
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

function Header() {
  const navigate = useNavigate();

  const userName = getUserName();

  return (
    <header className="pf-burnout-header">
      <div className="pf-burnout-header-left">
        <span className="pf-burnout-header-brand">
          ProjectFlow
        </span>

        <nav className="pf-burnout-header-nav">
          <button
            type="button"
            className="pf-burnout-header-nav-active"
            onClick={() => navigate("/employee-dashboard")}
          >
            Dashboard
          </button>

          <button
            type="button"
            className="pf-burnout-header-nav-item"
            onClick={() => navigate("/employee-dashboard")}
          >
            Projects
          </button>

          <button
            type="button"
            className="pf-burnout-header-nav-item"
            onClick={() => navigate("/employee-dashboard")}
          >
            Team
          </button>

          <button
            type="button"
            className="pf-burnout-header-nav-item"
            onClick={() => navigate("/employee-dashboard")}
          >
            Reports
          </button>
        </nav>
      </div>

      <div className="pf-burnout-header-right">
        <button
          type="button"
          className="pf-burnout-icon-button"
          aria-label="Notifications"
        >
          <Bell size={16} strokeWidth={2} />

          <span className="pf-burnout-notification-dot" />
        </button>

        <button
          type="button"
          className="pf-burnout-icon-button"
          aria-label="Settings"
        >
          <Settings size={16} strokeWidth={2} />
        </button>

        <div className="pf-burnout-header-divider" />

        <button
          type="button"
          className="pf-burnout-avatar"
          onClick={() => navigate("/profile")}
          aria-label="Profile"
          title={`Open ${userName}'s profile`}
        >
          {userName.charAt(0).toUpperCase()}
        </button>
      </div>
    </header>
  );
}

export function EmployeeDashboard() {
  return (
    <div className="pf-burnout-page pf-employee-dashboard">
      <Sidebar />

      <div className="pf-burnout-wrapper">
        <Header />

        <main className="pf-burnout-main pf-employee-main">
          <EmployeeContent />
        </main>
      </div>
    </div>
  );
}

function EmployeeContent() {
  const userName = getUserName();

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Welcome back, {userName}!</h1>
        </div>
      </div>

      <section className="employee-grid">
        <div>
          <article className="panel project-card">
            <span className="pill">On Track</span>

            <h2>Alpha Redesign</h2>

            <p>Core Infrastructure Migration</p>

            <b>
              Overall Progress <em>68%</em>
            </b>

            <div className="big-progress">
              <i />
            </div>

            <div className="phases">
              <span>
                Phase 1: Setup
                <br />
                <b>100%</b>
              </span>

              <span>
                Phase 2: Dev
                <br />
                <b>75%</b>
              </span>

              <span>
                Phase 3: QA
                <br />
                <b>0%</b>
              </span>
            </div>
          </article>

          <article className="panel tasks">
            <h2>My Tasks</h2>

            {[
              "Update API Endpoint logic",
              "Draft technical specs for v2.1",
              "Review pull requests from Junior Devs",
            ].map((task, index) => (
              <p key={task}>
                <input type="checkbox" />

                <span>
                  {task}

                  <small>
                    {index ? "Tomorrow" : "Due Today"}
                  </small>
                </span>

                <em>
                  {["High", "Medium", "Low"][index]}
                </em>
              </p>
            ))}
          </article>
        </div>

        <aside>
          <article className="panel insight">
            <h2>⚠ Insight Engine</h2>

            <p>
              Analyzing your current velocity against upcoming
              milestones.
            </p>

            <blockquote>
              <b>Risk Detected: API Integration</b>
              <br />
              The Payment Gateway milestone is predicted to be
              delayed by 2 days.
            </blockquote>
          </article>

          <article className="panel stats">
            <h2>My Stats</h2>

            <div>
              <strong>
                12
                <small>Tasks Done</small>
              </strong>

              <strong>
                3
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