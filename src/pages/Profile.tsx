import {
  ArrowLeft,
  Bell,
  Building2,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Shield,
  TrendingUp,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { apiRequest } from '../services/api';
import { Role } from '../types/auth';

type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  department: string | null;
  teamName: string | null;
  departmentProjectId: string | null;
  createdAt: string;
};

type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

type NavItem = {
  label: string;
  path: string;
  icon: React.ComponentType<IconProps>;
};

function getRole(): Role {
  try {
    const user = JSON.parse(
      localStorage.getItem('projectflow_user') ?? '{}'
    ) as {
      role?: string;
    };

    return user.role?.toLowerCase() === 'manager'
      ? 'manager'
      : 'employee';
  } catch {
    return 'employee';
  }
}

const managerNavItems: NavItem[] = [
  {
    label: 'Overview',
    path: '/manager-dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Project Timeline',
    path: '/manager-dashboard',
    icon: TrendingUp,
  },
  {
    label: 'Team Workload',
    path: '/manager/task-allocation',
    icon: Users,
  },
  {
    label: 'Burnout Detection',
    path: '/manager/burnout-detection',
    icon: Zap,
  },
];

const employeeNavItems: NavItem[] = [
  {
    label: 'Overview',
    path: '/employee-dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'My Tasks',
    path: '/employee-dashboard',
    icon: Users,
  },
];

