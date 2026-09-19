import { Search } from 'lucide-react';

import { Brand } from '../components/Brand';

export type Role = 'employee' | 'manager';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const contentType = response.headers.get('content-type') ?? '';
  const responseBody = await response.text();
  let data = {} as T & {
    message?: string;
    error?: { message?: string };
  };

  if (responseBody && contentType.includes('application/json')) {
    try {
      data = JSON.parse(responseBody) as T & { message?: string };
    } catch {
      throw new Error('The server returned an invalid JSON response.');
    }
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message ?? data.message ?? (responseBody || 'Something went wrong.')
    );
  }

  return data;
}

function WorkflowArtwork() {
  return (
    <div className="workflow-art" aria-hidden="true">
      <div className="mock-toolbar">
        <b>Projects</b>
        <span>
          <Search /> Search...
        </span>
      </div>
      <div className="mock-flow">
        <i className="flow-line line-one" />
        <i className="flow-line line-two" />
        <i className="flow-line line-three" />
        <i className="flow-line line-four" />
        <span className="flow-node node-one" />
        <span className="flow-node node-two" />
        <span className="flow-node node-three" />
        <span className="flow-node node-four" />
        <span className="flow-node node-five" />
        <span className="flow-node node-six" />
      </div>
      <div className="mock-board">
        {[78, 52, 86].map((width) => (
          <div className="mock-row" key={width}>
            <span />
            <i>
              <b style={{ width: `${width}%` }} />
            </i>
            <em />
          </div>
        ))}
      </div>
      <div className="mock-activity">
        <b>MS</b>
        <span>Recent activity</span>
        {[0, 1, 2, 3].map((item) => (
          <i key={item} />
        ))}
      </div>
    </div>
  );
}

export function VisualPanel({
  variant = 'login',
}: {
  variant?: 'login' | 'role' | 'signup' | 'success';
}) {
  return (
    <section className={`visual-panel ${variant}`}>
      {variant !== 'success' && (
        <>
          <Brand />
          {variant === 'role' && (
            <span className="edition">Enterprise Edition</span>
          )}
        </>
      )}
      <WorkflowArtwork />
      <div className="visual-copy">
        {variant === 'login' ? (
          <>
            <h1>
              Orchestrate your <em>enterprise</em> workflows.
            </h1>
            <p>
              Secure, high-velocity project management for cross-functional
              teams. Gain control, visibility, and precision.
            </p>
          </>
        ) : variant === 'role' ? (
          <>
            <h1>Streamline your workflow.</h1>
            <p>
              Join thousands of teams already using ProjectFlow to manage their
              work and collaborate more effectively.
            </p>
          </>
        ) : variant === 'signup' ? (
          <>
            <h1>
              Streamline Your
              <br />
              High-Velocity
              <br />
              Workflows.
            </h1>
            <p>
              Join ProjectFlow to manage tasks, collaborate with your team, and
              track project timelines with precision in a distraction-free,
              modern workspace.
            </p>
          </>
        ) : (
          <>
            <h1>Welcome to ProjectFlow.</h1>
            <p>
              Your enterprise workspace is almost ready. Prepare to streamline
              your high-velocity workflows with precision.
            </p>
          </>
        )}
      </div>
      {variant === 'login' && (
        <div className="status">
          SYSTEM STATUS: <b>● OPTIMAL</b>
        </div>
      )}
    </section>
  );
}
