import { CalendarDays, FolderKanban, Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AppNavbar } from '../components/AppNavbar';
import { getProjects, getStoredUser } from '../services/api';
import { Sidebar } from './NewProject';

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: 'PLANNING' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
};

type ProjectsResponse = {
  projects: Project[];
};

function formatDate(value: string | null) {
  if (!value) return 'Not set';

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function statusLabel(status: Project['status']) {
  return status.replace('_', ' ');
}

export function Projects() {
  const navigate = useNavigate();
  const user = getStoredUser<{ role?: string }>();
  const isEmployee = user?.role?.toLowerCase() === 'employee';
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await getProjects<ProjectsResponse>();
      setProjects(response.projects);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load projects.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadProjects();
  }, []);

  return (
    <div className="new-project-page">
      <Sidebar />

      <div className="new-project-wrapper">
        <AppNavbar active="projects" />

        <main className="new-project-main">
          <section className="projects-screen">
            <div className="projects-screen-header">
              <div>
                <p className="projects-screen-eyebrow">PROJECTS LIST</p>
                <h1>Projects List</h1>
                {!isEmployee && (
                  <p className="projects-screen-subtitle">
                    Review the projects owned by the currently signed-in manager.
                  </p>
                )}
              </div>

              {!isEmployee && (
                <button
                  type="button"
                  className="projects-screen-create"
                  onClick={() => navigate('/manager/new-project')}
                >
                  <Plus size={17} />
                  New Project
                </button>
              )}
            </div>

            {isLoading && (
              <div className="projects-screen-state">
                Loading your projects...
              </div>
            )}

            {!isLoading && error && (
              <div className="projects-screen-state projects-screen-state-error">
                <p>{error}</p>
                <button type="button" onClick={() => void loadProjects()}>
                  <RefreshCw size={15} />
                  Try Again
                </button>
              </div>
            )}

            {!isLoading && !error && projects.length === 0 && (
              <div className="projects-screen-state">
                <FolderKanban size={30} />
                <h2>No projects yet</h2>
                <p>
                  {isEmployee
                    ? 'No tasks assigned from the project.'
                    : 'Create your first project to see it listed here.'}
                </p>
              </div>
            )}

            {!isLoading && !error && projects.length > 0 && (
              <div className="projects-screen-list">
                {projects.map((project) => (
                  <article className="projects-screen-card" key={project.id}>
                    <div className="projects-screen-card-topline">
                      <div className="projects-screen-card-icon">
                        <FolderKanban size={19} />
                      </div>
                      <span className={`projects-screen-status projects-screen-status-${project.status.toLowerCase()}`}>
                        {statusLabel(project.status)}
                      </span>
                    </div>

                    <h2>{project.name}</h2>
                    <p className="projects-screen-description">
                      {project.description || 'No description provided.'}
                    </p>

                    <div className="projects-screen-dates">
                      <span>
                        <CalendarDays size={15} />
                        Start: {formatDate(project.startDate)}
                      </span>
                      <span>
                        <CalendarDays size={15} />
                        Due: {formatDate(project.dueDate)}
                      </span>
                    </div>

                    <div className="projects-screen-card-footer">
                      <span>Created {formatDate(project.createdAt)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Projects;
