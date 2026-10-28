import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AppNavbar } from "../components/AppNavbar";
import { EmployeeSidebar } from "./EmployeeDashboard";
import { getTasks, updateTaskStatus } from "../services/api";

type Status = "In Progress" | "Under Review" | "Completed" | "Backlog";
type TaskSection = "today" | "week" | "backlog";
type Priority = "High" | "Medium" | "Low";
type Task = {
  id: string;
  title: string;
  priority: Priority;
  team: string;
  estimate: string;
  logged?: string;
  start?: string;
  due?: string;
  dueDate: string | null;
  status: Status;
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
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: number;
  estimatedHours: number;
  startDate: string | null;
  dueDate: string | null;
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
  if (status === "IN_PROGRESS") return "In Progress";
  return "Backlog";
}

function mapSection(task: ApiTask): TaskSection {
  if (task.status === "TODO") return "backlog";

  if (task.dueDate && new Date(task.dueDate).toDateString() === new Date().toDateString()) {
    return "today";
  }

  return "week";
}

function formatDate(dateString: string | null, prefix: string) {
  if (!dateString) return undefined;

  return `${prefix} ${new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(dateString))}`;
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
    start: formatDate(task.startDate, "Start"),
    due: formatDueDate(task.dueDate),
    dueDate: task.dueDate,
    status: mapStatus(task.status),
    section: mapSection(task),
  };
}

const Icon = ({ children }: { children: ReactNode }) => (
  <span className="material-symbols-outlined" aria-hidden="true">{children}</span>
);

