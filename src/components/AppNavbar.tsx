import { Bell, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getNotifications, getStoredUser, type NotificationItem } from '../services/api';
import { Brand } from './Brand';

type NavbarTab = 'dashboard' | 'projects' | 'team' | 'reports';
type NavbarRole = 'employee' | 'manager';

type AppNavbarProps = {
  active?: NavbarTab;
  role?: NavbarRole;
};

export function AppNavbar({ active, role }: AppNavbarProps) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const user = getStoredUser<{ fullName?: string; role?: string }>();
  const userName = user?.fullName?.trim() || 'User';
  const resolvedRole = role ?? (
    user?.role?.toLowerCase() === 'employee' ? 'employee' : 'manager'
  );
  const dashboardPath = resolvedRole === 'employee'
    ? '/employee-dashboard'
    : '/manager-dashboard';

  useEffect(() => {
    let active = true;

    const loadNotifications = () => {
      void getNotifications()
        .then((response) => {
          if (active) setNotifications(response.notifications);
        })
        .catch((error: unknown) => {
          console.error('Unable to load notifications.', error);
        });
    };

    loadNotifications();
    const refreshTimer = window.setInterval(loadNotifications, 10000);

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  const routes: Record<NavbarTab, string> = {
    dashboard: dashboardPath,
    projects: resolvedRole === 'employee' ? '/employee/project-timeline' : '/manager/projects',
    team: resolvedRole === 'employee' ? '/employee-dashboard' : '/manager/team-workload',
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
        <div className="pf-allocation-notification-wrap">
          <button
            type="button"
            className="pf-allocation-icon-button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
          >
          <Bell />
            {notifications.some((notification) => !notification.readAt) && <span className="pf-allocation-notification-dot" />}
          </button>
          {notificationsOpen && (
            <div className="pf-allocation-notification-popover" role="status">
              <strong>Notifications</strong>
              {notifications.length ? notifications.map((notification) => (
                <div key={notification.id} className="pf-allocation-notification-item">
                  <p>{notification.message}</p>
                  {notification.type.startsWith("TASK_MARKED_FOR_REVIEW:") && (
                    <button
                      type="button"
                      className="pf-allocation-notification-action"
                      onClick={() => { setNotificationsOpen(false); navigate("/manager/review-tasks"); }}
                    >
                      Review task
                    </button>
                  )}
                </div>
              )) : <p>No notifications.</p>}
            </div>
          )}
        </div>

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
