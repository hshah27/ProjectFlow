import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Download, Plus, X } from "lucide-react";

import { AppNavbar } from "../components/AppNavbar";
import { EmployeeSidebar } from "./EmployeeDashboard";
import { getTasks } from "../services/api";

type Squad = string;
type Tone = "rose" | "amber" | "emerald";
type TimelineTask = {
  title: string;
  squad: Squad;
  owner: string;
  status: string;
  tone: Tone;
  start: number;
  width: number;
  progress: number;
  note?: string;
};
type Milestone = {
  title: string;
  target: string;
  team: Squad;
  probability: string;
  tone: Tone;
};

type TimelineApiTask = {
  id: string;
  title: string;
  department: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  dueDate: string | null;
  project: { name: string };
};

type TimelineTasksResponse = { tasks: TimelineApiTask[] };

const startingMilestones: Milestone[] = [
  { title: "API Contract Freeze", target: "Oct 25", team: "Infra Squad", probability: "82% slip risk", tone: "rose" },
  { title: "Design QA Sign-off", target: "Oct 29", team: "Squad Alpha", probability: "45% slip risk", tone: "amber" },
  { title: "Alpha Staging Deploy", target: "Nov 05", team: "Core App", probability: "12% slip risk", tone: "emerald" },
];
const scales = ["Weeks", "Months", "Sprints"] as const;
const scaleLabels = {
  Weeks: ["Oct 16", "Oct 23", "Oct 30", "Nov 06", "Nov 13", "Nov 20", "Nov 27", "Dec 04"],
  Months: ["Sep 08", "Sep 22", "Oct 06", "Oct 20", "Nov 03", "Nov 17", "Dec 01", "Dec 15"],
  Sprints: ["Sprint 24", "Sprint 25", "Sprint 26", "Sprint 27", "Sprint 28", "Sprint 29", "Sprint 30", "Sprint 31"],
};

