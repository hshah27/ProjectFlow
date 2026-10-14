import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AppNavbar } from "../components/AppNavbar";
import { EmployeeSidebar } from "./EmployeeDashboard";
import "./EmployeeTasks.css";

type Status = "In Progress" | "Under Review" | "Completed" | "Backlog";
type TaskSection = "today" | "week" | "backlog";
type Priority = "High" | "Medium" | "Low";
type Task = {
  id: number;
  title: string;
  priority: Priority;
  team: string;
  estimate: string;
  logged?: string;
  due?: string;
  status: Status;
  section: TaskSection;
  progress?: number;
  blocker?: boolean;
};

type Tab = "All" | Status;

const initialTasks: Task[] = [
  { id: 1, title: "Update API Endpoint logic for Stripe Webhooks", priority: "High", team: "Core App Squad • Sprint 24", estimate: "4h", logged: "2.5h", status: "In Progress", section: "today", blocker: true },
  { id: 2, title: "Draft technical specs for Auth Flow v2.1", priority: "Medium", team: "Infra Squad • Security", estimate: "3h", logged: "1h", due: "Due Today, 5:00 PM", status: "In Progress", section: "today" },
  { id: 3, title: "Review pull requests from Junior Devs (PR #142, #145)", priority: "Low", team: "Core App Squad • Code Review", estimate: "2h", status: "In Progress", section: "week" },
  { id: 4, title: "Implement responsive table styling in Component Library", priority: "Medium", team: "Design System Migration", estimate: "6h", logged: "4h", status: "In Progress", section: "week", progress: 66 },
  { id: 5, title: "Prepare API integration tests", priority: "Medium", team: "Core App Squad", estimate: "3h", status: "Backlog", section: "backlog" },
];

const recentlyCompleted = [
  { title: "Migrate Redis cache configuration to VPC", date: "Yesterday" },
  { title: "Setup Jest testing harness for timeline calculations", date: "2 days ago" },
];

const Icon = ({ children }: { children: ReactNode }) => (
  <span className="material-symbols-outlined" aria-hidden="true">{children}</span>
);