function TaskCard({
  task,
  onFocus,
}: {
  task: Task;
  onFocus: (title: string) => void;
}) {
  const critical = task.section === "today" && task.priority === "High";

  return (
    <article className={`employee-task-card${critical ? " is-critical" : ""}`}>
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
              {task.due && <span className="employee-task-due">{task.due}</span>}
            </div>
          </div>
        </div>
        {critical && (
          <button className="employee-task-focus" type="button" onClick={() => onFocus(task.title)}><Icon>play_arrow</Icon>Focus</button>
        )}
      </div>
      {task.blocker && <div className="employee-task-ai-alert"><div><Icon>verified</Icon><strong>AI sync alert:</strong><span>Dependency blocker resolved by DevOps (PR #312 merged)</span></div><b>Ready for QA</b></div>}
      {task.progress !== undefined && <div className="employee-task-progress"><div><span>Progress</span><b>{task.progress}%</b></div><div className="employee-task-progress-track"><i style={{ width: `${task.progress}%` }} /></div></div>}
    </article>
  );
}

function FocusTimer({ focusTask, onLog }: { focusTask: string; onLog: (timer: string) => void }) {
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(5430);

  useEffect(() => {
    if (paused) return;
    const timerId = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timerId);
  }, [paused]);

  const timer = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

  return (
    <section className="employee-task-widget">
      <div className="employee-widget-heading"><span><i />Focus timer</span><small>{paused ? "Paused" : "Active"}</small></div>
      <div className="employee-timer-box"><p>Currently tracking</p><b>{focusTask}</b><strong>{timer}</strong></div>
      <div className="employee-timer-actions"><button className="employee-task-button secondary" type="button" onClick={() => setPaused((value) => !value)}><Icon>{paused ? "play_arrow" : "pause"}</Icon>{paused ? "Resume" : "Pause"}</button><button className="employee-task-button primary" type="button" onClick={() => onLog(timer)}><Icon>check_circle</Icon>Log time</button></div>
      <div className="employee-daily-target"><div><span>Daily target</span><b>5.5h / 8.0h (68%)</b></div><div className="employee-kpi-track"><i className="blue-fill" style={{ width: "68%" }} /></div></div>
    </section>
  );
}

export function EmployeeTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("All");
  const [search, setSearch] = useState("");
  const [completedOpen, setCompletedOpen] = useState(true);
  const [focusTask, setFocusTask] = useState("Update API Endpoint logic");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<Priority | "All">("All");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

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
    };
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const matchesTab = tab === "All" ? task.status !== "Completed" : task.status === tab;
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    const matchesSearch = `${task.title} ${task.team}`.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesPriority && matchesSearch;
  });

  const startTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task || task.status !== "Backlog") return;
    try {
      await updateTaskStatus(id, "IN_PROGRESS");
      setTasks((current) => current.map((item) => (
        item.id === id ? { ...item, status: "In Progress", section: "week" } : item
      )));
      setNotice("Task started");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to start task.");
    }
  };

  const completeTask = async (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const nextStatus = task.status === "Completed" ? "IN_PROGRESS" : "DONE";
    try {
      await updateTaskStatus(id, nextStatus);
      setTasks((current) => current.map((item) => (
        item.id === id
          ? { ...item, status: nextStatus === "DONE" ? "Completed" : "In Progress", section: nextStatus === "DONE" ? item.section : (item.dueDate && new Date(item.dueDate).toDateString() === new Date().toDateString() ? "today" : "week") }
          : item
      )));
      setNotice(nextStatus === "DONE" ? "Task marked as completed" : "Task reopened");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update task.");
    }
  };

  const toggleReview = async (task: Task) => {
    const nextStatus = task.status === "Under Review" ? "IN_PROGRESS" : "IN_PROGRESS";
    // For simplicity, move to In Progress if toggling from review, or keep as review - but API only takes specific statuses
    // We'll move to IN_PROGRESS when toggling from Under Review, and to IN_PROGRESS isn't quite right; 
    // better: if Under Review -> In Progress, else we don't have direct review status in backend enum? 
    // Backend enum is TODO/IN_PROGRESS/DONE. Map accordingly.
    const apiStatus = task.status === "Under Review" ? "IN_PROGRESS" : "IN_PROGRESS";
    try {
      await updateTaskStatus(task.id, apiStatus);
      setTasks((current) => current.map((item) => (
        item.id === task.id
          ? { ...item, status: task.status === "Under Review" ? "In Progress" : "In Progress" }
          : item
      )));
      setNotice(task.status === "Under Review" ? "Moved to In Progress" : "Updated");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update task.");
    }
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
      dueDate: null,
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
          <TaskCard key={task.id} task={task} onFocus={setFocusTask} />
        )) : <div className="employee-task-empty">No tasks in this section.</div>}
      </section>
    );
  }

  const inProgressCount = tasks.filter((task) => task.status === "In Progress").length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;
  const reviewCount = tasks.filter((task) => task.status === "Under Review").length;
  const backlogCount = tasks.filter((task) => task.status === "Backlog").length;
  const completedTasks = tasks.filter((task) => task.status === "Completed");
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
                  <section className="employee-task-section"><div className="employee-task-section-heading"><div><i className="completed" />COMPLETED TASKS</div><span>{filteredTasks.length} {filteredTasks.length === 1 ? "item" : "items"}</span></div>{filteredTasks.length ? filteredTasks.map((task) => <TaskCard key={task.id} task={task} onFocus={setFocusTask} />) : <div className="employee-task-empty">No completed tasks match these filters.</div>}</section>
                ) : <>
                  {renderSection("DUE TODAY · HIGH PRIORITY", "today", filteredTasks.filter((task) => task.section === "today"))}
                  {renderSection("THIS WEEK · IN PROGRESS", "week", filteredTasks.filter((task) => task.section === "week"))}
                  {filteredTasks.some((task) => task.section === "backlog") && renderSection("BACKLOG", "backlog", filteredTasks.filter((task) => task.section === "backlog"))}
                </>}
                <section className="employee-completed-panel">
                  <button className="employee-completed-toggle" type="button" aria-expanded={completedOpen} onClick={() => setCompletedOpen((open) => !open)}><span><Icon>check_circle</Icon><b>Completed recently</b><small>{completedCount}</small></span><Icon>{completedOpen ? "expand_less" : "expand_more"}</Icon></button>
                  {completedOpen && <div className="employee-completed-list">{completedTasks.slice(0, 3).map((task) => <div className="employee-completed-item" key={task.id}><span><Icon>done</Icon><s>{task.title}</s></span><time>Completed</time></div>)}</div>}
                </section>
              </div>

            </section>
          </div>
        </main>
      </div>

      {createOpen && <div className="employee-task-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}>
        <form className="employee-task-modal" onSubmit={createTask}>
          <div className="employee-task-modal-heading"><h2>Create task</h2><button type="button" onClick={() => setCreateOpen(false)} aria-label="Close"><Icon>close</Icon></button></div>
          <label htmlFor="new-task-title">Task title</label><input id="new-task-title" autoFocus required value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Enter a task name..." />
          <p>New tasks are added to your backlog with medium priority.</p>
          <div className="employee-task-modal-actions"><button className="employee-task-button secondary" type="button" onClick={() => setCreateOpen(false)}>Cancel</button><button className="employee-task-button primary" type="submit"><Icon>add</Icon>Create task</button></div>
        </form>
      </div>}
    </div>
  );
}
