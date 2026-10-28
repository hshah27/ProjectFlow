import {
	Check,
	Plus,
	X,
	LayoutDashboard,
	TrendingUp,
	Users,
	Zap,
	LogOut,
} from 'lucide-react';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { assignTask, autoAssignTasks, createTask, getAllocation, getDepartments, getEmployeeList, getProjects } from '../services/api';
import { AppNavbar } from '../components/AppNavbar';

type Priority = 'High' | 'Medium' | 'Urgent' | 'Low';

type BacklogTask = {
	id: string;
	title: string;
	description: string;
	hours: number;
	department: string;
	priority: Priority;
	complexity: number;
	dueDate: string | null;
};

type EmployeeStatus =
	| 'Healthy'
	| 'Optimal'
	| 'Med Risk'
	| 'High Risk';

type Employee = {
	id: string;
	initials: string;
	name: string;
	department: string;
	hours: number;
	capacity: number;
	headroom: number;
	status: EmployeeStatus;
	disabled?: boolean;
};

type AllocationResponse = {
	queue: Array<{
		id: string;
		task: string;
		description: string | null;
		estimatedHours: number;
		priorityValue: number;
		complexity: number;
		priority: string;
		department: string;
		sprint: string | null;
		startDate: string | null;
		dueDate: string | null;
		options: Array<{ id: string; name: string }>;
	}>;
	members: Array<{
		id: string;
		fullName: string;
		role: string;
		teamName: string | null;
		department: string | null;
		hours: number;
		capacity: number;
		status: 'Overloaded' | 'Optimal' | 'Available';
	}>;
	projects: Array<{ id: string; name: string }>;
};

type ProjectsResponse = {
	projects: Array<{ id: string; name: string }>;
};

type DepartmentsResponse = {
	departments: Array<{ id: string; name: string }>;
};

type EmployeesResponse = {
	employees: Array<{
		id: string;
		fullName: string;
		department: string | null;
		teamName: string | null;
	}>;
};

type CreatedTaskResponse = {
	id: string;
};

function getInitials(fullName: string) {
	return fullName
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase();
}

function priorityFromValue(priority: number): Priority {
	if (priority <= 1) return 'Urgent';
	if (priority === 2) return 'High';
	if (priority === 3) return 'Medium';
	return 'Low';
}

function complexityLabel(complexity: number) {
	const labels = ['Very low', 'Low', 'Medium', 'High', 'Very high'];
	return labels[Math.max(1, Math.min(complexity, labels.length)) - 1];
}

function priorityClass(priority: Priority) {
	return priority.toLowerCase();
}

function formatDueDate(dueDate: string | null) {
	if (!dueDate) return null;

	return new Intl.DateTimeFormat(undefined, {
		month: 'short',
		day: 'numeric',
	}).format(new Date(dueDate));
}

function statusClass(status: EmployeeStatus) {
	return status.toLowerCase().replace(/ /g, '-');
}

/* =========================================================
   MANAGER SIDEBAR
========================================================= */

function ManagerSidebar() {
	const navigate = useNavigate();

	return (
		<aside className="assign-manager-sidebar">

			<div className="assign-manager-brand">
				<div className="assign-manager-brand-icon">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						width="20"
						height="20"
					>
						<path
							d="M12 3.5L19.5 7.5V16.5L12 20.5L4.5 16.5V7.5L12 3.5Z"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							d="M4.5 7.5L12 11.5L19.5 7.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							d="M12 11.5V20.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>

				<div>
					<div className="assign-manager-brand-title">
						ProjectFlow
					</div>

					<div className="assign-manager-brand-subtitle">
					</div>
				</div>
			</div>

			<nav className="assign-manager-nav">

				<button
					type="button"
					className="assign-manager-nav-item"
					onClick={() => navigate('/manager-dashboard')}
				>
					<LayoutDashboard size={18} />
					<span>Overview</span>
				</button>

				<button
					type="button"
					className="assign-manager-nav-item"
				>
					<TrendingUp size={18} />
					<span>Project Timeline</span>
				</button>

				<button
					type="button"
					className="assign-manager-nav-item active"
					onClick={() =>
						navigate('/manager/task-allocation')
					}
				>
					<Users size={18} />
					<span>Team Workload</span>
				</button>

				<button
					type="button"
					className="assign-manager-nav-item"
					onClick={() =>
						navigate('/manager/burnout-detection')
					}
				>
					<Zap size={18} />
					<span>Burnout Detection</span>
				</button>

			</nav>

			<div className="assign-manager-sidebar-bottom">

				<button
					type="button"
					className="assign-manager-new-project"
					onClick={() => navigate('/manager/new-project')}
				>
					<Plus size={17} />
					<span>New Project</span>
				</button>

				<button
					type="button"
					className="assign-manager-logout"
					onClick={() =>
						navigate('/manager/login')
					}
				>
					<LogOut size={17} />
					<span>Logout</span>
				</button>

			</div>
		</aside>
	);
}

