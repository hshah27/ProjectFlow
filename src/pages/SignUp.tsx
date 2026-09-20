import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  RotateCcw,
  User,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { Brand } from '../components/Brand';
import { VisualPanel } from '../components/VisualPanel';
import { apiRequest } from '../services/api';
import { Role } from '../types/auth';

export function RolePage() {
  return (
    <main className="auth-shell role-page">
      <Brand compact />
      <VisualPanel variant="role" />

      <section className="light-panel">
        <div className="role-card">
          <nav className="auth-tabs">
            <Link to="/employee/login">Login</Link>
            <b>Sign Up</b>
          </nav>

          <div className="choice-box">
            <h1>Create your account</h1>

            <p>Choose your role to get started</p>

            <Link className="role-choice" to="/employee/signup">
              <span>
                <User />
              </span>

              <div>
                <b>I'm an Employee</b>

                <p>
                  Join an existing workspace, view assigned tasks, and track
                  your progress.
                </p>
              </div>

              <ArrowRight />
            </Link>

            <Link className="role-choice manager" to="/manager/signup">
              <span>
                <Building2 />
              </span>

              <div>
                <b>I'm a Manager</b>

                <p>
                  Create a new workspace, invite team members, and manage
                  projects.
                </p>
              </div>

              <ArrowRight />
            </Link>

            <small>
              By continuing, you agree to our <a>Terms of Service</a> and{' '}
              <a>Privacy Policy.</a>
            </small>
          </div>
        </div>
      </section>
    </main>
  );
}

export function SignupPage({ role }: { role: Role }) {
  const nav = useNavigate();

  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');

    const form = new FormData(event.currentTarget);

    if (form.get('password') !== form.get('confirm')) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await apiRequest('/auth/register', {
        method: 'POST',

        body: JSON.stringify({
          fullName: form.get('name'),
          email: form.get('email'),
          password: form.get('password'),
          role,
          teamName: form.get('teamName'),
          department: form.get('department'),
          departmentProjectId: form.get('departmentProjectId'),
        }),
      });

      nav(`/${role}/account-created`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to create the account.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="dark-auth">
      <Brand compact />
      <VisualPanel variant="signup" />

      <section className="signup-side">
        <form className="signup-card" onSubmit={submit}>
          <h1>Create Account</h1>

          <p>Enter your details to get started as a {role}.</p>

          <label>
            Full Name

            <div className="input">
              <User />

              <input
                name="name"
                required
                placeholder="John Doe"
              />
            </div>
          </label>

          <label>
            Corporate Email

            <div className="input">
              <Mail />

              <input
                name="email"
                required
                type="email"
                placeholder="john.doe@company.com"
              />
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
                placeholder="e.g. Senior Backend Engineer"
              />
            </div>
          </label>

          <label>
            Department / Project ID

            <div className="input">
              <Building2 />

              <input
                name="departmentProjectId"
                required
                placeholder="e.g. DEP-7734"
              />
            </div>
          </label>

          <label>
            Password

            <div className="input">
              <LockKeyhole />

              <input
                name="password"
                minLength={6}
                required
                type={show ? 'text' : 'password'}
                placeholder="••••••••"
              />

              <button
                type="button"
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>

          <label>
            Confirm Password

            <div className="input">
              <RotateCcw />

              <input
                name="confirm"
                minLength={6}
                required
                type={show ? 'text' : 'password'}
                placeholder="••••••••"
              />
            </div>
          </label>

          {error && (
            <p className="error">
              {error}
              {error.includes('already exists') && (
                <>
                  {' '}
                  <Link to={`/${role}/login`}>Go to Login</Link>
                </>
              )}
            </p>
          )}

          <label className="check">
            <input
              required
              type="checkbox"
            />

            I agree to the Terms of Service and Privacy Policy.
          </label>

          <button
            className="primary"
            disabled={loading}
          >
            {loading
              ? 'Creating account...'
              : 'Create Account'}

            {!loading && <ArrowRight />}
          </button>

          <p className="center">
            Already have an account?{' '}

            <Link to={`/${role}/login`}>
              Log in
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export function SuccessPage({ role }: { role: Role }) {
  return (
    <main className="dark-auth success">
      <Brand compact />

      <section className="signup-side">
        <div className="success-card">
          <span className="check-badge">
            <Check />
          </span>

          <h1>
            Account Created
            <br />
            Successfully!
          </h1>

          <p>
            Your ProjectFlow account is ready.
            <br />
            Sign in to access your workspace.
          </p>

          <Link
            className="blue-button"
            to={`/${role}/login`}
          >
            Continue to Login
          </Link>
        </div>
      </section>
    </main>
  );
}