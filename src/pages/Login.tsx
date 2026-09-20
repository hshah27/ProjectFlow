import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { Brand } from '../components/Brand';
import { VisualPanel } from '../components/VisualPanel';
import { apiRequest } from '../services/api';
import { Role } from '../types/auth';

export function LoginPage({ role }: { role: Role }) {
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      const data = await apiRequest<{
        token: string;
        user: { fullName: string; role: string };
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
          teamName: form.get('teamName'),
          department: form.get('department'),
          departmentProjectId: form.get('departmentProjectId'),
        }),
      });

      if (data.user.role.toLowerCase() !== role) {
        throw new Error(
          `This account is registered as a ${data.user.role.toLowerCase()}.`
        );
      }

      localStorage.setItem('projectflow_token', data.token);
      localStorage.setItem('projectflow_user', JSON.stringify(data.user));
      nav(role === 'employee' ? '/employee-dashboard' : '/manager-dashboard');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to log in.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <Brand compact />
      <VisualPanel />
      <section className="light-panel">
        <div className="login-card">
          <nav className="auth-tabs">
            <b>Login</b>
            <Link to="/account-option">Sign Up</Link>
          </nav>
          <div className="role-switch">
            <Link
              className={role === 'employee' ? 'active' : ''}
              to="/employee/login"
            >
              <User /> Employee
            </Link>
            <Link
              className={role === 'manager' ? 'active' : ''}
              to="/manager/login"
            >
              <ShieldCheck /> Manager
            </Link>
          </div>
          <form onSubmit={submit} className="form">
            <label>
              Email
              <div className="input">
                <Mail />
                <input
                  name="email"
                  required
                  type="email"
                  placeholder="Enter your email"
                />
              </div>
            </label>
            <label>
              Password
              <div className="input">
                <LockKeyhole />
                <input
                  name="password"
                  required
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShow(!show)}>
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            <label>
              Team Name
              <div className="input">
                <Users />
                <input
                  name="teamName"
                  required
                  placeholder="e.g. Engineering Alpha"
                />
              </div>
            </label>
            <label>
              Department
              <div className="input">
                <Building2 />
                <input
                  name="department"
                  required
                  placeholder="e.g. Senior Backend"
                />
              </div>
            </label>
            <label>
              Department / Project ID
              <div className="input strong">
                <Building2 />
                <input
                  name="departmentProjectId"
                  required
                  defaultValue="DEP-7734"
                />
              </div>
            </label>
            <div className="form-row">
              <label className="check">
                <input type="checkbox" /> Remember me
              </label>
              <button
                type="button"
                className="link-button"
                onClick={() => alert('Demo only: password reset link sent.')}
              >
                Forgot password?
              </button>
            </div>
            {error && <p className="error">{error}</p>}
            <button className="primary" disabled={loading}>
              {loading
                ? 'Signing in...'
                : `Login as ${role === 'employee' ? 'Employee' : 'Manager'}`}
              {!loading && <ArrowRight />}
            </button>
          </form>
          <p className="security">Protected by ProjectFlow Enterprise Security.</p>
        </div>
      </section>
    </main>
  );
}
