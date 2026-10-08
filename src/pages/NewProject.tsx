import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  Copy,
  Database,
  LayoutDashboard,
  LogOut,
  Plus,
  Rocket,
  Settings,
  ShieldCheck,
  Tag,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "Completed";

type ProjectPriority = "Urgent" | "High" | "Medium" | "Low";

const STATUS_OPTIONS: ProjectStatus[] = [
  "Planning",
  "In Progress",
  "Completed",
];

const PRIORITY_OPTIONS: ProjectPriority[] = [
  "Urgent",
  "High",
  "Medium",
  "Low",
];

type NavigationItem = {
  label: string;
  path: string;
  Icon: LucideIcon;
};

const SIDEBAR_ITEMS: NavigationItem[] = [
  { label: "Overview", path: "/manager-dashboard", Icon: LayoutDashboard },
  { label: "Project Timeline", path: "/manager-dashboard", Icon: TrendingUp },
  { label: "Team Workload", path: "/manager/task-allocation", Icon: Users },
  { label: "Burnout Detection", path: "/manager/burnout-detection", Icon: Zap },
];

const HEADER_ITEMS = [
  { label: "Dashboard", path: "/manager-dashboard" },
  { label: "Projects", path: "/manager/new-project", active: true },
  { label: "Team", path: "/manager/task-allocation" },
  { label: "Reports", path: "/manager-dashboard" },
];

function getTodayDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${today.getFullYear()}-${month}-${day}`;
}

function getNextDate(date: string) {
  if (!date) {
    return "";
  }

  const nextDate = new Date(`${date}T00:00:00Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
}

function ProjectIcon() {
  return (
    <div className="new-project-brand-mark">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2L3.5 6.88v9.76L12 21.5l8.5-4.86V6.88L12 2zm0 2.31l6.19 3.54-2.69 1.54L9.31 5.85 12 4.31zm-7 4.07l5.9 3.37v6.78L5 15.16V8.38zm8 10.15v-6.78l5.9-3.37v6.78l-5.9 3.37z" />
      </svg>
    </div>
  );
}

