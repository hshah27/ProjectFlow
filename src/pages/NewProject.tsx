import React, { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  CircleAlert,
  Database,
  LayoutDashboard,
  LogOut,
  Plus,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppNavbar } from "../components/AppNavbar";
import { createProject, getManagers } from "../services/api";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "Completed";

type ProjectPriority = "Urgent" | "High" | "Medium" | "Low";
type ToastVariant = "success" | "error";

type Manager = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  department: string | null;
  teamName: string | null;
};

type ManagersResponse = {
  managers: Manager[];
};

const API_STATUS_BY_UI_STATUS = {
  Planning: "PLANNING",
  "In Progress": "ACTIVE",
  Completed: "COMPLETED",
} as const;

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

function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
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

export function Sidebar() {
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
              onClick={() =>
                navigate(label === "Projects" ? "/manager/projects" : path)
              }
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
  const [managers, setManagers] = useState<Manager[]>([]);
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [toast, setToast] = useState("");
  const [toastVariant, setToastVariant] = useState<ToastVariant>("success");
  const toastTimeoutRef = useRef<number | null>(null);

  const selectedManager = managers.find(
    (manager) => manager.id === selectedManagerId,
  );
  const minimumDueDate = getNextDate(startDate);
  const hasValidTimeline = Boolean(
    startDate && dueDate && dueDate > startDate,
  );

  const showToast = (message: string, variant: ToastVariant = "success") => {
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }

    setToast(message);
  setToastVariant(variant);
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

  useEffect(() => {
    let isMounted = true;

    getManagers<ManagersResponse>()
      .then((response) => {
        if (!isMounted) return;
        setManagers(response.managers);
        setSelectedManagerId(response.managers[0]?.id ?? "");
      })
      .catch((error) => {
        if (isMounted) {
          showToast(
            error instanceof Error ? error.message : "Unable to load managers.",
            "error",
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateProject = async () => {
    if (!hasValidTimeline) {
      showToast("Due date must be after the start date.", "error");
      return;
    }

    if (!projectName.trim()) {
      showToast("Project name is required.", "error");
      return;
    }

    setIsCreating(true);

    try {
      await createProject({
        name: projectName.trim(),
        description: description.trim() || undefined,
        status: API_STATUS_BY_UI_STATUS[status],
        startDate,
        dueDate,
      });
      showToast("Project created successfully.");
      navigate("/manager/projects");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to create project.",
        "error",
      );
    } finally {
      setIsCreating(false);
    }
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
        <AppNavbar active="projects" />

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
                  disabled={isCreating}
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
                    <div className="new-project-form-field new-project-form-field-wide">
                      <label className="new-project-label">
                        <span>
                          Project Name {" "}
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
                          Description {" "}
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
                          Project Status{" "}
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
                          Priority {" "}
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

                  <div className="new-project-lead-list">
                    {managers.length === 0 ? (
                      <p className="new-project-lead-empty">
                        No managers are available.
                      </p>
                    ) : (
                      managers.map((manager) => {
                        const isSelected = manager.id === selectedManagerId;

                        return (
                          <div
                            className={`new-project-lead-card ${
                              isSelected ? "new-project-lead-card-selected" : ""
                            }`}
                            key={manager.id}
                          >
                            <div className="new-project-lead-main">
                              <div className="new-project-lead-avatar">
                                {getInitials(manager.fullName)}
                              </div>

                              <div className="new-project-lead-info">
                                <p className="new-project-lead-name">
                                  {manager.fullName}
                                </p>
                                <p className="new-project-lead-role">
                                  {manager.department ?? manager.teamName ?? "Manager"}
                                </p>
                                <span className="new-project-manager-id">
                                  ID: {manager.id}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="new-project-change-button"
                              onClick={() => setSelectedManagerId(manager.id)}
                              aria-pressed={isSelected}
                            >
                              {isSelected ? "Selected" : "Select"}
                            </button>
                          </div>
                        );
                      })
                    )}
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
                disabled={isCreating}
              >
                <Rocket size={15} />
                Create &amp; Launch
              </button>
            </div>
          </div>
        </main>
      </div>

      {toast && (
        <div className={`new-project-toast new-project-toast-${toastVariant}`} role="status">
          {toastVariant === "success" ? <Check size={15} /> : <CircleAlert size={15} />}
          {toast}
        </div>
      )}
    </div>
  );
}

export default NewProject;