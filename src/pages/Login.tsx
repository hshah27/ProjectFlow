import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { Brand } from '../components/Brand';
import { VisualPanel } from '../components/VisualPanel';
import { login, storeAuth } from '../services/api';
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
      const data = await login<{
        token: string;
        user: { fullName: string; role: string };
      }>({
        email: form.get('email'),
        password: form.get('password'),
      });

      if (data.user.role.toLowerCase() !== role) {
        throw new Error(
          `This account is registered as a ${data.user.role.toLowerCase()}.`
        );
      }

      storeAuth(data.token, data.user, form.get('remember') === 'on');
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
            <div className="form-row">
              <label className="check">
                <input name="remember" type="checkbox" /> Remember me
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