function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="new-project-sidebar">
      <div>
        <div className="new-project-brand">
          <ProjectIcon />
          <div>
            <div className="new-project-brand-title">ProjectFlow</div>
            <div className="new-project-brand-subtitle">MANAGER PORTAL</div>
          </div>
        </div>

        <nav className="new-project-sidebar-nav" aria-label="Manager Sidebar">
          {SIDEBAR_ITEMS.map(({ label, path, Icon }) => (
            <button
              key={label}
              type="button"
              className="new-project-nav-item"
              onClick={() => navigate(path)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="new-project-sidebar-bottom">
        <button
          type="button"
          className="new-project-sidebar-new"
          onClick={() => navigate("/manager/new-project")}
        >
          <Plus size={17} strokeWidth={2.2} />
          <span>New Project</span>
        </button>

        <button
          type="button"
          className="new-project-sidebar-logout"
          onClick={() => navigate("/manager/login")}
        >
          <LogOut size={18} strokeWidth={1.8} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

function Header() {
  const navigate = useNavigate();

  return (
    <header className="new-project-header">
      <div className="new-project-header-left">
        <button
          type="button"
          className="new-project-header-brand"
          onClick={() => navigate("/manager-dashboard")}
        >
          ProjectFlow
        </button>

        <nav className="new-project-header-nav" aria-label="Top Navigation">
          {HEADER_ITEMS.map(({ label, path, active }) => (
            <button
              key={label}
              type="button"
              className={`new-project-header-nav-item ${
                active ? "new-project-header-nav-active" : ""
              }`}
              onClick={() => navigate(path)}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div className="new-project-header-right">
        <button
          type="button"
          className="new-project-header-icon"
          aria-label="Notifications"
        >
          <Bell size={18} strokeWidth={1.8} />
          <span className="new-project-notification-dot" />
        </button>

        <button
          type="button"
          className="new-project-header-icon"
          aria-label="Settings"
        >
          <Settings size={18} strokeWidth={1.8} />
        </button>

        <div className="new-project-header-divider" />

        <button
          type="button"
          className="new-project-avatar"
          onClick={() => navigate("/profile")}
          aria-label="Open profile"
        >
          M
        </button>
      </div>
    </header>
  );
}

export function NewProject() {
  const navigate = useNavigate();
  const [todayDate] = useState(getTodayDate);

  const [projectName, setProjectName] = useState(
    "Real-time Identity & Stream Analytics",
  );
  const [description, setDescription] = useState(
    "Unify identity resolution across 14 data streams into a single streaming warehouse. Real-time latency must remain <120ms with multi-tenant governance compliance.",
  );
  const [status, setStatus] = useState<ProjectStatus>("Planning");
  const [priority, setPriority] = useState<ProjectPriority | "">("");
  const [startDate, setStartDate] = useState(() => todayDate);
  const [dueDate, setDueDate] = useState(() => getNextDate(todayDate));
  const [toast, setToast] = useState("");
  const toastTimeoutRef = useRef<number | null>(null);

  const projectId = "PRJ-2024-089";
  const managerId = "MGR-402";
  const minimumDueDate = getNextDate(startDate);
  const hasValidTimeline = Boolean(
    startDate && dueDate && dueDate > startDate,
  );

  const showToast = (message: string) => {
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }

    setToast(message);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToast("");
      toastTimeoutRef.current = null;
    }, 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const copyText = async (value: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(message);
    } catch {
      showToast("Copy is not available in this browser.");
    }
  };

  const handleCreateProject = () => {
    if (!hasValidTimeline) {
      showToast("Due date must be after the start date.");
      return;
    }

    showToast("Project created successfully.");
  };

  const handleStartDateChange = (value: string) => {
    if (value && value < todayDate) {
      return;
    }

    setStartDate(value);

    if (dueDate && value && dueDate <= value) {
      setDueDate(getNextDate(value));
    }
  };

  const handleDiscard = () => {
    navigate("/manager-dashboard");
  };

  return (
    <div className="new-project-page">
      <Sidebar />

      <div className="new-project-wrapper">
        <Header />

        <main className="new-project-main">
          <div className="new-project-container">
            <section className="new-project-page-heading">
              <div>
                <div className="new-project-breadcrumbs">
                  <span>PROJECTS</span>
                  <span>/</span>
                  <span className="new-project-breadcrumb-current">
                    NEW PROJECT
                  </span>
                </div>

                <h1>Create New Project</h1>

                <p>
                  Configure project parameters, delivery timelines, ownership,
                  and schema metadata before launching the initiative.
                </p>
              </div>

              <div className="new-project-heading-actions">
                <button
                  type="button"
                  className="new-project-action new-project-action-primary"
                  onClick={handleCreateProject}
                >
                  <Rocket size={15} />
                  Create &amp; Launch Project
                </button>
              </div>
            </section>

            <div className="new-project-layout">
              <div className="new-project-column">
                <section className="new-project-section">
                  <div className="new-project-section-header">
                    <div className="new-project-section-title">
                      <span className="new-project-section-number">01</span>

                      <div>
                        <h2>Project Schema Definition</h2>
                        <p className="new-project-section-subtitle">
                          Primary entity attributes strictly mapped to platform
                          data models.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="new-project-form-grid">
                    <div className="new-project-form-field">
                      <label className="new-project-label">
                        <span id="project-id-label">
                          Project ID (<code>id</code>){" "}
                          <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-input-wrap">
                        <Tag size={14} />

                        <input
                          id="project-id"
                          className="new-project-input"
                          value={projectId}
                          readOnly
                          aria-labelledby="project-id-label"
                        />

                        <button
                          type="button"
                          className="new-project-copy-button"
                          title="Copy Project ID"
                          aria-label="Copy Project ID"
                          onClick={() =>
                            copyText(projectId, "Project ID copied.")
                          }
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="new-project-form-field new-project-form-field-wide">
                      <label className="new-project-label">
                        <span>
                          Project Name (<code>name</code>){" "}
                          <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-input-wrap">
                        <Database size={14} />

                        <input
                          className="new-project-input"
                          value={projectName}
                          onChange={(event) =>
                            setProjectName(event.target.value)
                          }
                          aria-label="Project Name"
                        />
                      </div>
                    </div>

                    <div className="new-project-form-field new-project-form-field-full">
                      <label className="new-project-label">
                        <span>
                          Description (<code>description</code>){" "}
                          <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-input-wrap new-project-textarea-wrap">
                        <Database size={14} />

                        <textarea
                          className="new-project-textarea"
                          value={description}
                          onChange={(event) =>
                            setDescription(event.target.value)
                          }
                          aria-label="Project Description"
                        />
                      </div>
                    </div>

                    <div className="new-project-form-field new-project-form-field-full">
                      <label className="new-project-label">
                        <span>
                          Project Status (<code>status</code>){" "}
                          <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-status-row">
                        {STATUS_OPTIONS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={`new-project-status ${
                              status === option
                                ? "new-project-status-active"
                                : ""
                            }`}
                            onClick={() => setStatus(option)}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="new-project-form-field new-project-form-field-full">
                      <label className="new-project-label">
                        <span>
                          Priority (<code>priority</code>){" "}
                          <span className="new-project-optional">(optional)</span>
                        </span>
                      </label>

                      <div className="new-project-status-row">
                        {PRIORITY_OPTIONS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={`new-project-status ${
                              priority === option
                                ? "new-project-status-active"
                                : ""
                            }`}
                            onClick={() => setPriority(option)}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                </section>

                <section className="new-project-section">
                  <div className="new-project-section-header">
                    <div className="new-project-section-title">
                      <span className="new-project-section-number">02</span>

                      <div>
                        <h2>Timeline &amp; Delivery Horizon</h2>
                        <p className="new-project-section-subtitle">
                          Define the committed delivery window for downstream
                          planning and task dispatch.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="new-project-date-grid">
                    <div>
                      <label className="new-project-label">
                        <span>
                          Start Date <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-input-wrap">
                        <CalendarDays size={14} />

                        <input
                          className="new-project-input new-project-date-input"
                          type="date"
                          value={startDate}
                          min={todayDate}
                          onChange={(event) =>
                            handleStartDateChange(event.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="new-project-label">
                        <span>
                          Due Date <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-input-wrap">
                        <CalendarDays size={14} />

                        <input
                          className="new-project-input new-project-date-input"
                          type="date"
                          value={dueDate}
                          min={minimumDueDate}
                          aria-invalid={!hasValidTimeline}
                          onChange={(event) => {
                            const value = event.target.value;

                            if (!value || value > startDate) {
                              setDueDate(value);
                            }
                          }}
                        />
                      </div>

                      {!hasValidTimeline && (
                        <p className="new-project-date-error" role="alert">
                          Due date must be after the start date.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="new-project-timeline-note">
                    <CalendarDays size={15} />

                    <span>
                      Delivery horizon is mapped to the project payload and
                      will be available to downstream planning and scheduling
                      services.
                    </span>
                  </div>
                </section>
              </div>

              <div className="new-project-column">
                <section className="new-project-section">
                  <div className="new-project-section-header">
                    <div className="new-project-section-title">
                      <span className="new-project-section-number">03</span>

                      <div>
                        <h2>Lead Assignment</h2>
                        <p className="new-project-section-subtitle">
                          Assign the project owner responsible for delivery
                          governance.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="new-project-lead-card">
                    <div className="new-project-lead-main">
                      <div className="new-project-lead-avatar">MV</div>

                      <div className="new-project-lead-info">
                        <p className="new-project-lead-name">
                          Marcus Vance
                        </p>
                        <p className="new-project-lead-role">
                          Principal Architect
                        </p>
                        <span className="new-project-manager-id">
                          ID: {managerId}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="new-project-change-button"
                      onClick={() => showToast("Lead selection opened.")}
                    >
                      Change
                    </button>
                  </div>

                  <div className="new-project-manager-status">
                    <ShieldCheck size={18} />

                    <p>
                      Manager status:{" "}
                      <strong>Active &amp; Authorized</strong> for Q1
                      deployment sign-off.
                    </p>
                  </div>
                </section>

              </div>
            </div>

            <div className="new-project-bottom-bar">
              <button
                type="button"
                className="new-project-bottom-cancel"
                onClick={handleDiscard}
              >
                Cancel
              </button>

              <button
                type="button"
                className="new-project-bottom-create"
                onClick={handleCreateProject}
              >
                <Rocket size={15} />
                Create &amp; Launch
              </button>
            </div>
          </div>
        </main>
      </div>

      {toast && (
        <div className="new-project-toast" role="status">
          <Check size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default NewProject;