export function ProjectTimeline() {
  const [tasks, setTasks] = useState<TimelineTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSquad, setSelectedSquad] = useState("All squads");
  const [scale, setScale] = useState<(typeof scales)[number]>("Weeks");
  const [milestones, setMilestones] = useState(startingMilestones);
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");

  useEffect(() => {
    void getTasks<TimelineTasksResponse>()
      .then((response) => {
        setTasks(response.tasks.map((task, index) => {
          const progress = task.status === "DONE" ? 100 : task.status === "IN_PROGRESS" ? 50 : 0;
          const tone: Tone = task.status === "DONE" ? "emerald" : task.dueDate ? "amber" : "emerald";
          return {
            title: task.title,
            squad: task.project.name,
            owner: task.department ?? "Project team",
            status: task.status === "DONE" ? "Complete" : task.status === "IN_PROGRESS" ? "In progress" : "Backlog",
            tone,
            start: (index * 9) % 35,
            width: Math.max(25, 65 - index * 4),
            progress,
            note: task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : undefined,
          };
        }));
      })
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load timeline data."))
      .finally(() => setLoading(false));
  }, []);

  const squads = useMemo(() => ["All squads", ...Array.from(new Set(tasks.map((task) => task.squad)))], [tasks]);
  const visibleTasks = selectedSquad === "All squads" ? tasks : tasks.filter((task) => task.squad === selectedSquad);
  const completedTasks = tasks.filter((task) => task.progress === 100).length;
  const delayedTasks = tasks.filter((task) => task.tone === "rose").length;
  const onTrackPercent = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  function exportTimeline() {
    const rows = [
      ["Task", "Squad", "Owner", "Status", "Progress"],
      ...visibleTasks.map((task) => [task.title, task.squad, task.owner, task.status, `${task.progress}%`]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "project-timeline.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function addMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!milestoneTitle.trim() || !milestoneDate) return;
    const date = new Date(`${milestoneDate}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    setMilestones((current) => [...current, {
      title: milestoneTitle.trim(), target: date, team: "Squad Alpha", probability: "Not estimated", tone: "emerald",
    }]);
    setMilestoneTitle("");
    setMilestoneDate("");
    setShowMilestoneForm(false);
  }

  return (
    <div className="pf-burnout-page pf-timeline-page">
      <EmployeeSidebar active="timeline" />
      <div className="pf-burnout-wrapper">
        <AppNavbar active="projects" role="employee" />
        <main className="pf-burnout-main pf-timeline-main">
          <section className="pf-timeline-heading">
            <div>
              <p className="pf-timeline-eyebrow">DELIVERY OVERVIEW</p>
              <h1>Project Timeline &amp; Delay Forecast</h1>
              <p className="pf-timeline-description">Track active work, milestones, and delivery risks across your squads.</p>
            </div>
            <div className="pf-timeline-actions">
              <button className="pf-timeline-button pf-timeline-button-muted" type="button" onClick={exportTimeline}><Download aria-hidden="true" /> Export timeline</button>
              <button className="pf-timeline-button pf-timeline-button-primary" type="button" onClick={() => setShowMilestoneForm(true)}><Plus aria-hidden="true" /> Add milestone</button>
            </div>
          </section>

          {loading && <p className="pf-timeline-empty">Loading live task timeline...</p>}
          {error && <p className="pf-timeline-empty">{error}</p>}

          <section className="pf-timeline-metrics" aria-label="Delivery metrics">
            <article className="pf-timeline-metric"><span>Overall on track</span><div><strong>{onTrackPercent}%</strong><small>{completedTasks} of {tasks.length} tasks complete</small></div><div className="pf-timeline-meter"><i className="tone-emerald" style={{ width: `${onTrackPercent}%` }} /></div><p>{completedTasks} complete, {tasks.length - completedTasks} remaining</p></article>
            <article className="pf-timeline-metric"><span>Predicted delays</span><div><strong>{delayedTasks}</strong><small>tasks impacted</small></div><div className="pf-timeline-meter"><i className="tone-rose" style={{ width: `${tasks.length ? Math.round((delayedTasks / tasks.length) * 100) : 0}%` }} /></div><p className="text-rose">Based on due-date signals</p></article>
            <article className="pf-timeline-metric"><span>Critical bottleneck</span><div><strong className="metric-project-name">{tasks.find((task) => task.tone === "amber")?.title ?? "No active bottleneck"}</strong></div><div className="pf-timeline-meter"><i className="tone-amber" style={{ width: tasks.some((task) => task.tone === "amber") ? "85%" : "0%" }} /></div><p className="text-amber">Live task risk signal</p></article>
            <article className="pf-timeline-metric"><span>Schedule confidence</span><div><strong>{tasks.length ? `${Math.max(0, 100 - delayedTasks * 10)}%` : "0%"}</strong><small>forecast stability</small></div><div className="pf-timeline-meter"><i className="tone-blue" style={{ width: `${tasks.length ? Math.max(0, 100 - delayedTasks * 10) : 0}%` }} /></div><p>Calculated from current task data</p></article>
          </section>

          <section className="pf-timeline-content">
            <article className="pf-timeline-board">
              <div className="pf-timeline-board-toolbar">
                <div className="pf-timeline-filters" aria-label="Filter by squad">
                  {squads.map((squad) => <button key={squad} type="button" className={selectedSquad === squad ? "is-selected" : ""} aria-pressed={selectedSquad === squad} onClick={() => setSelectedSquad(squad)}>{squad}</button>)}
                </div>
                <div className="pf-timeline-scale" aria-label="Timeline scale">
                  {scales.map((option) => <button key={option} type="button" className={scale === option ? "is-selected" : ""} aria-pressed={scale === option} onClick={() => setScale(option)}>{option}</button>)}
                </div>
              </div>
              <div className="pf-timeline-legend"><span><i className="legend-ontrack" />On schedule</span><span><i className="legend-delay" />Predicted delay</span><span><i className="legend-baseline" />Baseline progress</span><span><i className="legend-milestone" />Milestone</span></div>
              <div className="pf-timeline-scroll"><div className="pf-timeline-chart">
                <div className="pf-timeline-dates">{scaleLabels[scale].map((label, index) => <span key={label} className={index === 3 && scale === "Weeks" ? "is-current" : ""}>{label}{index === 3 && scale === "Weeks" && <i aria-label="Today" />}</span>)}</div>
                <div className="pf-timeline-rows"><div className="pf-timeline-today"><span>Today</span></div>
                  {visibleTasks.map((task) => <div className={`pf-timeline-task tone-${task.tone}`} key={task.title}>
                    <div className="pf-timeline-task-heading"><div><strong>{task.title}</strong><span>{task.squad} <b>·</b> {task.owner}</span></div><span className="pf-timeline-status">{task.status}</span></div>
                    <div className="pf-timeline-track"><div className="pf-timeline-baseline" style={{ left: `${task.start}%`, width: `${task.width}%` }}><span>{task.progress}% complete</span></div>{task.tone !== "emerald" && <div className="pf-timeline-slip" style={{ left: `${task.start + task.width}%`, width: "16%" }}>{task.tone === "rose" ? "+9 days" : "+8 days"}</div>}{task.tone === "emerald" && <span className="pf-timeline-diamond" style={{ left: `${Math.min(task.start + task.width, 94)}%` }} aria-label="Milestone" />}</div>
                    {task.note && <p className="pf-timeline-task-note">{task.note}</p>}
                  </div>)}
                  {visibleTasks.length === 0 && <p className="pf-timeline-empty">No timeline items for this squad.</p>}
                </div>
              </div></div>
            </article>

            <aside className="pf-timeline-aside">
              <article className="pf-timeline-risk-panel">
                <div className="pf-timeline-panel-heading"><div><span className="risk-pulse" /><h2>Delivery risk signals</h2></div><span className="pf-timeline-live">LIVE</span></div>
                <div className="pf-timeline-risk-list">
                  <section className="risk-card risk-rose"><div className="risk-card-heading"><div><h3>Stripe Webhooks API</h3><strong>+9 days predicted</strong></div><span>High risk</span></div><p>Capacity is above plan and rate-limit issues remain unassigned.</p><button type="button" onClick={() => setSelectedSquad("Infra Squad")}>View Infra Squad work</button></section>
                  <section className="risk-card risk-amber"><div className="risk-card-heading"><div><h3>Auth Flow V2 Refactor</h3><strong>+8 days cascade risk</strong></div><span>Med risk</span></div><p>Waiting on Stripe webhook contracts may put the next demo at risk.</p><button type="button" onClick={() => setSelectedSquad("Core App")}>View Core App work</button></section>
                </div>
                <div className="pf-timeline-accuracy"><span>Forecast model confidence</span><strong>94.2%</strong></div>
              </article>
              <article className="pf-timeline-milestone-panel">
                <div className="pf-timeline-panel-heading"><div><CalendarDays aria-hidden="true" /><h2>Milestone watchlist</h2></div><span>Next 14 days</span></div>
                <div className="pf-timeline-milestones">{milestones.map((milestone) => <div className="pf-timeline-milestone" key={`${milestone.title}-${milestone.target}`}><div className={`milestone-dot tone-${milestone.tone}`} /><div className="milestone-copy"><strong>{milestone.title}</strong><span>{milestone.target} <b>·</b> {milestone.team}</span></div><span className={`milestone-risk tone-${milestone.tone}`}>{milestone.probability}</span></div>)}</div>
                <button className="pf-timeline-add-link" type="button" onClick={() => setShowMilestoneForm(true)}><Plus aria-hidden="true" /> Add a milestone</button>
              </article>
            </aside>
          </section>
        </main>
      </div>

      {showMilestoneForm && <div className="pf-timeline-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowMilestoneForm(false); }}>
        <section className="pf-timeline-dialog" role="dialog" aria-modal="true" aria-labelledby="milestone-dialog-title">
          <div className="pf-timeline-dialog-heading"><div><p>PROJECT SCHEDULE</p><h2 id="milestone-dialog-title">Add milestone</h2></div><button type="button" aria-label="Close" onClick={() => setShowMilestoneForm(false)}><X /></button></div>
          <form onSubmit={addMilestone}><label>Milestone name<input autoFocus required value={milestoneTitle} onChange={(event) => setMilestoneTitle(event.target.value)} placeholder="e.g. Beta release" /></label><label>Target date<input required type="date" value={milestoneDate} onChange={(event) => setMilestoneDate(event.target.value)} /></label><div className="pf-timeline-dialog-actions"><button type="button" onClick={() => setShowMilestoneForm(false)}>Cancel</button><button className="pf-timeline-button pf-timeline-button-primary" type="submit"><Plus aria-hidden="true" /> Add milestone</button></div></form>
        </section>
      </div>}
    </div>
  );
}