/* =========================================================
   MANAGER TOPBAR
========================================================= */

/* =========================================================
   MAIN PAGE
========================================================= */

export function MAssignTask() {
	const navigate = useNavigate();

	const [selectedTaskId, setSelectedTaskId] = useState('');

	const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

	const [successMessage, setSuccessMessage] =
		useState('');
	const [errorMessage, setErrorMessage] = useState('');
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [allocation, setAllocation] = useState<AllocationResponse | null>(null);
	const [projects, setProjects] = useState<ProjectsResponse['projects']>([]);
	const [departments, setDepartments] = useState<DepartmentsResponse['departments']>([]);
	const [employeeDirectory, setEmployeeDirectory] = useState<EmployeesResponse['employees']>([]);
	const [createForm, setCreateForm] = useState({
		projectId: '',
		title: '',
		description: '',
		department: '',
		sprint: 'Sprint 01',
		estimatedHours: '0',
		priority: '2',
		complexity: '2',
		startDate: '',
		dueDate: '',
	});

	const backlogTasks: BacklogTask[] = (allocation?.queue ?? []).map((task) => ({
		id: task.id,
		title: task.task,
		description: task.description ?? 'No description provided.',
		hours: task.estimatedHours,
		department: task.department,
		priority: priorityFromValue(task.priorityValue),
		complexity: task.complexity,
		dueDate: task.dueDate,
	}));

	const employees: Employee[] = employeeDirectory.map((employee) => {
		const allocationMember = allocation?.members.find((member) => member.id === employee.id);
		const hours = allocationMember?.hours ?? 0;
		const capacity = allocationMember?.capacity ?? 0;
		const status = allocationMember?.status === 'Overloaded'
			? 'High Risk'
			: allocationMember?.status === 'Optimal'
				? 'Optimal'
				: 'Healthy';

		return {
			id: employee.id,
			initials: getInitials(employee.fullName),
			name: employee.fullName,
			department: employee.department ?? 'Unassigned department',
			hours,
			capacity,
			headroom: Math.max(40 - hours, 0),
			status,
			disabled: status === 'High Risk',
		};
	});

	const loadAllocation = async () => {
		try {
			setErrorMessage('');
			const [data, projectData, departmentData, employeeData] = await Promise.all([
				getAllocation<AllocationResponse>(),
				getProjects<ProjectsResponse>(),
				getDepartments<DepartmentsResponse>(),
				getEmployeeList<EmployeesResponse>(),
			]);
			setAllocation(data);
			setProjects(projectData.projects);
			setDepartments(departmentData.departments);
			setEmployeeDirectory(employeeData.employees);
			setSelectedTaskId((current) => data.queue.some((task) => task.id === current) ? current : data.queue[0]?.id || '');
			setSelectedEmployeeId((current) => {
				return employeeData.employees.some((employee) => employee.id === current && data.members.find((member) => member.id === current)?.status !== 'Overloaded')
					? current
					: employeeData.employees.find((employee) => data.members.find((member) => member.id === employee.id)?.status !== 'Overloaded')?.id || '';
			});
			setCreateForm((current) => ({
				...current,
				projectId: current.projectId || projectData.projects[0]?.id || '',
			}));
		} catch (requestError) {
			setErrorMessage(requestError instanceof Error ? requestError.message : 'Unable to load tasks.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadAllocation();
	}, []);

	useEffect(() => {
		if (!successMessage) {
			return;
		}

		const timeoutId = window.setTimeout(() => {
			setSuccessMessage('');
		}, 3000);

		return () => window.clearTimeout(timeoutId);
	}, [successMessage]);

	const selectedTask = useMemo(
		() =>
			backlogTasks.find(
				(task) => task.id === selectedTaskId,
			),
		[selectedTaskId],
	);

	const selectedEmployee = useMemo(
		() =>
			employees.find(
				(employee) =>
					employee.id === selectedEmployeeId,
			),
		[selectedEmployeeId],
	);

	const newHours =
		(selectedEmployee?.hours ?? 0) +
		(selectedTask?.hours ?? 0);

	const newCapacity = Math.round(
		(newHours / 40) * 100,
	);

	const handleCancel = () => {
		navigate('/manager/task-allocation');
	};

	const handleConfirmAssignment = async () => {
		if (!selectedTask || !selectedEmployee) {
			return;
		}

		try {
			setSubmitting(true);
			setErrorMessage('');
			await assignTask(selectedTask.id, selectedEmployee.id);
			navigate('/manager/task-allocation');
		} catch (requestError) {
			setErrorMessage(requestError instanceof Error ? requestError.message : 'Unable to assign task.');
		} finally {
			setSubmitting(false);
		}
	};

	const handleAutoAllocate = async () => {
		if (!selectedTask) {
			return;
		}

		try {
			setSubmitting(true);
			setErrorMessage('');
			const result = await autoAssignTasks<{
				suggestions: Array<{ userName: string; confidence: number }>;
				skipped: Array<{ reason: string }>;
			}>({ taskIds: [selectedTask.id] });

			if (result.suggestions.length) {
				const pick = result.suggestions[0];
				setSuccessMessage(`${selectedTask.title} auto-assigned to ${pick.userName} (${pick.confidence}% match).`);
				await loadAllocation();
			} else {
				setErrorMessage(result.skipped[0]?.reason ?? 'No suitable team member found. Assign manually.');
			}
		} catch (requestError) {
			setErrorMessage(requestError instanceof Error ? requestError.message : 'Unable to auto-assign task.');
		} finally {
			setSubmitting(false);
		}
	};

	const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (createForm.startDate && createForm.dueDate) {
			const start = new Date(createForm.startDate);
			const due = new Date(createForm.dueDate);
			if (due < start) {
				setErrorMessage('Due date cannot be before start date.');
				return;
			}
		}

		try {
			setSubmitting(true);
			setErrorMessage('');
			const payload: any = {
				...createForm,
				estimatedHours: Number(createForm.estimatedHours),
				priority: Number(createForm.priority),
				complexity: Number(createForm.complexity),
			};
			if (createForm.startDate) {
				payload.startDate = new Date(createForm.startDate).toISOString();
			}
			if (createForm.dueDate) {
				payload.dueDate = new Date(createForm.dueDate).toISOString();
			}
			delete payload.startDateInput;
			delete payload.dueDateInput;
			const createdTask = await createTask<CreatedTaskResponse>(payload);
			setCreateForm((current) => ({ ...current, title: '', description: '', startDate: '', dueDate: '' }));
			setSuccessMessage('Task created and added to the task list.');
			await loadAllocation();
			setSelectedTaskId(createdTask.id);
		} catch (requestError) {
			setErrorMessage(requestError instanceof Error ? requestError.message : 'Unable to create task.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="assign-manager-shell">

			<ManagerSidebar />

			<section className="assign-manager-main">

				<AppNavbar active="team" />

				<div className="assign-manager-content">

					<div className="assign-page">

						<section className="assign-page-header">

							<div className="assign-title-area">

								<div className="assign-title-icon">
									<Plus />
								</div>

								<div>

									<div className="assign-title-row">

										<h1>
											Assign Task & Dispatch Capacity
										</h1>

										

									</div>

									<p>
										Select an unassigned task and delegate
										it to an engineer with available sprint
										headroom.
									</p>

								</div>

							</div>

							<button
								type="button"
								className="assign-close-button"
								onClick={handleCancel}
								aria-label="Close assignment page"
							>
								<X />
							</button>

						</section>

						<form className="assign-create-form" onSubmit={handleCreateTask}>
							<div className="assign-create-heading">
								<div>
									<strong>Create Task</strong>
									<span>Add a task to a project before dispatching it.</span>
								</div>
								<button type="submit" className="assign-create-submit" disabled={submitting || !projects.length}>
									<Plus size={16} /> Create Task
								</button>
							</div>
							<div className="assign-create-fields">
								<label className="assign-create-field task-title-field">
									<span>Task title</span>
									<input required placeholder="e.g. Billing webhook retries" value={createForm.title} onChange={(event) => setCreateForm({ ...createForm, title: event.target.value })} />
								</label>
								<label className="assign-create-field">
									<span>Project</span>
									<select required value={createForm.projectId} onChange={(event) => setCreateForm({ ...createForm, projectId: event.target.value })}>
										<option value="">Select project</option>
										{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
									</select>
								</label>
								<label className="assign-create-field">
									<span>Department</span>
									<select required value={createForm.department} onChange={(event) => setCreateForm({ ...createForm, department: event.target.value })}>
										<option value="">Select department</option>
										{departments.map((department) => <option key={department.id} value={department.name}>{department.name}</option>)}
									</select>
								</label>
								<label className="assign-create-field compact-field">
									<span>Estd (hours)</span>
									<input type="number" min="1" max="500" required aria-label="Estimated hours" value={createForm.estimatedHours} onChange={(event) => setCreateForm({ ...createForm, estimatedHours: event.target.value })} />
								</label>
								<label className="assign-create-field compact-field">
									<span>Priority</span>
									<select aria-label="Priority" value={createForm.priority} onChange={(event) => setCreateForm({ ...createForm, priority: event.target.value })}>
										<option value="1">Urgent</option>
										<option value="2">High</option>
										<option value="3">Medium</option>
										<option value="4">Low</option>
									</select>
								</label>
								<label className="assign-create-field compact-field">
									<span>Complexity</span>
									<select aria-label="Complexity" value={createForm.complexity} onChange={(event) => setCreateForm({ ...createForm, complexity: event.target.value })}>
										<option value="1">Very low</option>
										<option value="2">Low</option>
										<option value="3">Medium</option>
										<option value="4">High</option>
										<option value="5">Very high</option>
									</select>
								</label>
								<label className="assign-create-field compact-field">
									<span>Sprint</span>
									<input placeholder="e.g. Sprint 28" value={createForm.sprint} onChange={(event) => setCreateForm({ ...createForm, sprint: event.target.value })} />
								</label>
								<label className="assign-create-field compact-field">
									<span>Start Date</span>
									<input
										type="date"
										value={createForm.startDate}
										onChange={(event) => {
											const value = event.target.value;
											setCreateForm((current) => {
												const next = { ...current, startDate: value };
												if (current.dueDate && value && current.dueDate <= value) {
													const d = new Date(value);
													d.setDate(d.getDate() + 1);
													next.dueDate = d.toISOString().slice(0, 10);
												}
												return next;
											});
										}}
									/>
								</label>
								<label className="assign-create-field compact-field">
									<span>Due Date</span>
									<input
										type="date"
										value={createForm.dueDate}
										min={createForm.startDate ? (() => { const d = new Date(createForm.startDate); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })() : undefined}
										aria-invalid={Boolean(createForm.startDate && createForm.dueDate && createForm.dueDate <= createForm.startDate)}
										onChange={(event) => {
											const value = event.target.value;
											if (!value || !createForm.startDate || value > createForm.startDate) {
												setCreateForm((current) => ({ ...current, dueDate: value }));
											}
										}}
									/>
								</label>
							</div>
							<label className="assign-create-description">
								<span>Description</span>
								<textarea placeholder="What needs to be delivered?" value={createForm.description} onChange={(event) => setCreateForm({ ...createForm, description: event.target.value })} />
							</label>
						</form>

						{loading && <p className="assign-feedback">Loading live tasks and team capacity...</p>}
						{errorMessage && <p className="assign-feedback error">{errorMessage}</p>}

						<section className="assign-workspace">

							<div className="assign-task-column">

								<div className="assign-section-heading">

									<div>

										<span className="assign-step-dot task-dot" />

										<h2>
												1. Select Task
										</h2>

									</div>

									<span>
										{backlogTasks.length} unassigned
									</span>

								</div>

								<div className="assign-task-options">

									{backlogTasks.map((task) => {

										const selected =
											task.id === selectedTaskId;

										return (
											<label
												key={task.id}
												className={`assign-task-option ${
													selected
														? 'selected'
														: ''
												}`}
											>

												<input
													type="radio"
													name="selected-task"
													value={task.id}
													checked={selected}
													onChange={() =>
														setSelectedTaskId(
															task.id,
														)
													}
												/>

												<div className="assign-task-details">

													<div className="assign-task-name-row">

														<strong>
															{task.title}
														</strong>

														<span
															className={`assign-priority ${priorityClass(
																task.priority,
															)}`}
														>
															{task.priority}
														</span>

													</div>

													<p>
														{task.description}
													</p>

													<div className="assign-task-meta">

														<span className="assign-hours-badge">
															{task.hours}h est
														</span>

														<span className="assign-department-badge">
															{task.department}
														</span>

														<span
															className={`assign-due-badge${
																task.dueDate
																	? ''
																	: ' assign-due-empty'
															}`}
														>
															{task.dueDate
																? `Due ${formatDueDate(task.dueDate)}`
																: 'No due date'}
														</span>

																<span className="assign-task-id">
																	{complexityLabel(task.complexity)} complexity
																</span>

													</div>

												</div>

											</label>
										);
									})}

								</div>

							</div>

							<div className="assign-employee-column">

								<div className="assign-section-heading">

									<div>

										<span className="assign-step-dot employee-dot" />

										<h2>
											2. Select Team Member
											(Capacity & Risk)
										</h2>

									</div>

									<span>
										Sort: Available Headroom
									</span>

								</div>

								<div className="assign-employee-options">

									{employees.map((employee) => {

										const selected =
											employee.id ===
											selectedEmployeeId;

										const projectedHours =
											employee.hours +
											(selectedTask?.hours ?? 0);

										const projectedCapacity =
											Math.round(
												(projectedHours / 40) *
													100,
											);

										return (
											<label
												key={employee.id}
												className={[
													'assign-employee-option',
													selected
														? 'selected'
														: '',
													employee.disabled
														? 'disabled'
														: '',
												]
													.filter(Boolean)
													.join(' ')}
											>

												<div className="assign-employee-left">

													<input
														type="radio"
														name="selected-employee"
														value={employee.id}
														checked={selected}
														disabled={
															employee.disabled
														}
														onChange={() =>
															setSelectedEmployeeId(
																employee.id,
															)
														}
													/>

													<span
														className={`assign-employee-avatar ${statusClass(
															employee.status,
														)}`}
													>
														{employee.initials}
													</span>

													<div className="assign-employee-info">

														<div className="assign-employee-name">

															<strong>
																{employee.name}
															</strong>

															<span
																className={`assign-health-badge ${statusClass(
																	employee.status,
																)}`}
															>
																{employee.status}

																{employee.status !==
																	'Healthy' &&
																employee.status !==
																	'Med Risk'
																	? ` · ${employee.capacity}%`
																	: ''}
															</span>

															{employee.id ===
																'sc' && (
																<span className="assign-best-match">
																	Best Match
																</span>
															)}

														</div>

														<small>
															{employee.department}
														</small>

														<div className="assign-capacity-row">

															<div className="assign-capacity-track">

																<i
																	className={statusClass(
																		employee.status,
																	)}
																	style={{
																		width: `${Math.min(
																			employee.capacity,
																			100,
																		)}%`,
																	}}
																/>

															</div>

															<span>
																{employee.hours}h /
																40h (
																{employee.capacity}
																%)
															</span>

														</div>

													</div>

												</div>

												<div className="assign-headroom">

													<strong
														className={
															employee.disabled
																? 'danger'
																: ''
														}
													>
														+
														{employee.headroom}h{' '}
														{employee.disabled
															? 'Capacity'
															: 'Headroom'}
													</strong>

													<small
														className={
															projectedCapacity >
															100
																? 'danger'
																: ''
														}
													>
														{employee.disabled
															? `+${employee.hours - 40}h Overloaded`
															: `After assignment: ${projectedHours}h (${projectedCapacity}%)`}
													</small>

												</div>

											</label>
										);
									})}

								</div>

							</div>

						</section>

						<footer className="assign-footer">

							<div className="assign-summary">

								<div>

									<span>
										Assigning:
									</span>

									<strong>
										{selectedTask
											? `${selectedTask.title} (${selectedTask.hours}h)`
											: 'Select task'}
									</strong>

								</div>

								<span className="assign-summary-arrow">
									➜
								</span>

								<div>

									<span>
										To:
									</span>

									<strong>
										{selectedEmployee
											? `${selectedEmployee.name} (New Load: ${newHours}h / 40h · ${newCapacity}%)`
											: 'Select employee'}
									</strong>

								</div>

							</div>

							<div className="assign-footer-actions">

								<button
									type="button"
									className="assign-cancel"
									onClick={handleCancel}
								>
									Cancel
								</button>

								<button
									type="button"
									className="assign-confirm"
									onClick={
										handleConfirmAssignment
									}
								>
									<Check />
									{submitting ? 'Saving...' : 'Confirm Assignment'}
								</button>

								<button
									type="button"
									className="assign-confirm"
									disabled={submitting || !selectedTask}
									onClick={handleAutoAllocate}
								>
									<Zap />
									Allocate Automatically
								</button>

							</div>

						</footer>

						{successMessage && (
							<div className="assign-success">
								<Check />
								{successMessage}
							</div>
						)}

					</div>

				</div>

			</section>

		</div>
	);
}

export default MAssignTask;