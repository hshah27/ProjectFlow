import { X } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AppNavbar } from "../components/AppNavbar";
import { EmployeeSidebar } from "./EmployeeDashboard";
import { getTaskWebSocketUrl, getTasks, updateTaskStatus } from "../services/api";

type Status = "In Progress" | "Paused" | "Under Review" | "Completed" | "Backlog";
type TaskSection = "today" | "week" | "inProgress" | "backlog";
type Priority = "High" | "Medium" | "Low";
type Task = {
  id: string;
  title: string;
  priority: Priority;
  team: string;
  estimate: string;
  logged?: string;
  start?: string;
  startDate: string | null;
  startedAt: string | null;
  completedAt: string | null;
  focusTimeSeconds: number;
  focusStartedAt: string | null;
  due?: string;
  dueDate: string | null;
  status: Status;
  reviewComment: string | null;
  description: string | null;
  complexity: number;
  endDate: string | null;
  section: TaskSection;
  progress?: number;
  blocker?: boolean;
};

type Tab = "All" | Status;

type ApiTask = {
  id: string;
  title: string;
  department: string | null;
  sprint: string | null;
  status: "TODO" | "IN_PROGRESS" | "PAUSED" | "UNDER_REVIEW" | "DONE";
  reviewComment: string | null;
  priority: number;
  estimatedHours: number;
  startDate: string | null;
  startedAt: string | null;
  completedAt: string | null;
  focusTimeSeconds: number;
  focusStartedAt: string | null;
  dueDate: string | null;
  description: string | null;
  complexity: number;
  endDate: string | null;
  project: { name: string };
};

type TasksResponse = {
  tasks: ApiTask[];
};

function mapPriority(priority: number): Priority {
  if (priority <= 2) return "High";
  if (priority === 3) return "Medium";
  return "Low";
}

function mapStatus(status: ApiTask["status"]): Status {
  if (status === "DONE") return "Completed";
  if (status === "UNDER_REVIEW") return "Under Review";
  if (status === "IN_PROGRESS") return "In Progress";
  if (status === "PAUSED") return "Paused";
  return "Backlog";
}

function mapSection(task: ApiTask): TaskSection {
  if (task.dueDate && new Date(task.dueDate).toDateString() === new Date().toDateString()) {
    return "today";
  }

  if (task.status === "IN_PROGRESS" || task.status === "PAUSED") return "inProgress";
  if (isDueWithinUpcomingWeek(task.dueDate)) return "week";
  if (task.status === "TODO") return "backlog";

  return "week";
}

function formatDate(dateString: string | null, prefix: string) {
  if (!dateString) return undefined;

  const formatted = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
  return prefix ? `${prefix} ${formatted}` : formatted;
}

function formatDueDate(dueDate: string | null) {
  if (!dueDate) return undefined;

  return `Due ${new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dueDate))}`;
}

