import {
  ArrowLeft,
  Building2,
  LayoutDashboard,
  LogOut,
  Mail,
  Shield,
  Save,
  TrendingUp,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppNavbar } from '../components/AppNavbar';

import { clearAuth, getAuthToken, getCurrentUser, getStoredUser, updateCurrentUser } from '../services/api';
import { Role } from '../types/auth';

type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  department: string | null;
  skills: string[];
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
    const user = getStoredUser<{
      role?: string;
    }>() ?? {};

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
  const [skillsInput, setSkillsInput] = useState('');
  const [skillsSaving, setSkillsSaving] = useState(false);
  const [skillsMessage, setSkillsMessage] = useState('');

  const role = getRole();
  const isManager = role === 'manager';

  const navItems = isManager
    ? managerNavItems
    : employeeNavItems;

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/employee/login', { replace: true });
      return;
    }

    getCurrentUser<{ user: Profile }>()
      .then((data) => {
        setProfile(data.user);
        setSkillsInput(data.user.skills.join(', '));
      })
      .catch((requestError: unknown) => {
        clearAuth();

        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Unable to load your profile.'
        );
      });
  }, [navigate]);

  const handleLogout = () => {
    clearAuth();

    navigate(
      isManager ? '/manager/login' : '/employee/login',
      { replace: true }
    );
  };

  const saveSkills = async () => {
    const skills = [...new Set(skillsInput.split(',').map((skill) => skill.trim()).filter(Boolean))];
    setSkillsSaving(true);
    setSkillsMessage('');

    try {
      const data = await updateCurrentUser<{ user: Profile }>({ skills });
      setProfile(data.user);
      setSkillsInput(data.user.skills.join(', '));
      setSkillsMessage('Skills updated.');
    } catch (requestError) {
      setSkillsMessage(requestError instanceof Error ? requestError.message : 'Unable to update skills.');
    } finally {
      setSkillsSaving(false);
    }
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
                navigate('/manager/new-project')
              }
            >
              + New Project
            </button>
          )}
        </div>
      </aside>

      {/* =========================================
          MAIN
      ========================================= */}

      <main className="profile-main">
        {/* =========================================
            TOPBAR
        ========================================= */}

        <AppNavbar role={isManager ? 'manager' : 'employee'} />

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

              {role === 'employee' && (
                <div className="profile-skills">
                  <div className="profile-skills-heading">
                    <div>
                      <h3>Skills</h3>
                      <p>Keep your skills up to date for better task matching.</p>
                    </div>
                    <button type="button" className="profile-skills-save" onClick={() => void saveSkills()} disabled={skillsSaving}>
                      <Save size={15} />
                      {skillsSaving ? 'Saving...' : 'Save skills'}
                    </button>
                  </div>
                  <div className="profile-skill-list">
                    {profile.skills.length > 0 ? profile.skills.map((skill) => <span key={skill}>{skill}</span>) : <em>No skills added yet.</em>}
                  </div>
                  <label className="profile-skills-editor">
                    <span>Edit skills</span>
                    <input value={skillsInput} onChange={(event) => setSkillsInput(event.target.value)} placeholder="REST API, JavaScript, SQL" />
                  </label>
                  {skillsMessage && <small className="profile-skills-message">{skillsMessage}</small>}
                </div>
              )}
            </section>
          )}

          <section className="profile-account">
            <div className="profile-account-text">
              <h3>Account</h3>

              <p>
                Sign out of your ProjectFlow account on
                this device.
              </p>
            </div>

            <button
              type="button"
              className="profile-logout"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              Logout
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}