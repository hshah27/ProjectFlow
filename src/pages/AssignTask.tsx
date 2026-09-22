import {
	Check,
	Plus,
	X,
	LayoutDashboard,
	TrendingUp,
	Users,
	Zap,
	LogOut,
	Bell,
	Settings,
} from 'lucide-react';

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getUserName } from './DashboardLayout';

type Priority = 'High' | 'Medium' | 'Urgent' | 'Low';

type BacklogTask = {
	id: string;
	title: string;
	description: string;
	hours: number;
	department: string;
	priority: Priority;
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
	role: string;
	squad: string;
	hours: number;
	capacity: number;
	headroom: number;
	status: EmployeeStatus;
	disabled?: boolean;
};

const backlogTasks: BacklogTask[] = [
	{
		id: 'TASK-408',
		title: 'Stripe Billing Portal Webhooks',
		description:
			'Idempotent subscription webhooks and telemetry handler for enterprise seat tiers.',
		hours: 12,
		department: 'Backend & Cloud',
		priority: 'High',
	},
	{
		id: 'TASK-412',
		title: 'User Profile Modal Dialog',
		description:
			'Design tokens update and responsive mobile drawers for engineer account preferences.',
		hours: 6,
		department: 'Frontend',
		priority: 'Medium',
	},
	{
		id: 'TASK-399',
		title: 'Security Audit NPM Patches',
		description:
			'Resolve CVE advisories in core dependencies and update lockfile integrity hashes.',
		hours: 8,
		department: 'QA & Sec',
		priority: 'Urgent',
	},
	{
		id: 'TASK-420',
		title: 'Design QA & Micro-interactions',
		description:
			'Audit hover transition curves and accessible high-contrast borders for accessibility sprint.',
		hours: 5,
		department: 'UI/UX Design',
		priority: 'Low',
	},
];

const employees: Employee[] = [
	{
		id: 'sc',
		initials: 'SC',
		name: 'Sophia Chen',
		role: 'Frontend Engineer',
		squad: 'Core App Squad',
		hours: 24,
		capacity: 60,
		headroom: 16,
		status: 'Healthy',
	},
	{
		id: 'ld',
		initials: 'LD',
		name: 'Liam Davis',
		role: 'Senior QA & Automation',
		squad: 'Quality Squad',
		hours: 32,
		capacity: 80,
		headroom: 8,
		status: 'Optimal',
	},
	{
		id: 'jl',
		initials: 'JL',
		name: 'Jamie Lin',
		role: 'Lead Frontend Engineer',
		squad: 'Core App Squad',
		hours: 34,
		capacity: 85,
		headroom: 6,
		status: 'Med Risk',
	},
	{
		id: 'ar',
		initials: 'AR',
		name: 'Alex Rivera',
		role: 'Senior UI/UX Designer',
		squad: 'Squad Alpha',
		hours: 47,
		capacity: 118,
		headroom: 0,
		status: 'High Risk',
		disabled: true,
	},
];

function priorityClass(priority: Priority) {
	return priority.toLowerCase();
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
						MANAGER PORTAL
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
					<span className="assign-manager-alert-dot" />
				</button>

			</nav>

			<div className="assign-manager-sidebar-bottom">

				<button
					type="button"
					className="assign-manager-new-project"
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

function ManagerTopbar() {
	const navigate = useNavigate();
	const userName = getUserName();

	return (
		<header className="assign-manager-topbar">

			<div className="assign-manager-topbar-left">

				<span className="assign-manager-topbar-brand">
					ProjectFlow
				</span>

				<nav className="assign-manager-topbar-nav">

					<button
						type="button"
						className="assign-manager-topbar-item"
					>
						Dashboard
					</button>

					<button
						type="button"
						className="assign-manager-topbar-item"
					>
						Projects
					</button>

					<button
						type="button"
						className="assign-manager-topbar-item active"
					>
						Team
					</button>

					<button
						type="button"
						className="assign-manager-topbar-item"
					>
						Reports
					</button>

				</nav>
			</div>

			<div className="assign-manager-topbar-right">

				<button
					type="button"
					className="assign-manager-icon-button"
					aria-label="Notifications"
				>
					<Bell size={18} />

					<span className="assign-manager-notification-dot" />
				</button>

				<button
					type="button"
					className="assign-manager-icon-button"
					aria-label="Settings"
				>
					<Settings size={18} />
				</button>

				<div className="assign-manager-topbar-divider" />

				<button
					type="button"
					className="assign-manager-avatar"
					onClick={() => navigate('/profile')}
					aria-label="Profile"
				>
					{userName.charAt(0).toUpperCase()}
				</button>

			</div>

		</header>
	);
}

/* =========================================================
   MAIN PAGE
========================================================= */

export function MAssignTask() {
	const navigate = useNavigate();

	const [selectedTaskId, setSelectedTaskId] =
		useState<string>('TASK-408');

	const [selectedEmployeeId, setSelectedEmployeeId] =
		useState<string>('sc');

	const [successMessage, setSuccessMessage] =
		useState('');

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

	const handleConfirmAssignment = () => {
		if (!selectedTask || !selectedEmployee) {
			return;
		}

		setSuccessMessage(
			`${selectedTask.title} assigned to ${selectedEmployee.name}.`,
		);

		setTimeout(() => {
			navigate('/manager/task-allocation');
		}, 1200);
	};

	return (
		<div className="assign-manager-shell">

			<ManagerSidebar />

			<section className="assign-manager-main">

				<ManagerTopbar />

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

										<span className="assign-sprint-badge">
											Sprint 28
										</span>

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

						<section className="assign-workspace">

							<div className="assign-task-column">

								<div className="assign-section-heading">

									<div>

										<span className="assign-step-dot task-dot" />

										<h2>
											1. Select Backlog Task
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

														<span className="assign-task-id">
															{task.id}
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
															{employee.role} ·{' '}
															{employee.squad}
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
									Confirm Assignment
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