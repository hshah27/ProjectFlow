import { ArrowLeft, Building2, Mail, Shield, User, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { apiRequest, Role } from './AuthShared';
import { DashboardLayout } from './DashboardLayout';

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

function getRole(): Role {
  try {
    const user = JSON.parse(localStorage.getItem('projectflow_user') ?? '{}') as {
      role?: string;
    };
    return user.role?.toLowerCase() === 'manager' ? 'manager' : 'employee';
  } catch {
    return 'employee';
  }
}

export function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('projectflow_token');

    if (!token) {
      navigate('/employee/login', { replace: true });
      return;
    }

    apiRequest<{ user: Profile }>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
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

  return (
    <DashboardLayout role={getRole()}>
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>View your ProjectFlow account and workspace details.</p>
        </div>
        <button className="profile-back" type="button" onClick={() => navigate(-1)}>
          <ArrowLeft />
          Back
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {!profile && !error && <p className="profile-loading">Loading profile...</p>}

      {profile && (
        <section className="profile-card">
          <div className="profile-identity">
            <span className="profile-avatar">{profile.fullName.charAt(0).toUpperCase()}</span>
            <div>
              <h2>{profile.fullName}</h2>
              <p>{profile.role.toLowerCase()}</p>
            </div>
          </div>

          <div className="profile-details">
            <div><Mail /><span><small>Email</small><b>{profile.email}</b></span></div>
            <div><Shield /><span><small>Role</small><b>{profile.role}</b></span></div>
            <div><Users /><span><small>Team</small><b>{profile.teamName || 'Not provided'}</b></span></div>
            <div><Building2 /><span><small>Department / Project ID</small><b>{profile.departmentProjectId || profile.department || 'Not provided'}</b></span></div>
            <div><User /><span><small>Account created</small><b>{new Date(profile.createdAt).toLocaleDateString()}</b></span></div>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}