function formatActualDuration(startedAt: string | null, completedAt: string | null) {
  if (!startedAt) return undefined;
  const end = completedAt ? new Date(completedAt) : new Date();
  const start = new Date(startedAt);
  const minutes = Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`;
}

function formatFocusDuration(seconds: number, startedAt: string | null, now = Date.now()) {
  const activeSeconds = startedAt ? Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000)) : 0;
  const totalMinutes = Math.floor((seconds + activeSeconds) / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function formatFocusClock(seconds: number, startedAt: string | null, now = Date.now()) {
  const activeSeconds = startedAt ? Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000)) : 0;
  const totalSeconds = seconds + activeSeconds;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function isDueWithinUpcomingWeek(dueDate: string | null) {
  if (!dueDate) return false;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfWindow = new Date(startOfToday);
  endOfWindow.setDate(endOfWindow.getDate() + 7);

  const due = new Date(dueDate);

  return due >= startOfToday && due < endOfWindow;
}

function mapTask(task: ApiTask): Task {
  return {
    id: task.id,
    title: task.title,
    priority: mapPriority(task.priority),
    team: [task.project.name, task.department, task.sprint].filter(Boolean).join(" • "),
    estimate: `${task.estimatedHours}h`,
    logged: formatActualDuration(task.startedAt, task.completedAt),
    start: formatDate(task.startDate, "Start"),
    startDate: task.startDate,
    startedAt: task.startedAt,
    completedAt: task.completedAt,
    focusTimeSeconds: task.focusTimeSeconds,
    focusStartedAt: task.focusStartedAt,
    due: formatDueDate(task.dueDate),
    dueDate: task.dueDate,
    status: mapStatus(task.status),
    reviewComment: task.reviewComment,
    description: task.description,
    complexity: task.complexity,
    endDate: task.endDate,
    section: mapSection(task),
  };
}

function formatTaskDetailDate(value: string | null) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function formatTaskDetailDateTime(value: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";
  return date.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

const Icon = ({ children }: { children: ReactNode }) => (
  <span className="material-symbols-outlined" aria-hidden="true">{children}</span>
);

function TaskCard({
  task,
  onStartTask,
  onCompleteTask,
  onReviewTask,
  onPauseTask,
  onSelectTask,
}: {
  task: Task;
  onStartTask: (task: Task) => void;
  onCompleteTask: (task: Task) => void;
  onReviewTask: (task: Task) => void;
  onSelectTask: (task: Task) => void;
  onPauseTask: (task: Task) => void;
}) {
  const critical = task.section === "today" && task.priority === "High";
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const focusActive = task.status === "In Progress" && task.focusStartedAt !== null;
  const focusPaused = task.status === "Paused";

  useEffect(() => {
    if (!focusActive) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [focusActive]);

  return (
    <article
      className={`employee-task-card${critical ? " is-critical" : ""}`}
      onClick={() => onSelectTask(task)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onSelectTask(task);
      }}
      role="button"
      tabIndex={0}
    >
      {critical && <span className="employee-task-accent" />}
      <div className="employee-task-row">
        <div className="employee-task-leading">
          <div className="employee-task-details">
            <div className="employee-task-title-row">
              <h3>{task.title}</h3>
              <span className={`employee-task-priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
            </div>
            <div className="employee-task-meta">
              <span><Icon>folder</Icon>{task.team}</span>
              <span className="employee-task-meta-separator">·</span>
              <span><Icon>schedule</Icon>Estimated: {task.estimate}{task.logged ? ` · Logged: ${task.logged}` : ""}</span>
              {task.start && <span>{task.start}</span>}
              {task.startedAt && <span>Started {formatDate(task.startedAt, "")}</span>}
              <span className={focusActive ? "employee-task-focus-status active" : focusPaused ? "employee-task-focus-status paused" : "employee-task-focus-status"}>
                <Icon>{focusActive ? "center_focus_strong" : focusPaused ? "pause_circle" : "timer"}</Icon>
                {focusActive ? "Focus mode active" : focusPaused ? "Focus paused" : `Focus logged: ${formatFocusDuration(task.focusTimeSeconds, null)}`}
                {(focusActive || focusPaused) && ` · ${formatFocusClock(task.focusTimeSeconds, focusActive ? task.focusStartedAt : null, now)}`}
              </span>
              {task.completedAt && <span>Completed {formatDate(task.completedAt, "")}</span>}
              {task.due && <span className="employee-task-due">{task.due}</span>}
            </div>
          </div>
        </div>
        <div className="employee-task-actions">
          <div className="employee-task-options" onClick={(event) => event.stopPropagation()}>
            <button className="employee-task-more" type="button" aria-label={`Options for ${task.title}`} aria-expanded={optionsOpen} onClick={() => setOptionsOpen((open) => !open)}>
                <Icon>more_vert</Icon>
            </button>
            {optionsOpen && (
              <div className="employee-task-options-menu" role="menu">
                  {task.status !== "Under Review" && task.status !== "Completed" && <button type="button" role="menuitem" onClick={() => {
                      setOptionsOpen(false);
                      if (task.status === "Backlog" || task.status === "Paused") onStartTask(task);
                      else onCompleteTask(task);
                    }}>
                      <Icon>{task.status === "Backlog" ? "play_arrow" : task.status === "Paused" ? "play_arrow" : "check_circle"}</Icon>
                      {task.status === "Backlog" ? "Start task" : task.status === "Paused" ? "Resume task" : "Task done"}
                    </button>}
                  {task.status === "In Progress" && <button type="button" role="menuitem" onClick={() => {
                    setOptionsOpen(false);
                    onPauseTask(task);
                  }}><Icon>pause</Icon>Pause task</button>}
                  <button type="button" role="menuitem" onClick={() => {
                    setOptionsOpen(false);
                    onReviewTask(task);
                  }}>
                    <Icon>rate_review</Icon>
                    Mark for review
                  </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {task.blocker && <div className="employee-task-ai-alert"><div><Icon>verified</Icon><strong>AI sync alert:</strong><span>Dependency blocker resolved by DevOps (PR #312 merged)</span></div><b>Ready for QA</b></div>}
      {task.progress !== undefined && <div className="employee-task-progress"><div><span>Progress</span><b>{task.progress}%</b></div><div className="employee-task-progress-track"><i style={{ width: `${task.progress}%` }} /></div></div>}
    </article>
  );
}

export function EmployeeTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("All");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<Priority | "All">("All");
  const [notice, setNotice] = useState("");
  const [taskToStart, setTaskToStart] = useState<Task | null>(null);
  const [taskToComplete, setTaskToComplete] = useState<Task | null>(null);
  const [taskToReview, setTaskToReview] = useState<Task | null>(null);
  const [reviewComment, setReviewComment] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!selectedTask) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedTask(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTask]);

  useEffect(() => {
    let active = true;
    let socket: WebSocket | undefined;
    let reconnectTimer: number | undefined;

    const loadTasks = async () => {
      try {
        const response = await getTasks<TasksResponse>();
        if (active) setTasks(response.tasks.map(mapTask));
      } catch (requestError) {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "Unable to load your tasks.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadTasks();

    return () => {
      active = false;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      socket?.close();
    };

    function connect() {
      if (!active) return;
      socket = new WebSocket(getTaskWebSocketUrl());
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as { type?: string };
          if (message.type === "tasks.updated") void loadTasks();
        } catch {
          // Ignore malformed socket messages and keep the connection alive.
        }
      };
      socket.onclose = () => {
        if (active) reconnectTimer = window.setTimeout(connect, 3000);
      };
    }

    connect();
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const matchesTab = tab === "All" ? task.status !== "Completed" : task.status === tab;
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    const matchesSearch = `${task.title} ${task.team}`.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesPriority && matchesSearch;
  });

  const startTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task || (task.status !== "Backlog" && task.status !== "Paused")) return;
    try {
      const result = await updateTaskStatus<{ focusTimeSeconds: number; focusStartedAt: string | null }>(id, "IN_PROGRESS");
      setTasks((current) => current.map((item) => (
        item.id === id ? { ...item, status: "In Progress", section: "inProgress", focusTimeSeconds: result.focusTimeSeconds, focusStartedAt: result.focusStartedAt } : item
      )));
      setNotice(task.status === "Paused" ? "Task resumed" : "Task started");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to start task.");
    }
  };

  const pauseTask = async (task: Task) => {
    try {
      const result = await updateTaskStatus<{ focusTimeSeconds: number; focusStartedAt: string | null }>(task.id, "PAUSED");
      setTasks((current) => current.map((item) => (
        item.id === task.id
          ? { ...item, status: "Paused", focusTimeSeconds: result.focusTimeSeconds, focusStartedAt: result.focusStartedAt }
          : item
      )));
      setNotice("Task paused");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to pause task.");
    }
  };

  const completeTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const nextStatus = task.status === "Completed" ? "IN_PROGRESS" : "DONE";
    try {
      const result = await updateTaskStatus<{ focusTimeSeconds: number; focusStartedAt: string | null; completedAt: string | null }>(id, nextStatus);
      setTasks((current) => current.map((item) => (
        item.id === id
          ? { ...item, status: nextStatus === "DONE" ? "Completed" : "In Progress", section: nextStatus === "DONE" ? item.section : (item.dueDate && new Date(item.dueDate).toDateString() === new Date().toDateString() ? "today" : "week"), focusTimeSeconds: result.focusTimeSeconds, focusStartedAt: result.focusStartedAt, completedAt: result.completedAt }
          : item
      )));
      setNotice(nextStatus === "DONE" ? "Task marked as completed" : "Task reopened");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update task.");
    }
  };

  const markForReview = async (task: Task) => {
    const apiStatus = "UNDER_REVIEW" as const;
    try {
      await updateTaskStatus(task.id, apiStatus, reviewComment);
      setTasks((current) => current.map((item) => (
        item.id === task.id
          ? {
              ...item,
              status: "Under Review",
              reviewComment,
              section: "week",
            }
          : item
      )));
      setNotice("Task marked for review");
      setTaskToReview(null);
      setReviewComment("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update task.");
    }
  };

  const openReview = (task: Task) => {
    setReviewComment(task.reviewComment ?? "");
    setTaskToReview(task);
  };

  const createTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    setTasks((current) => [...current, {
      id: String(Date.now()),
      title: newTitle.trim(),
      priority: "Medium",
      team: "Core App Squad",
      estimate: "2h",
      startedAt: null,
      completedAt: null,
      focusTimeSeconds: 0,
      focusStartedAt: null,
      startDate: null,
      reviewComment: null,
      dueDate: null,
      description: null,
      complexity: 3,
      endDate: null,
      status: "Backlog",
      section: "backlog",
    }]);
    setNewTitle("");
    setCreateOpen(false);
    setTab("All");
    setNotice("Task added to backlog");
  };

  function renderSection(title: string, section: TaskSection, items: Task[]) {
    return (
      <section className="employee-task-section" key={section}>
        <div className="employee-task-section-heading"><div><i className={section} />{title}</div><span>{items.length} {items.length === 1 ? "item" : "items"}</span></div>
        {items.length > 0 ? items.map((task) => (
          <TaskCard key={task.id} task={task} onStartTask={setTaskToStart} onCompleteTask={setTaskToComplete} onReviewTask={openReview} onSelectTask={setSelectedTask} onPauseTask={pauseTask} />
        )) : <div className="employee-task-empty">No tasks in this section.</div>}
      </section>
    );
  }

  const inProgressCount = tasks.filter((task) => task.status === "In Progress").length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;
  const reviewCount = tasks.filter((task) => task.status === "Under Review").length;
  const backlogCount = tasks.filter((task) => task.status === "Backlog").length;
  const dueTodayCount = tasks.filter((task) => task.section === "today").length;
  const upcomingDeadlines = tasks.filter((task) => task.status !== "Completed" && isDueWithinUpcomingWeek(task.dueDate));
  const upcomingDeadlineCount = upcomingDeadlines.length;
  const highRiskCount = upcomingDeadlines.filter((task) => task.priority === "High").length;
  const effortRemaining = tasks
    .filter((task) => task.status !== "Completed")
    .reduce((total, task) => total + Number.parseFloat(task.estimate), 0);
  const effortProgress = Math.min(Math.round((effortRemaining / 40) * 100), 100);
  const tabOptions: { value: Tab; label: string; count?: number }[] = [
    { value: "All", label: "All", count: tasks.filter((task) => task.status !== "Completed").length },
    { value: "In Progress", label: "In Progress", count: inProgressCount },
    { value: "Under Review", label: "Under Review", count: reviewCount },
    { value: "Completed", label: "Completed", count: completedCount },
    { value: "Backlog", label: "Backlog", count: backlogCount },
  ];

  return (
    <div className="pf-burnout-page pf-employee-tasks">
      <EmployeeSidebar active="tasks" />
      <div className="pf-burnout-wrapper">
        <AppNavbar active="dashboard" role="employee" />
        <main className="pf-burnout-main pf-employee-tasks-main">
          <div className="employee-tasks-content">
            <section className="employee-tasks-heading">
              <div>
                <h1>My Tasks</h1>
                <p>Track sprint deliverables, prioritize daily work, and monitor estimated completion.</p>
              </div>
              <div className="employee-tasks-actions">
                <div className="employee-filter-wrap">
                  <button className="employee-task-button secondary" type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((open) => !open)}><Icon>tune</Icon>Filter &amp; Sort</button>
                  {filterOpen && <div className="employee-filter-popover"><label htmlFor="task-priority">Priority</label><select id="task-priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as Priority | "All")}><option>All</option><option>High</option><option>Medium</option><option>Low</option></select><button type="button" onClick={() => { setPriorityFilter("All"); setFilterOpen(false); }}>Reset filters</button></div>}
                </div>
              </div>
            </section>

            {loading && <div className="employee-task-empty">Loading your tasks...</div>}
            {error && <div className="employee-task-notice" role="alert">{error}</div>}
            {notice && <div className="employee-task-notice" role="status">{notice}<button type="button" aria-label="Dismiss" onClick={() => setNotice("")}>×</button></div>}

            <section className="employee-task-kpis" aria-label="Task summary">
              <article className="employee-task-kpi"><div className="employee-kpi-top">Tasks in progress<span className="employee-kpi-icon green"><Icon>pending_actions</Icon></span></div><div className="employee-kpi-number"><b>{inProgressCount}</b><span className="green-text">Active now</span></div><div className="employee-kpi-track"><i className="green-fill" style={{ width: `${Math.min(inProgressCount * 20, 100)}%` }} /></div><p>{dueTodayCount} due today, {upcomingDeadlineCount} upcoming</p></article>
              <article className="employee-task-kpi"><div className="employee-kpi-top">Completed this sprint<span className="employee-kpi-icon mint"><Icon>task_alt</Icon></span></div><div className="employee-kpi-number"><b>{completedCount}</b><span className="mint-text">{completedCount ? "Completed" : "No completions"}</span></div><div className="employee-kpi-track"><i className="mint-fill" style={{ width: `${Math.min(completedCount * 20, 100)}%` }} /></div><p>{tasks.length} total tasks tracked</p></article>
              <article className="employee-task-kpi"><div className="employee-kpi-top">Upcoming deadlines<span className="employee-kpi-icon red"><Icon>crisis_alert</Icon></span></div><div className="employee-kpi-number"><b>{upcomingDeadlineCount}</b><span className="red-text">{highRiskCount} high risk</span></div><div className="employee-kpi-track"><i className="red-fill" style={{ width: `${Math.min(upcomingDeadlineCount * 20, 100)}%` }} /></div><p className="red-text">Live task schedule</p></article>
              <article className="employee-task-kpi"><div className="employee-kpi-top">Effort remaining<span className="employee-kpi-icon blue"><Icon>timelapse</Icon></span></div><div className="employee-kpi-number"><b>{effortRemaining}<small>h</small></b><span className="blue-text">{effortRemaining <= 32 ? "Healthy" : "High load"}</span></div><div className="employee-kpi-track"><i className="blue-fill" style={{ width: `${effortProgress}%` }} /></div><p>Estimated active workload</p></article>
            </section>

            <section className="employee-task-layout">
              <div className="employee-task-workspace">
                <div className="employee-task-filterbar">
                  <div className="employee-task-tabs" role="tablist" aria-label="Filter tasks by status">
                    {tabOptions.map((option) => <button key={option.value} type="button" role="tab" aria-selected={tab === option.value} className={tab === option.value ? "active" : ""} onClick={() => setTab(option.value)}>{option.label}{option.count !== undefined && <span>{option.count}</span>}</button>)}
                  </div>
                  <label className="employee-task-search"><Icon>search</Icon><input aria-label="Search tasks" placeholder="Search tasks, teams..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
                </div>
                {tab === "Completed" ? (
                  <section className="employee-task-section"><div className="employee-task-section-heading"><div><i className="completed" />COMPLETED TASKS</div><span>{filteredTasks.length} {filteredTasks.length === 1 ? "item" : "items"}</span></div>{filteredTasks.length ? filteredTasks.map((task) => <TaskCard key={task.id} task={task} onStartTask={setTaskToStart} onCompleteTask={setTaskToComplete} onReviewTask={openReview} onSelectTask={setSelectedTask} onPauseTask={pauseTask} />) : <div className="employee-task-empty">No completed tasks match these filters.</div>}</section>
                ) : tab === "Under Review" ? (
                  renderSection("UNDER REVIEW", "week", filteredTasks)
                ) : tab === "Backlog" ? (
                  renderSection("BACKLOG", "backlog", filteredTasks)
                ) : tab === "In Progress" ? (
                  renderSection("IN PROGRESS", "inProgress", filteredTasks.filter((task) => task.section === "inProgress"))
                ) : <>
                  {renderSection("DUE TODAY · HIGH PRIORITY", "today", filteredTasks.filter((task) => task.section === "today"))}
                  {renderSection("THIS WEEK", "week", filteredTasks.filter((task) => task.section === "week"))}
                  {renderSection("IN PROGRESS", "inProgress", filteredTasks.filter((task) => task.section === "inProgress"))}
                  {filteredTasks.some((task) => task.section === "backlog") && renderSection("BACKLOG", "backlog", filteredTasks.filter((task) => task.section === "backlog"))}
                </>}
              </div>

            </section>
          </div>
        </main>
      </div>

      {selectedTask && createPortal(
        <div className="pf-task-detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTask(null); }}>
          <section className="pf-task-detail-dialog" role="dialog" aria-modal="true" aria-labelledby={`employee-task-detail-${selectedTask.id}`}>
            <div className="pf-task-detail-heading">
              <div className="pf-task-detail-title">
                <span className={`pf-allocation-task-dot task-dot-${selectedTask.priority === "High" ? "red" : selectedTask.priority === "Medium" ? "amber" : selectedTask.status === "Completed" ? "green" : "muted"}`} />
                <div>
                  <p>{selectedTask.team}</p>
                  <h2 id={`employee-task-detail-${selectedTask.id}`}>{selectedTask.title}</h2>
                </div>
              </div>
              <button type="button" aria-label="Close task details" onClick={() => setSelectedTask(null)} autoFocus><X /></button>
            </div>
            <div className="pf-task-detail-badges">
              <span className={`pf-task-detail-badge pf-task-detail-status-${selectedTask.status.toLowerCase().replace(/ /g, "-")}`}>{selectedTask.status}</span>
              <span className="pf-task-detail-badge pf-task-detail-priority">{selectedTask.priority} Priority</span>
              <span className="pf-task-detail-badge pf-task-detail-hours">{selectedTask.estimate} estimated</span>
            </div>
            <dl className="pf-task-detail-meta">
              <div><dt>Complexity</dt><dd>{selectedTask.complexity} complexity</dd></div>
              <div><dt>Sprint / department</dt><dd>{selectedTask.team}</dd></div>
              <div><dt>Start date</dt><dd>{formatTaskDetailDate(selectedTask.startDate)}</dd></div>
              <div><dt>Due date</dt><dd>{formatTaskDetailDate(selectedTask.dueDate)}</dd></div>
              <div><dt>Started</dt><dd>{formatTaskDetailDateTime(selectedTask.startedAt)}</dd></div>
              <div><dt>Completed</dt><dd>{formatTaskDetailDateTime(selectedTask.completedAt)}</dd></div>
            </dl>
            <div className="pf-task-detail-description">
              <h3>Description</h3>
              <p>{selectedTask.description || "No description has been added for this task yet."}</p>
            </div>
            <div className="pf-task-detail-footer">
              <div><small>Focus time: </small><strong>{formatFocusDuration(selectedTask.focusTimeSeconds, selectedTask.focusStartedAt)}</strong></div>
              <button type="button" className="pf-task-detail-close" onClick={() => setSelectedTask(null)}>Close</button>
            </div>
          </section>
        </div>,
        document.body,
      )}
      {createOpen && <div className="employee-task-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}>
        <form className="employee-task-modal" onSubmit={createTask}>
          <div className="employee-task-modal-heading"><h2>Create task</h2><button type="button" onClick={() => setCreateOpen(false)} aria-label="Close"><Icon>close</Icon></button></div>
          <label htmlFor="new-task-title">Task title</label><input id="new-task-title" autoFocus required value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Enter a task name..." />
          <p>New tasks are added to your backlog with medium priority.</p>
          <div className="employee-task-modal-actions"><button className="employee-task-button secondary" type="button" onClick={() => setCreateOpen(false)}>Cancel</button><button className="employee-task-button primary" type="submit"><Icon>add</Icon>Create task</button></div>
        </form>
      </div>}
      {taskToStart && <div className="employee-task-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTaskToStart(null); }}>
        <div className="employee-task-confirmation" role="dialog" aria-modal="true" aria-labelledby="start-task-title">
          <div className="employee-task-confirmation-heading">
            <div className="employee-task-confirmation-title">
              <span className="employee-task-confirmation-eyebrow">TASK ACTION</span>
              <h2 id="start-task-title">{taskToStart.title}</h2>
            </div>
            <button className="employee-task-confirmation-close" type="button" onClick={() => setTaskToStart(null)} aria-label="Close">
              <Icon>close</Icon>
            </button>
          </div>
          <div className="employee-task-confirmation-badges">
            <span className="employee-task-confirmation-status"><i />{taskToStart.status === "Paused" ? "Paused" : "Backlog"}</span>
            <span className={`employee-task-priority ${taskToStart.priority.toLowerCase()}`}>{taskToStart.priority} Priority</span>
            <span className="employee-task-confirmation-estimate">{taskToStart.estimate} estimated</span>
          </div>
          <p>Start this task now?</p>
          <div className="employee-task-confirmation-actions">
            <button className="employee-task-button secondary" type="button" onClick={() => setTaskToStart(null)}>No</button>
            <button className="employee-task-button primary" type="button" onClick={() => { void startTask(taskToStart.id); setTaskToStart(null); }}>{taskToStart.status === "Paused" ? "Resume task" : "Start task"}</button>
          </div>
        </div>
      </div>}
      {taskToComplete && <div className="employee-task-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTaskToComplete(null); }}>
        <div className="employee-task-confirmation" role="dialog" aria-modal="true" aria-labelledby="complete-task-title">
          <div className="employee-task-confirmation-heading">
            <div className="employee-task-confirmation-title">
              <span className="employee-task-confirmation-eyebrow">TASK ACTION</span>
              <h2 id="complete-task-title">{taskToComplete.title}</h2>
            </div>
            <button className="employee-task-confirmation-close" type="button" onClick={() => setTaskToComplete(null)} aria-label="Close">
              <Icon>close</Icon>
            </button>
          </div>
          <div className="employee-task-confirmation-badges">
            <span className="employee-task-confirmation-status"><i />In Progress</span>
            <span className={`employee-task-priority ${taskToComplete.priority.toLowerCase()}`}>{taskToComplete.priority} Priority</span>
            <span className="employee-task-confirmation-estimate">{taskToComplete.estimate} estimated</span>
          </div>
          <p>Is the task successfully done?</p>
          <div className="employee-task-confirmation-actions">
            <button className="employee-task-button secondary" type="button" onClick={() => setTaskToComplete(null)}>No</button>
            <button className="employee-task-button primary" type="button" onClick={() => { void completeTask(taskToComplete.id); setTaskToComplete(null); }}>Yes, mark completed</button>
          </div>
        </div>
      </div>}
      {taskToReview && <div className="employee-task-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTaskToReview(null); }}>
        <div className="employee-task-confirmation" role="dialog" aria-modal="true" aria-labelledby="review-task-title">
          <div className="employee-task-confirmation-heading">
            <div className="employee-task-confirmation-title">
              <span className="employee-task-confirmation-eyebrow">TASK ACTION</span>
              <h2 id="review-task-title">{taskToReview.title}</h2>
            </div>
            <button className="employee-task-confirmation-close" type="button" onClick={() => setTaskToReview(null)} aria-label="Close">
              <Icon>close</Icon>
            </button>
          </div>
          <div className="employee-task-confirmation-badges">
            <span className="employee-task-confirmation-status"><i />{taskToReview.status}</span>
            <span className={`employee-task-priority ${taskToReview.priority.toLowerCase()}`}>{taskToReview.priority} Priority</span>
            <span className="employee-task-confirmation-estimate">{taskToReview.estimate} estimated</span>
          </div>
          <p>Mark this task for review?</p>
          <label className="employee-task-confirmation-comment" htmlFor="review-task-comment">Comment <span>(optional)</span></label>
          <textarea id="review-task-comment" value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="Add a comment for the reviewer..." maxLength={2000} rows={4} />
          <div className="employee-task-confirmation-actions">
            <button className="employee-task-button secondary" type="button" onClick={() => setTaskToReview(null)}>No</button>
            <button className="employee-task-button primary" type="button" onClick={() => { void markForReview(taskToReview); }}>Mark for review</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
