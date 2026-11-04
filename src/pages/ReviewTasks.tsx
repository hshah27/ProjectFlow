import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AppNavbar } from "../components/AppNavbar";
import { getEmployeeList, getReviewTasks, updateReviewTask } from "../services/api";

type ReviewTask = {
  id: string;
  title: string;
  description: string | null;
  reviewComment: string | null;
  estimatedHours: number;
  dueDate: string | null;
  project: { name: string; members: Array<{ user: { id: string; fullName: string } }> };
  assignee: { id: string; fullName: string } | null;
  assignments: Array<{ outcome: string | null; user: { fullName: string } }>;
};
type Employee = { id: string; fullName: string };

export function ReviewTasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<ReviewTask[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);

  const selectedTask = tasks.find((task) => task.id === selectedId);

  useEffect(() => {
    Promise.all([
      getReviewTasks<{ tasks: ReviewTask[] }>(),
      getEmployeeList<{ employees: Employee[] }>(),
    ])
      .then(([reviewResponse, employeeResponse]) => {
        setTasks(reviewResponse.tasks);
        setEmployees(employeeResponse.employees);
        const first = reviewResponse.tasks[0];
        if (first) {
          setSelectedId(first.id);
          setTitle(first.title);
          setDescription(first.description ?? "");
          setReviewComment(first.reviewComment ?? "");
          setUserId(first.assignee?.id ?? employeeResponse.employees[0]?.id ?? "");
        }
      })
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load review tasks."))
      .finally(() => setLoading(false));
  }, []);

  const selectTask = (task: ReviewTask) => {
    setSelectedId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setReviewComment(task.reviewComment ?? "");
    setUserId(task.assignee?.id ?? employees[0]?.id ?? "");
    setMessage("");
  };

  const save = async () => {
    if (!selectedTask || !userId) return;
    try {
      setSaving(true);
      setError("");
      await updateReviewTask(selectedTask.id, { title, description, reviewComment, userId });
      setTasks((current) => current.filter((task) => task.id !== selectedTask.id));
      setSelectedId("");
      setMessage("Task updated and assigned successfully.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update review task.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pf-burnout-page">
      <div className="pf-burnout-wrapper">
        <AppNavbar active="dashboard" role="manager" />
        <main className="pf-burnout-main">
          <div className="employee-tasks-content">
            <section className="employee-tasks-heading">
              <div><h1>Review tasks</h1><p>Review submitted work, make changes, and assign it to the next owner.</p></div>
              <button className="employee-task-button secondary" type="button" onClick={() => navigate("/manager-dashboard")}>Back to dashboard</button>
            </section>
            {loading && <div className="employee-task-empty">Loading review tasks...</div>}
            {error && <div className="employee-task-notice" role="alert">{error}</div>}
            {message && <div className="employee-task-notice" role="status">{message}</div>}
            {!loading && !tasks.length && <div className="employee-task-empty">No tasks are waiting for review.</div>}
            {tasks.length > 0 && selectedTask && (
              <div className="review-task-layout">
                <aside className="review-task-list">
                  <h2>Waiting for review</h2>
                  {tasks.map((task) => <button key={task.id} type="button" className={task.id === selectedId ? "active" : ""} onClick={() => selectTask(task)}>{task.title}<small>{task.assignee?.fullName ?? "Unassigned"}</small></button>)}
                </aside>
                <section className="employee-task-confirmation review-task-editor assign-create-form">
                  <span className="employee-task-confirmation-eyebrow">MANAGER REVIEW</span>
                  <div className="assign-create-heading review-task-heading">
                    <div>
                      <h2>{selectedTask.title}</h2>
                      <span>Review the submission before assigning it.</span>
                    </div>
                  </div>
                  <p>Submitted by {selectedTask.assignments[0]?.user.fullName ?? selectedTask.assignee?.fullName ?? "employee"}.</p>
                  {selectedTask.assignments[0]?.outcome && <blockquote>{selectedTask.assignments[0].outcome}</blockquote>}
                  <div className="review-task-description">
                    <span>Task description</span>
                    <p>{selectedTask.description || "No task description was provided."}</p>
                  </div>
                  <label className="assign-create-field" htmlFor="review-title">
                    <span>Task title</span>
                    <input id="review-title" value={title} onChange={(event) => setTitle(event.target.value)} />
                  </label>
                  <label className="assign-create-description" htmlFor="review-description">
                    <span>Changes / instructions</span>
                    <textarea id="review-description" rows={6} value={description} onChange={(event) => setDescription(event.target.value)} />
                  </label>
                  <label className="assign-create-description" htmlFor="review-comment">
                    <span>New review comment</span>
                    <textarea id="review-comment" rows={4} value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="Add feedback or instructions for the next owner." />
                  </label>
                  <label className="assign-create-field" htmlFor="review-assignee">
                    <span>Assign to</span>
                    <select id="review-assignee" value={userId} onChange={(event) => setUserId(event.target.value)}>
                      <option value="" disabled>Select an employee</option>
                      {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName}</option>)}
                    </select>
                  </label>
                  <button className="assign-create-submit review-task-update-button" type="button" disabled={saving || !userId} onClick={() => void save()}>{saving ? "Saving..." : "Update & assign task"}</button>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
