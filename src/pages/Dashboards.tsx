import {
  Archive,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckSquare,
  CircleHelp,
  Download,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Brand } from '../components/Brand';

type Role = 'employee' | 'manager';

const navItems = [
  ['Overview', LayoutDashboard],
  ['My Tasks', CheckSquare],
  ['Project Timeline', TrendingUp],
  ['Team Workload', Users],
  ['Archive', Archive],
] as const;

function Sidebar({ role }: { role: Role }) {
  const nav = useNavigate();

  return (
    <aside className="sidebar">
      <Brand manager={role === 'manager'} />

      {role === 'employee' && <small>Enterprise Edition</small>}

      <nav>
        {navItems.map(([label, Icon], index) => (
          <button
            className={index === 0 ? 'selected' : ''}
            key={label}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {role === 'employee' && (
          <button>
            <CircleHelp />
            Help Center
          </button>
        )}

        <button onClick={() => nav(`/${role}/login`)}>
          <LogOut />
          Logout
        </button>

        {role === 'manager' && (
          <button className="new-project">
            <Plus />
            New Project
          </button>
        )}
      </div>
    </aside>
  );
}

function getUserName() {
  try {
    const user = JSON.parse(
      localStorage.getItem('projectflow_user') ?? '{}'
    ) as {
      fullName?: string;
    };

    return user.fullName?.trim() || 'User';
  } catch {
    return 'User';
  }
}

function Topbar({ userName }: { userName: string }) {
  return (
    <header className="topbar">
      <strong>ProjectFlow</strong>

      <nav>
        <button>Dashboard</button>
        <button>Projects</button>
        <button>Team</button>
        <button>Reports</button>
      </nav>

      <div>
        <Bell />
        <Settings />

        <span className="avatar">
          {userName.charAt(0).toUpperCase()}
        </span>
      </div>
    </header>
  );
}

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

export function Dashboard({ role }: { role: Role }) {
  const userName = getUserName();

  return (
    <main className="dashboard-shell">
      <Sidebar role={role} />

      <section className="dashboard-area">
        <Topbar userName={userName} />

        <div className="dashboard-content">
          {role === 'manager' ? (
            <ManagerContent />
          ) : (
            <EmployeeContent userName={userName} />
          )}
        </div>
      </section>
    </main>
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

function EmployeeContent({
  userName,
}: {
  userName: string;
}) {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Welcome back, {userName}</h1>

          <p className="page-subtitle">
            Here's your personal workspace overview.
          </p>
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
              'Update API Endpoint logic',
              'Draft technical specs for v2.1',
              'Review pull requests from Junior Devs',
            ].map((task, index) => (
              <p key={task}>
                <input type="checkbox" />

                <span>
                  {task}

                  <small>
                    {index ? 'Tomorrow' : 'Due Today'}
                  </small>
                </span>

                <em>
                  {['High', 'Medium', 'Low'][index]}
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