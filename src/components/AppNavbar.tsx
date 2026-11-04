import { Bell, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Brand } from './Brand';
import { getStoredUser } from '../services/api';

type NavbarTab = 'dashboard' | 'projects' | 'team' | 'reports';
type NavbarRole = 'employee' | 'manager';

type AppNavbarProps = {
  active?: NavbarTab;
  role?: NavbarRole;
};

export function AppNavbar({ active, role }: AppNavbarProps) {
  const navigate = useNavigate();
  const user = getStoredUser<{ fullName?: string; role?: string }>();
  const userName = user?.fullName?.trim() || 'User';
  const resolvedRole = role ?? (
    user?.role?.toLowerCase() === 'employee' ? 'employee' : 'manager'
  );
  const dashboardPath = resolvedRole === 'employee'
    ? '/employee-dashboard'
    : '/manager-dashboard';

  const routes: Record<NavbarTab, string> = {
    dashboard: dashboardPath,
    projects: resolvedRole === 'employee' ? '/employee/project-timeline' : '/manager/projects',
    team: resolvedRole === 'employee' ? '/employee-dashboard' : '/manager/task-allocation',
    reports: dashboardPath,
  };

  return (
    <header className="pf-allocation-header pf-allocation-animated-header">
      <div className="pf-allocation-header-left">
        <button
          type="button"
          className="pf-allocation-header-brand"
          onClick={() => navigate(dashboardPath)}
          aria-label="Go to dashboard"
        >
          <Brand compact />
        </button>

        <nav className="pf-allocation-header-nav" aria-label="Primary navigation">
          {(['dashboard', 'projects', 'team', 'reports'] as NavbarTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              className={active === tab ? 'pf-allocation-header-nav-active' : ''}
              onClick={() => navigate(routes[tab])}
            >
              {tab[0].toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      <div className="pf-allocation-header-right">
        <button
          type="button"
          className="pf-allocation-icon-button"
          aria-label="Notifications"
        >
          <Bell />
          <span className="pf-allocation-notification-dot" />
        </button>

        <button
          type="button"
          className="pf-allocation-icon-button pf-allocation-settings-button"
          aria-label="Settings"
        >
          <Settings className="pf-allocation-settings-icon" />
        </button>

        <div className="pf-allocation-header-divider" />

        <button
          type="button"
          className="pf-allocation-avatar"
          onClick={() => navigate('/profile')}
          aria-label="Profile"
        >
          {userName.charAt(0).toUpperCase()}
        </button>
      </div>
    </header>
  );
}