export function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = getRole();
  const isManager = role === 'manager';

  const navItems = isManager
    ? managerNavItems
    : employeeNavItems;

  useEffect(() => {
    const token = localStorage.getItem('projectflow_token');

    if (!token) {
      navigate('/employee/login', { replace: true });
      return;
    }

    apiRequest<{ user: Profile }>('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((data) => setProfile(data.user))
      .catch((requestError: unknown) => {
        localStorage.removeItem('projectflow_token');

        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Unable to load your profile.'
        );
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('projectflow_token');
    localStorage.removeItem('projectflow_user');

    navigate(
      isManager ? '/manager/login' : '/employee/login',
      { replace: true }
    );
  };

  const isActive = (item: NavItem) => {
    if (item.label === 'Overview') {
      return (
        location.pathname === '/manager-dashboard' ||
        location.pathname === '/employee-dashboard'
      );
    }

    if (item.label === 'Team Workload') {
      return location.pathname === '/manager/task-allocation';
    }

    if (item.label === 'Burnout Detection') {
      return location.pathname === '/manager/burnout-detection';
    }

    return false;
  };

  return (
    <div className="profile-manager-page">

      {/* =========================================
          SIDEBAR
      ========================================= */}

      <aside
        className={`profile-sidebar ${
          sidebarOpen ? 'open' : ''
        }`}
      >
        <div className="profile-sidebar-brand">
          <div className="profile-brand-name">
            ProjectFlow
          </div>

          <div className="profile-brand-subtitle">
            {isManager
              ? 'MANAGER PORTAL'
              : 'EMPLOYEE PORTAL'}
          </div>
        </div>

        <nav className="profile-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            return (
              <button
                key={`${item.label}-${item.path}`}
                type="button"
                className={`profile-nav-item ${
                  active ? 'active' : ''
                }`}
                onClick={() => {
                  setSidebarOpen(false);
                  navigate(item.path);
                }}
              >
                <Icon
                  size={17}
                  strokeWidth={2}
                />

                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="profile-sidebar-bottom">
          {isManager && (
            <button
              type="button"
              className="profile-new-project"
              onClick={() =>
                navigate('/manager-dashboard')
              }
            >
              + New Project
            </button>
          )}

          <button
            type="button"
            className="profile-logout"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>

      {/* =========================================
          MAIN
      ========================================= */}

      <main className="profile-main">
        {/* =========================================
            TOPBAR
        ========================================= */}

        <header className="profile-topbar">
          <div className="profile-topbar-left">
            <button
              type="button"
              className="profile-mobile-menu"
              onClick={() =>
                setSidebarOpen(
                  (current) => !current
                )
              }
              aria-label="Toggle navigation"
            >
              <Menu size={21} />
            </button>

            <div className="profile-topbar-logo">
              ProjectFlow
            </div>

            <nav className="profile-top-nav">
              <button
                type="button"
                className="profile-top-link"
                onClick={() =>
                  navigate(
                    isManager
                      ? '/manager-dashboard'
                      : '/employee-dashboard'
                  )
                }
              >
                Dashboard
              </button>

              {isManager && (
                <>
                  <button
                    type="button"
                    className="profile-top-link"
                    onClick={() =>
                      navigate(
                        '/manager-dashboard'
                      )
                    }
                  >
                    Projects
                  </button>

                  <button
                    type="button"
                    className="profile-top-link"
                    onClick={() =>
                      navigate(
                        '/manager/task-allocation'
                      )
                    }
                  >
                    Team
                  </button>

                  <button
                    type="button"
                    className="profile-top-link"
                    onClick={() =>
                      navigate(
                        '/manager-dashboard'
                      )
                    }
                  >
                    Reports
                  </button>
                </>
              )}
            </nav>
          </div>

          <div className="profile-topbar-right">
            <button
              type="button"
              className="profile-icon-button"
              aria-label="Notifications"
            >
              <Bell size={17} />
            </button>

            <button
              type="button"
              className="profile-icon-button"
              aria-label="Settings"
            >
              <Settings size={17} />
            </button>

            <button
              type="button"
              className="profile-user-button"
              onClick={() =>
                navigate('/profile')
              }
              aria-label="Open profile"
            >
              <span className="profile-top-avatar">
                {profile?.fullName
                  ?.charAt(0)
                  .toUpperCase() || 'S'}
              </span>
            </button>
          </div>
        </header>

        {/* =========================================
            PROFILE CONTENT
        ========================================= */}

        <div className="profile-content">
          <div className="profile-page-heading">
            <div>
              <h1 className="profile-heading-title">
                My Profile
              </h1>

              <p className="profile-heading-subtitle">
                View your ProjectFlow account and
                workspace details.
              </p>
            </div>

            <button
              className="profile-back"
              type="button"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>

          {error && (
            <p className="profile-error">
              {error}
            </p>
          )}

          {!profile && !error && (
            <p className="profile-loading">
              Loading profile...
            </p>
          )}

          {profile && (
            <section className="profile-card">
              <div className="profile-identity">
                <span className="profile-avatar">
                  {profile.fullName
                    .charAt(0)
                    .toUpperCase()}
                </span>

                <div>
                  <h2>{profile.fullName}</h2>

                  <p>
                    {profile.role.toLowerCase()}
                  </p>
                </div>
              </div>

              <div className="profile-details">
                <div className="profile-detail-item">
                  <Mail />

                  <span className="profile-detail-text">
                    <small>Email</small>
                    <b>{profile.email}</b>
                  </span>
                </div>

                <div className="profile-detail-item">
                  <Shield />

                  <span className="profile-detail-text">
                    <small>Role</small>
                    <b>{profile.role}</b>
                  </span>
                </div>

                <div className="profile-detail-item">
                  <Users />

                  <span className="profile-detail-text">
                    <small>Team</small>
                    <b>
                      {profile.teamName ||
                        'Not provided'}
                    </b>
                  </span>
                </div>

                <div className="profile-detail-item">
                  <Building2 />

                  <span className="profile-detail-text">
                    <small>
                      Department / Project ID
                    </small>

                    <b>
                      {profile.departmentProjectId ||
                        profile.department ||
                        'Not provided'}
                    </b>
                  </span>
                </div>

                <div className="profile-detail-item">
                  <User />

                  <span className="profile-detail-text">
                    <small>
                      Account created
                    </small>

                    <b>
                      {new Date(
                        profile.createdAt
                      ).toLocaleDateString()}
                    </b>
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}