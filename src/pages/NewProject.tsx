import React, { useMemo, useState } from "react";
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
  Save,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "On Track"
  | "At Risk"
  | "Completed";

const STATUS_OPTIONS: ProjectStatus[] = [
  "Planning",
  "In Progress",
  "On Track",
  "At Risk",
  "Completed",
];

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
          <button
            type="button"
            className="new-project-nav-item"
            onClick={() => navigate("/manager-dashboard")}
          >
            <LayoutDashboard size={18} strokeWidth={1.8} />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className="new-project-nav-item"
            onClick={() => navigate("/manager-dashboard")}
          >
            <TrendingUp size={18} strokeWidth={1.8} />
            <span>Project Timeline</span>
          </button>

          <button
            type="button"
            className="new-project-nav-item"
            onClick={() => navigate("/manager/task-allocation")}
          >
            <Users size={18} strokeWidth={1.8} />
            <span>Team Workload</span>
          </button>

          <button
            type="button"
            className="new-project-nav-item"
            onClick={() => navigate("/manager/burnout-detection")}
          >
            <Zap size={18} strokeWidth={1.8} />
            <span>Burnout Detection</span>
          </button>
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
          <button
            type="button"
            className="new-project-header-nav-item"
            onClick={() => navigate("/manager-dashboard")}
          >
            Dashboard
          </button>

          <button
            type="button"
            className="new-project-header-nav-item new-project-header-nav-active"
            onClick={() => navigate("/manager/new-project")}
          >
            Projects
          </button>

          <button
            type="button"
            className="new-project-header-nav-item"
            onClick={() => navigate("/manager/task-allocation")}
          >
            Team
          </button>

          <button
            type="button"
            className="new-project-header-nav-item"
            onClick={() => navigate("/manager-dashboard")}
          >
            Reports
          </button>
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

  const [projectName, setProjectName] = useState(
    "Real-time Identity & Stream Analytics",
  );
  const [description, setDescription] = useState(
    "Unify identity resolution across 14 data streams into a single streaming warehouse. Real-time latency must remain <120ms with multi-tenant governance compliance.",
  );
  const [status, setStatus] = useState<ProjectStatus>("Planning");
  const [startDate, setStartDate] = useState("2024-10-01");
  const [dueDate, setDueDate] = useState("2025-01-31");
  const [toast, setToast] = useState("");

  const projectId = "PRJ-2024-089";
  const managerId = "MGR-402";

  const generatedProjectKey = useMemo(() => {
    const initials = projectName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

    return initials.length >= 2 ? `${initials}-2024` : "PRJ-2024";
  }, [projectName]);

  const jsonPayload = {
    id: projectId,
    name: projectName,
    description,
    status,
    startDate,
    dueDate,
    managerId,
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const copyText = async (value: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(message);
    } catch {
      showToast("Copy is not available in this browser.");
    }
  };

  const handleCreateProject = () => {
    showToast("Project created successfully.");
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
                    NEW INITIATIVE WORKSPACE
                  </span>
                  <span className="new-project-draft-badge">
                    DRAFT · AUTO-SAVED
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
                  className="new-project-action"
                  onClick={handleDiscard}
                >
                  <Trash2 size={15} />
                  Discard Draft
                </button>

                <button
                  type="button"
                  className="new-project-action"
                  onClick={() => showToast("Project saved as a template.")}
                >
                  <Save size={15} />
                  Save as Template
                </button>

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

                    <span className="new-project-validation">
                      Schema Validated
                    </span>
                  </div>

                  <div className="new-project-form-grid">
                    <div className="new-project-form-field">
                      <label className="new-project-label">
                        <span>
                          Project ID (<code>id</code>){" "}
                          <span className="new-project-required">*</span>
                        </span>
                      </label>

                      <div className="new-project-input-wrap">
                        <Tag size={14} />

                        <input
                          className="new-project-input"
                          value={projectId}
                          readOnly
                          aria-label="Project ID"
                        />

                        <button
                          type="button"
                          className="new-project-copy-button"
                          title="Copy Project ID"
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
                          Project Status (<code>status</code>)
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
                          Generated Project Key{" "}
                          <code>derived</code>
                        </span>
                      </label>

                      <div className="new-project-input-wrap">
                        <Tag size={14} />

                        <input
                          className="new-project-input"
                          value={generatedProjectKey}
                          readOnly
                          aria-label="Generated Project Key"
                        />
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
                          onChange={(event) => setStartDate(event.target.value)}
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
                          onChange={(event) => setDueDate(event.target.value)}
                        />
                      </div>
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

                <section className="new-project-json">
                  <div className="new-project-json-header">
                    <div className="new-project-json-title">
                      <Database size={15} />
                      <h3>JSON Schema Inspector</h3>
                    </div>

                    <span className="new-project-live-badge">LIVE SYNC</span>
                  </div>

                  <p className="new-project-json-description">
                    Exact payload mapped to downstream task dispatchers &amp;
                    APIs:
                  </p>

                  <pre className="new-project-json-pre">
                    <span>{"{"}</span>
                    {"\n  "}
                    <span className="new-project-json-key">"id"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.id)}
                    </span>
                    {",\n  "}
                    <span className="new-project-json-key">"name"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.name)}
                    </span>
                    {",\n  "}
                    <span className="new-project-json-key">"description"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.description)}
                    </span>
                    {",\n  "}
                    <span className="new-project-json-key">"status"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.status)}
                    </span>
                    {",\n  "}
                    <span className="new-project-json-key">"startDate"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.startDate)}
                    </span>
                    {",\n  "}
                    <span className="new-project-json-key">"dueDate"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.dueDate)}
                    </span>
                    {",\n  "}
                    <span className="new-project-json-key">"managerId"</span>
                    {": "}
                    <span className="new-project-json-string">
                      {JSON.stringify(jsonPayload.managerId)}
                    </span>
                    {"\n}"}
                  </pre>

                  <div className="new-project-json-footer">
                    <span className="new-project-schema-valid">
                      <span className="new-project-schema-dot" />
                      Schema Validation: 100% Passed
                    </span>

                    <button
                      type="button"
                      className="new-project-copy-json"
                      onClick={() =>
                        copyText(
                          JSON.stringify(jsonPayload, null, 2),
                          "JSON copied.",
                        )
                      }
                    >
                      <Copy size={12} />
                      Copy JSON
                    </button>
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