function TaskCard({
  task,
  onComplete,
  onFocus,
  onMenu,
}: {
  task: Task;
  onComplete: (id: number) => void;
  onFocus: (title: string) => void;
  onMenu: (task: Task) => void;
}) {
  const critical = task.section === "today" && task.priority === "High";

  return (
    <article className={`employee-task-card${critical ? " is-critical" : ""}`}>
      {critical && <span className="employee-task-accent" />}
      <div className="employee-task-row">
        <div className="employee-task-leading">
          <input
            aria-label={`${task.status === "Completed" ? "Reopen" : "Complete"} ${task.title}`}
            type="checkbox"
            checked={task.status === "Completed"}
            onChange={() => onComplete(task.id)}
          />
          <div className="employee-task-details">
            <div className="employee-task-title-row">
              <h3>{task.title}</h3>
              <span className={`employee-task-priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
            </div>
            <div className="employee-task-meta">
              <span><Icon>folder</Icon>{task.team}</span>
              <span className="employee-task-meta-separator">·</span>
              <span><Icon>schedule</Icon>Estimated: {task.estimate}{task.logged ? ` · Logged: ${task.logged}` : ""}</span>
              {task.due && <span className="employee-task-due">{task.due}</span>}
            </div>
          </div>
        </div>
        {critical ? (
          <button className="employee-task-focus" type="button" onClick={() => onFocus(task.title)}><Icon>play_arrow</Icon>Focus</button>
        ) : (
          <button className="employee-task-more" type="button" aria-label={`Change status for ${task.title}`} onClick={() => onMenu(task)}><Icon>more_vert</Icon></button>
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
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [tab, setTab] = useState<Tab>("All");
  const [search, setSearch] = useState("");
  const [completedOpen, setCompletedOpen] = useState(true);
  const [focusTask, setFocusTask] = useState("Update API Endpoint logic");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<Priority | "All">("All");
  const [notice, setNotice] = useState("");

  const filteredTasks = tasks.filter((task) => {
    const matchesTab = tab === "All" ? task.status !== "Completed" : task.status === tab;
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    const matchesSearch = `${task.title} ${task.team}`.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesPriority && matchesSearch;
  });

  const completeTask = (id: number) => setTasks((current) => current.map((task) => (
    task.id === id
      ? { ...task, status: task.status === "Completed" ? "In Progress" : "Completed" }
      : task
  )));

  const toggleReview = (task: Task) => setTasks((current) => current.map((item) => (
    item.id === task.id
      ? { ...item, status: item.status === "Under Review" ? "In Progress" : "Under Review" }
      : item
  )));

  const createTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    setTasks((current) => [...current, {
      id: Date.now(),
      title: newTitle.trim(),
      priority: "Medium",
      team: "Core App Squad",
      estimate: "2h",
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
          <TaskCard key={task.id} task={task} onComplete={completeTask} onFocus={setFocusTask} onMenu={toggleReview} />
        )) : <div className="employee-task-empty">No tasks in this section.</div>}
      </section>
    );
  }

  const inProgressCount = tasks.filter((task) => task.status === "In Progress").length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;
  const reviewCount = tasks.filter((task) => task.status === "Under Review").length;
  const backlogCount = tasks.filter((task) => task.status === "Backlog").length;
  const tabOptions: { value: Tab; label: string; count?: number }[] = [
    { value: "All", label: "All", count: tasks.filter((task) => task.status !== "Completed").length },
    { value: "In Progress", label: "In Progress", count: inProgressCount },
    { value: "Under Review", label: "Under Review", count: reviewCount },
    { value: "Completed", label: "Completed", count: 12 + completedCount },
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
                <div className="employee-sprint-label"><i />SPRINT 24 <span>·</span> ACTIVE WORK SESSION</div>
                <h1>My Tasks</h1>
                <p>Track sprint deliverables, prioritize daily work, and monitor estimated completion.</p>
              </div>
              <div className="employee-tasks-actions">
                <div className="employee-filter-wrap">
                  <button className="employee-task-button secondary" type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((open) => !open)}><Icon>tune</Icon>Filter &amp; Sort</button>
                  {filterOpen && <div className="employee-filter-popover"><label htmlFor="task-priority">Priority</label><select id="task-priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as Priority | "All")}><option>All</option><option>High</option><option>Medium</option><option>Low</option></select><button type="button" onClick={() => { setPriorityFilter("All"); setFilterOpen(false); }}>Reset filters</button></div>}
                </div>
                <button className="employee-task-button primary" type="button" onClick={() => setCreateOpen(true)}><Icon>add</Icon>Create Task</button>
              </div>
            </section>

            {notice && <div className="employee-task-notice" role="status">{notice}<button type="button" aria-label="Dismiss" onClick={() => setNotice("")}>×</button></div>}

            <section className="employee-task-kpis" aria-label="Task summary">
              <article className="employee-task-kpi"><div className="employee-kpi-top">Tasks in progress<span className="employee-kpi-icon green"><Icon>pending_actions</Icon></span></div><div className="employee-kpi-number"><b>{inProgressCount}</b><span className="green-text">Active now</span></div><div className="employee-kpi-track"><i className="green-fill" style={{ width: "62%" }} /></div><p>2 due today, 3 upcoming</p></article>
              <article className="employee-task-kpi"><div className="employee-kpi-top">Completed this sprint<span className="employee-kpi-icon mint"><Icon>task_alt</Icon></span></div><div className="employee-kpi-number"><b>{12 + completedCount}</b><span className="mint-text">+3 vs Sprint 23</span></div><div className="employee-kpi-track"><i className="mint-fill" style={{ width: "85%" }} /></div><p>85% on-time completion rate</p></article>
              <article className="employee-task-kpi"><div className="employee-kpi-top">Upcoming deadlines<span className="employee-kpi-icon red"><Icon>crisis_alert</Icon></span></div><div className="employee-kpi-number"><b>3</b><span className="red-text">1 high risk</span></div><div className="employee-kpi-track"><i className="red-fill" style={{ width: "45%" }} /></div><p className="red-text">Critical: Stripe Webhooks API</p></article>
              <article className="employee-task-kpi"><div className="employee-kpi-top">Effort remaining<span className="employee-kpi-icon blue"><Icon>timelapse</Icon></span></div><div className="employee-kpi-number"><b>18.5<small>h</small></b><span className="blue-text">Healthy</span></div><div className="employee-kpi-track"><i className="blue-fill" style={{ width: "72%" }} /></div><p>Capacity: 32h / 40h this week</p></article>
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
                  <section className="employee-task-section"><div className="employee-task-section-heading"><div><i className="completed" />COMPLETED TASKS</div><span>{filteredTasks.length} {filteredTasks.length === 1 ? "item" : "items"}</span></div>{filteredTasks.length ? filteredTasks.map((task) => <TaskCard key={task.id} task={task} onComplete={completeTask} onFocus={setFocusTask} onMenu={toggleReview} />) : <div className="employee-task-empty">No completed tasks match these filters.</div>}</section>
                ) : <>
                  {renderSection("DUE TODAY · HIGH PRIORITY", "today", filteredTasks.filter((task) => task.section === "today"))}
                  {renderSection("THIS WEEK · IN PROGRESS", "week", filteredTasks.filter((task) => task.section === "week"))}
                  {filteredTasks.some((task) => task.section === "backlog") && renderSection("BACKLOG", "backlog", filteredTasks.filter((task) => task.section === "backlog"))}
                </>}
                <section className="employee-completed-panel">
                  <button className="employee-completed-toggle" type="button" aria-expanded={completedOpen} onClick={() => setCompletedOpen((open) => !open)}><span><Icon>check_circle</Icon><b>Completed recently</b><small>12</small></span><Icon>{completedOpen ? "expand_less" : "expand_more"}</Icon></button>
                  {completedOpen && <div className="employee-completed-list">{recentlyCompleted.map((task) => <div className="employee-completed-item" key={task.title}><span><Icon>done</Icon><s>{task.title}</s></span><time>{task.date}</time></div>)}</div>}
                </section>
              </div>

              <aside className="employee-task-insights">
                <FocusTimer focusTask={focusTask} onLog={(timer) => setNotice(`Logged ${timer} for ${focusTask}`)} />
                <section className="employee-task-widget">
                  <div className="employee-widget-heading"><span>Milestones</span><button type="button" onClick={() => setNotice("Roadmap view is not available yet.")}>View roadmap <b>→</b></button></div>
                  <div className="employee-task-milestones">
                    <div className="employee-task-milestone"><i className="red"><Icon>flag</Icon></i><div><div><b>Sprint 24 Code Freeze</b><strong className="red-text">2 days</strong></div><p>Branch cut · Regression begins</p></div></div>
                    <div className="employee-task-milestone"><i><Icon>check_box</Icon></i><div><div><b>QA Regression Sign-off</b><strong>5 days</strong></div><p>Staging smoke tests</p></div></div>
                    <div className="employee-task-milestone"><i className="mint"><Icon>rocket_launch</Icon></i><div><div><b>Production Deployment v2.4</b><strong className="green-text">8 days</strong></div><p>Core cluster canary rollout</p></div></div>
                  </div>
                </section>
              </aside>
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
