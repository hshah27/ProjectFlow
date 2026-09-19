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

import { apiRequest, Role } from './AuthShared';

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
      <style>{`
        /* =========================================
           MAIN PAGE
        ========================================= */

        .profile-manager-page {
          min-height: 100vh;
          background:
            radial-gradient(
              circle at 80% 10%,
              rgba(0, 208, 132, 0.055),
              transparent 30%
            ),
            #050d1a;
          color: #f5f7fb;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
          display: flex;
          overflow-x: hidden;
        }

        /* =========================================
           SIDEBAR
        ========================================= */

        .profile-sidebar {
          width: 247px;
          min-width: 247px;
          min-height: 100vh;
          background: #040c18;
          border-right: 1px solid #162338;
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 100;
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
        }

        .profile-sidebar-brand {
          height: 78px;
          padding: 0 24px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          border-bottom: 1px solid #162338;
        }

        .profile-brand-name {
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.6px;
          color: #ffffff;
        }

        .profile-brand-subtitle {
          margin-top: 4px;
          color: #7f91a8;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.6px;
        }

        .profile-sidebar-nav {
          padding: 22px 13px;
          display: flex;
          flex-direction: column;
          gap: 7px;
          flex: 1;
        }

        .profile-nav-item {
          width: 100%;
          min-height: 44px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid transparent;
          border-radius: 8px;
          background: transparent;
          color: #8c9bb0;
          text-decoration: none;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease,
            transform 0.2s ease;
        }

        .profile-nav-item:hover {
          background: #0a1829;
          color: #ffffff;
          transform: translateX(3px);
        }

        .profile-nav-item.active {
          background: rgba(0, 208, 132, 0.1);
          border-color: rgba(0, 208, 132, 0.12);
          color: #00d084;
        }

        .profile-nav-item.active svg {
          color: #00d084;
        }

        .profile-sidebar-bottom {
          padding: 14px;
          border-top: 1px solid #162338;
        }

        .profile-new-project {
          width: 100%;
          height: 42px;
          border: 0;
          border-radius: 8px;
          background: #00d084;
          color: #03130e;
          font-family: inherit;
          font-weight: 800;
          font-size: 13px;
          cursor: pointer;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .profile-new-project:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 208, 132, 0.18);
        }

        .profile-logout {
          width: 100%;
          margin-top: 9px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid #1b2b41;
          border-radius: 8px;
          background: transparent;
          color: #8291a6;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease;
        }

        .profile-logout:hover {
          background: #0b1728;
          color: #ffffff;
          border-color: #29405c;
        }

        /* =========================================
           MAIN CONTENT AREA
        ========================================= */

        .profile-main {
          margin-left: 247px;
          min-width: 0;
          flex: 1;
          min-height: 100vh;
        }

        /* =========================================
           TOPBAR
        ========================================= */

        .profile-topbar {
          height: 62px;
          padding: 0 28px;
          background: #071326;
          border-bottom: 1px solid #162338;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .profile-topbar-left {
          display: flex;
          align-items: center;
          gap: 28px;
          min-width: 0;
        }

        .profile-mobile-menu {
          display: none;
          align-items: center;
          justify-content: center;
          border: 0;
          background: transparent;
          color: #b5c1d0;
          cursor: pointer;
          padding: 5px;
        }

        .profile-topbar-logo {
          color: #ffffff;
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -0.4px;
          white-space: nowrap;
        }

        /* FIXED TOPBAR NAVIGATION */

        .profile-top-nav {
          display: flex;
          align-items: center;
          gap: 24px;
          height: 100%;
        }

        .profile-top-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 7px 4px;
          margin: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: #7f91a8;
          text-decoration: none;
          font-family: inherit;
          font-size: 12px;
          font-weight: 650;
          line-height: 1;
          white-space: nowrap;
          cursor: pointer;
          appearance: none;
          -webkit-appearance: none;
          transition:
            color 0.2s ease,
            transform 0.2s ease;
        }

        .profile-top-link:hover {
          color: #ffffff;
          transform: translateY(-1px);
        }

        .profile-top-link.active {
          color: #ffffff;
        }

        .profile-topbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .profile-icon-button {
          width: 36px;
          height: 36px;
          padding: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          border-radius: 8px;
          background: transparent;
          color: #8493a8;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease,
            transform 0.2s ease;
        }

        .profile-icon-button:hover {
          background: #0c1a2d;
          border-color: #1b2b41;
          color: #ffffff;
          transform: translateY(-1px);
        }

        .profile-user-button {
          margin-left: 5px;
          padding: 3px 5px 3px 7px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 0;
          background: transparent;
          color: #ffffff;
          cursor: pointer;
          border-radius: 8px;
          transition: background 0.2s ease;
        }

        .profile-user-button:hover {
          background: #0c1a2d;
        }

        .profile-top-avatar {
          width: 31px;
          height: 31px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(
            135deg,
            #00d084,
            #00a86b
          );
          color: #03130e;
          font-size: 12px;
          font-weight: 900;
        }

        /* =========================================
           PAGE CONTENT
        ========================================= */

        .profile-content {
          max-width: 1540px;
          margin: 0 auto;
          padding: 34px 36px 60px;
        }

        .profile-page-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 26px;
        }

        .profile-heading-title {
          margin: 0;
          font-size: 28px;
          line-height: 1.15;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .profile-heading-subtitle {
          margin: 8px 0 0;
          color: #7f91a8;
          font-size: 13px;
        }

        .profile-back {
          height: 39px;
          padding: 0 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #20334b;
          border-radius: 8px;
          background: #0a1627;
          color: #aab7c8;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition:
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease,
            transform 0.2s ease;
        }

        .profile-back:hover {
          background: #0e1c30;
          border-color: #2b425f;
          color: #ffffff;
          transform: translateY(-1px);
        }

        .profile-error {
          margin: 0 0 20px;
          padding: 13px 15px;
          border: 1px solid rgba(255, 87, 87, 0.25);
          border-radius: 9px;
          background: rgba(255, 87, 87, 0.08);
          color: #ff8585;
          font-size: 13px;
        }

        .profile-loading {
          color: #7f91a8;
          font-size: 13px;
        }

        /* =========================================
           PROFILE CARD
        ========================================= */

        .profile-card {
          background:
            linear-gradient(
              145deg,
              rgba(14, 29, 48, 0.96),
              rgba(8, 19, 33, 0.98)
            );
          border: 1px solid #1b2b41;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.16);
          animation: profile-card-in 0.45s ease both;
        }

        .profile-identity {
          min-height: 145px;
          padding: 28px 30px;
          display: flex;
          align-items: center;
          gap: 18px;
          border-bottom: 1px solid #1b2b41;
          background:
            radial-gradient(
              circle at 15% 50%,
              rgba(0, 208, 132, 0.07),
              transparent 32%
            );
        }

        .profile-avatar {
          width: 72px;
          height: 72px;
          flex: 0 0 72px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: linear-gradient(
            135deg,
            #00d084,
            #00a86b
          );
          color: #03130e;
          font-size: 27px;
          font-weight: 900;
          box-shadow:
            0 0 0 5px rgba(0, 208, 132, 0.08),
            0 10px 28px rgba(0, 208, 132, 0.12);
        }

        .profile-identity h2 {
          margin: 0;
          color: #ffffff;
          font-size: 21px;
          font-weight: 800;
        }

        .profile-identity p {
          margin: 6px 0 0;
          color: #00d084;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1.2px;
        }

        /* =========================================
           PROFILE DETAILS
        ========================================= */

        .profile-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .profile-detail-item {
          min-height: 100px;
          padding: 22px 25px;
          display: flex;
          align-items: center;
          gap: 14px;
          border-right: 1px solid #1b2b41;
          border-bottom: 1px solid #1b2b41;
          transition:
            background 0.2s ease,
            transform 0.2s ease;
        }

        .profile-detail-item:nth-child(2n) {
          border-right: 0;
        }

        .profile-detail-item:nth-last-child(-n + 2) {
          border-bottom: 0;
        }

        .profile-detail-item:hover {
          background: rgba(255, 255, 255, 0.015);
        }

        .profile-detail-item > svg {
          width: 20px;
          height: 20px;
          color: #00d084;
          flex: 0 0 auto;
        }

        .profile-detail-text {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .profile-detail-text small {
          color: #6f8198;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.9px;
        }

        .profile-detail-text b {
          color: #dce4ee;
          font-size: 13px;
          font-weight: 650;
          overflow-wrap: anywhere;
        }

        /* =========================================
           ANIMATIONS
        ========================================= */

        @keyframes profile-card-in {
          from {
            opacity: 0;
            transform: translateY(14px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           RESPONSIVE
        ========================================= */

        @media (max-width: 1050px) {
          .profile-top-nav {
            gap: 14px;
          }

          .profile-topbar-left {
            gap: 20px;
          }

          .profile-content {
            padding: 30px 24px 50px;
          }
        }

        @media (max-width: 780px) {
          .profile-sidebar {
            transform: translateX(-100%);
            box-shadow: none;
          }

          .profile-sidebar.open {
            transform: translateX(0);
            box-shadow: 15px 0 40px rgba(0, 0, 0, 0.35);
          }

          .profile-main {
            margin-left: 0;
          }

          .profile-mobile-menu {
            display: inline-flex;
          }

          .profile-topbar-left {
            gap: 13px;
          }

          .profile-top-nav {
            display: none;
          }

          .profile-content {
            padding: 26px 18px 45px;
          }

          .profile-page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-details {
            grid-template-columns: 1fr;
          }

          .profile-detail-item,
          .profile-detail-item:nth-child(2n) {
            border-right: 0;
          }

          .profile-detail-item:nth-last-child(-n + 2) {
            border-bottom: 1px solid #1b2b41;
          }

          .profile-detail-item:last-child {
            border-bottom: 0;
          }
        }

        @media (max-width: 590px) {
          .profile-topbar {
            padding: 0 14px;
          }

          .profile-topbar-logo {
            font-size: 16px;
          }

          .profile-icon-button {
            width: 32px;
            height: 32px;
          }

          .profile-user-button {
            margin-left: 0;
          }

          .profile-identity {
            padding: 23px 20px;
          }

          .profile-avatar {
            width: 58px;
            height: 58px;
            flex-basis: 58px;
            font-size: 22px;
          }

          .profile-identity h2 {
            font-size: 18px;
          }

          .profile-detail-item {
            padding: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .profile-card {
            animation: none;
          }

          .profile-nav-item,
          .profile-new-project,
          .profile-back,
          .profile-icon-button,
          .profile-detail-item,
          .profile-top-link {
            transition: none;
          }
        }
      `}</style>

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