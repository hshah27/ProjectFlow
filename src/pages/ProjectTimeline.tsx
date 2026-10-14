import { useState, type FormEvent } from "react";
import { CalendarDays, Download, Plus, X } from "lucide-react";

import { AppNavbar } from "../components/AppNavbar";
import { EmployeeSidebar } from "./EmployeeDashboard";
import "./ProjectTimeline.css";

type Squad = "Squad Alpha" | "Core App" | "Infra Squad" | "Mobile Squad";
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

const tasks: TimelineTask[] = [
  { title: "Checkout Flow Redesign & Handoff", squad: "Squad Alpha", owner: "Alex Rivera", status: "On track", tone: "emerald", start: 0, width: 42, progress: 75 },
  { title: "Stripe Billing Portal & Webhooks", squad: "Infra Squad", owner: "Marcus Vance", status: "+9d predicted slip", tone: "rose", start: 12, width: 38, progress: 48, note: "Blocks Checkout Flow GA" },
  { title: "Auth Flow V2 Refactor & SSO", squad: "Core App", owner: "Jamie Lin", status: "+8d cascade risk", tone: "amber", start: 28, width: 40, progress: 58, note: "Waiting on webhook event signatures" },
  { title: "Design System Migration v2", squad: "Squad Alpha", owner: "Alex R. & Sophia C.", status: "Ahead by 3d", tone: "emerald", start: 0, width: 60, progress: 92 },
  { title: "Mobile App Biometric Login", squad: "Mobile Squad", owner: "Liam K.", status: "On track", tone: "emerald", start: 30, width: 35, progress: 68 },
];

const startingMilestones: Milestone[] = [
  { title: "API Contract Freeze", target: "Oct 25", team: "Infra Squad", probability: "82% slip risk", tone: "rose" },
  { title: "Design QA Sign-off", target: "Oct 29", team: "Squad Alpha", probability: "45% slip risk", tone: "amber" },
  { title: "Alpha Staging Deploy", target: "Nov 05", team: "Core App", probability: "12% slip risk", tone: "emerald" },
];
const squads = ["All squads", "Squad Alpha", "Core App", "Infra Squad", "Mobile Squad"];
const scales = ["Weeks", "Months", "Sprints"] as const;
const scaleLabels = {
  Weeks: ["Oct 16", "Oct 23", "Oct 30", "Nov 06", "Nov 13", "Nov 20", "Nov 27", "Dec 04"],
  Months: ["Sep 08", "Sep 22", "Oct 06", "Oct 20", "Nov 03", "Nov 17", "Dec 01", "Dec 15"],
  Sprints: ["Sprint 24", "Sprint 25", "Sprint 26", "Sprint 27", "Sprint 28", "Sprint 29", "Sprint 30", "Sprint 31"],
};

export function ProjectTimeline() {
  const [selectedSquad, setSelectedSquad] = useState("All squads");
  const [scale, setScale] = useState<(typeof scales)[number]>("Weeks");
  const [milestones, setMilestones] = useState(startingMilestones);
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");
  const visibleTasks = selectedSquad === "All squads" ? tasks : tasks.filter((task) => task.squad === selectedSquad);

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

          <section className="pf-timeline-metrics" aria-label="Delivery metrics">
            <article className="pf-timeline-metric"><span>Overall on track</span><div><strong>78%</strong><small>9 of 12 projects</small></div><div className="pf-timeline-meter"><i className="tone-emerald" style={{ width: "78%" }} /></div><p>9 on track, 3 delayed</p></article>
            <article className="pf-timeline-metric"><span>Predicted delays</span><div><strong>3</strong><small>projects impacted</small></div><div className="pf-timeline-meter"><i className="tone-rose" style={{ width: "65%" }} /></div><p className="text-rose">Action needed · +8d average slip</p></article>
            <article className="pf-timeline-metric"><span>Critical bottleneck</span><div><strong className="metric-project-name">Auth Flow V2</strong></div><div className="pf-timeline-meter"><i className="tone-amber" style={{ width: "85%" }} /></div><p className="text-amber">Blocked by Stripe Webhooks</p></article>
            <article className="pf-timeline-metric"><span>Schedule confidence</span><div><strong>64%</strong><small>forecast stability</small></div><div className="pf-timeline-meter"><i className="tone-blue" style={{ width: "64%" }} /></div><p>Forecast shows moderate variance</p></article>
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
