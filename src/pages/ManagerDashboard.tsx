import {
  CalendarDays,
  Download,
} from 'lucide-react';

import { DashboardLayout } from './DashboardLayout';

const Metric = ({
  title,
  value,
  tone = 'green',
}: {
  title: string;
  value: string;
  tone?: string;
}) => (
  <article className={`metric ${tone}`}>
    <small>{title}</small>
    <strong>{value}</strong>
    <div className="mini-progress" />
  </article>
);

export function ManagerDashboard() {
  return (
    <DashboardLayout role="manager">
      <ManagerContent />
    </DashboardLayout>
  );
}

function ManagerContent() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Manager Dashboard</h1>
          <p>
            Here's what's happening across your active projects today.
          </p>
        </div>

        <div>
          <button>
            <CalendarDays />
            Oct 1 - Oct 31, 2023
          </button>

          <button>
            <Download />
            Export Report
          </button>
        </div>
      </div>

      <section className="metrics">
        <Metric
          title="ACTIVE PROJECTS"
          value="12"
        />

        <Metric
          title="ON TRACK"
          value="85%"
        />

        <Metric
          title="OVERDUE TASKS"
          value="4"
          tone="red"
        />

        <Metric
          title="TEAM CAPACITY"
          value="92%"
          tone="blue"
        />
      </section>

      <section className="manager-grid">
        <article className="panel project-progress">
          <h2>⌁ Project Progress</h2>

          <div className="chart-lines">
            <span />
            <span />
          </div>
        </article>

        <article className="panel health">
          <h2>Team Health & Burnout</h2>

          <div className="person">
            <span className="avatar">A</span>
            <b>Alex R.</b>
            <em>HIGH RISK</em>
          </div>

          <div className="person">
            <span className="avatar">J</span>
            <b>Jamie L.</b>
            <em>MED RISK</em>
          </div>
        </article>

        <article className="panel allocation">
          <h2>Task Allocation</h2>

          {[
            'Alex R. (UI/UX)',
            'Jamie L. (Frontend)',
            'Sam T. (Backend)',
          ].map((name, index) => (
            <div
              className="allocation-row"
              key={name}
            >
              <span>{name}</span>

              <b>{12 - index * 5} Tasks</b>

              <i
                style={{
                  width: `${90 - index * 22}%`,
                }}
              />
            </div>
          ))}
        </article>

        <article className="panel deadlines">
          <h2>Upcoming Deadlines</h2>

          {[
            'Q3 Financial Audit Review',
            'Client Presentation Draft',
            'Update Dependencies',
          ].map((task, index) => (
            <p key={task}>
              <b>{index ? 'Oct 12' : 'Today'}</b>
              {task}
            </p>
          ))}
        </article>
      </section>
    </>
  );
}
