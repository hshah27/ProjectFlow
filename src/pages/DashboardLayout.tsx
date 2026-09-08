import {
  Archive,
  Bell,
  CheckSquare,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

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
  const location = useLocation();

  return (
    <aside className="sidebar">
      <Brand manager={role === 'manager'} />

      {role === 'employee' && <small>Enterprise Edition</small>}

      <nav>
        {navItems.map(([label, Icon], index) => (
          <button
            className={
              location.pathname === '/manager/task-allocation' &&
              label === 'Team Workload'
                ? 'selected'
                : index === 0 && location.pathname !== '/manager/task-allocation'
                  ? 'selected'
                  : ''
            }
            key={label}
            onClick={() =>
              label === 'Team Workload' && role === 'manager'
                ? nav('/manager/task-allocation')
                : undefined
            }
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

export function getUserName() {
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

export function DashboardLayout({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const userName = getUserName();

  return (
    <main className="dashboard-shell">
      <Sidebar role={role} />

      <section className="dashboard-area">
        <Topbar userName={userName} />

        <div className="dashboard-content">{children}</div>
      </section>
    </main>
  );
}
