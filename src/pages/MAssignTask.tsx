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
					S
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

			<style>{`

				/* =================================================
				   GLOBAL PAGE ANIMATIONS
				================================================= */

				@keyframes assignPageFadeIn {
					from {
						opacity: 0;
					}

					to {
						opacity: 1;
					}
				}

				@keyframes assignPageSlideUp {
					from {
						opacity: 0;
						transform: translateY(18px);
					}

					to {
						opacity: 1;
						transform: translateY(0);
					}
				}

				@keyframes assignSidebarIn {
					from {
						opacity: 0;
						transform: translateX(-24px);
					}

					to {
						opacity: 1;
						transform: translateX(0);
					}
				}

				@keyframes assignTopbarIn {
					from {
						opacity: 0;
						transform: translateY(-12px);
					}

					to {
						opacity: 1;
						transform: translateY(0);
					}
				}

				@keyframes assignCardIn {
					from {
						opacity: 0;
						transform: translateY(14px) scale(0.985);
					}

					to {
						opacity: 1;
						transform: translateY(0) scale(1);
					}
				}

				@keyframes assignTitleIn {
					from {
						opacity: 0;
						transform: translateX(-14px);
					}

					to {
						opacity: 1;
						transform: translateX(0);
					}
				}

				@keyframes assignIconPulse {
					0%,
					100% {
						box-shadow:
							0 0 0 0 rgba(0, 208, 132, 0);
					}

					50% {
						box-shadow:
							0 0 0 7px rgba(0, 208, 132, 0.06);
					}
				}

				@keyframes assignGlow {
					0%,
					100% {
						box-shadow:
							0 0 0 rgba(0, 208, 132, 0);
					}

					50% {
						box-shadow:
							0 0 18px rgba(0, 208, 132, 0.13);
					}
				}

				@keyframes assignCapacityFill {
					from {
						transform: scaleX(0);
						transform-origin: left;
					}

					to {
						transform: scaleX(1);
						transform-origin: left;
					}
				}

				@keyframes assignNotificationPulse {
					0%,
					100% {
						transform: scale(1);
						box-shadow:
							0 0 0 0 rgba(239, 68, 68, 0.25);
					}

					50% {
						transform: scale(1.18);
						box-shadow:
							0 0 0 4px rgba(239, 68, 68, 0.04);
					}
				}

				@keyframes assignSuccessIn {
					from {
						opacity: 0;
						transform: translate(-50%, 12px) scale(0.96);
					}

					to {
						opacity: 1;
						transform: translate(-50%, 0) scale(1);
					}
				}

				@keyframes assignButtonShine {
					from {
						transform: translateX(-120%);
					}

					to {
						transform: translateX(120%);
					}
				}

				/* =================================================
				   PAGE SHELL
				================================================= */

				.assign-manager-shell {
					width: 100%;
					min-height: 100vh;
					display: flex;
					background: #050d1a;
					color: #f8fafc;
					overflow: hidden;
					animation: assignPageFadeIn 0.45s ease-out both;
				}

				/* =================================================
				   SIDEBAR
				================================================= */

				.assign-manager-sidebar {
					position: fixed;
					left: 0;
					top: 0;
					bottom: 0;
					z-index: 50;
					width: 247px;
					display: flex;
					flex-direction: column;
					background: #06111f;
					border-right: 1px solid #17263a;
					animation: assignSidebarIn 0.55s cubic-bezier(.22,.61,.36,1) both;
				}

				.assign-manager-brand {
					height: 62px;
					padding: 0 22px;
					display: flex;
					align-items: center;
					gap: 11px;
					border-bottom: 1px solid #17263a;
				}

				.assign-manager-brand-icon {
					width: 29px;
					height: 29px;
					display: flex;
					align-items: center;
					justify-content: center;
					border-radius: 7px;
					color: #001d14;
					background: #00d084;
					box-shadow:
						0 0 18px rgba(0, 208, 132, 0.14);
					animation: assignIconPulse 3s ease-in-out infinite;
				}

				.assign-manager-brand-title {
					color: #f8fafc;
					font-size: 15px;
					font-weight: 700;
					line-height: 1;
				}

				.assign-manager-brand-subtitle {
					margin-top: 4px;
					color: #74879e;
					font-size: 8px;
					font-weight: 800;
					letter-spacing: 0.7px;
				}

				.assign-manager-nav {
					padding: 23px 11px;
					display: flex;
					flex-direction: column;
					gap: 7px;
				}

				.assign-manager-nav-item {
					position: relative;
					width: 100%;
					height: 42px;
					padding: 0 13px;
					display: flex;
					align-items: center;
					gap: 12px;
					border: 0;
					border-radius: 7px;
					background: transparent;
					color: #91a2b8;
					font-family: inherit;
					font-size: 13px;
					font-weight: 600;
					text-align: left;
					cursor: pointer;
					transition:
						background 0.22s ease,
						color 0.22s ease,
						transform 0.22s ease,
						box-shadow 0.22s ease;
				}

				.assign-manager-nav-item:nth-child(1) {
					animation: assignCardIn 0.4s 0.12s ease-out both;
				}

				.assign-manager-nav-item:nth-child(2) {
					animation: assignCardIn 0.4s 0.18s ease-out both;
				}

				.assign-manager-nav-item:nth-child(3) {
					animation: assignCardIn 0.4s 0.24s ease-out both;
				}

				.assign-manager-nav-item:nth-child(4) {
					animation: assignCardIn 0.4s 0.30s ease-out both;
				}

				.assign-manager-nav-item svg {
					flex-shrink: 0;
					stroke-width: 1.8;
					transition:
						transform 0.22s ease;
				}

				.assign-manager-nav-item:hover {
					background: #0d1c30;
					color: #dce6f0;
					transform: translateX(3px);
				}

				.assign-manager-nav-item:hover svg {
					transform: scale(1.08);
				}

				.assign-manager-nav-item.active {
					color: #021d14;
					background: #00d084;
					box-shadow:
						0 5px 18px rgba(0, 208, 132, 0.13);
				}

				.assign-manager-nav-item.active:hover {
					background: #05d98a;
					color: #021d14;
					transform: translateX(2px);
				}

				.assign-manager-alert-dot {
					width: 7px;
					height: 7px;
					margin-left: auto;
					border-radius: 50%;
					background: #ef4444;
					box-shadow:
						0 0 0 2px rgba(239, 68, 68, 0.08);
					animation: assignNotificationPulse 2s ease-in-out infinite;
				}

				.assign-manager-sidebar-bottom {
					margin-top: auto;
					padding: 15px;
					display: flex;
					flex-direction: column;
					gap: 7px;
					border-top: 1px solid #17263a;
				}

				.assign-manager-new-project {
					width: 100%;
					height: 42px;
					display: flex;
					align-items: center;
					justify-content: center;
					gap: 8px;
					border: 0;
					border-radius: 7px;
					background: #2563eb;
					color: white;
					font-family: inherit;
					font-size: 13px;
					font-weight: 700;
					cursor: pointer;
					transition:
						background 0.2s ease,
						transform 0.2s ease,
						box-shadow 0.2s ease;
				}

				.assign-manager-new-project:hover {
					background: #1d4ed8;
					transform: translateY(-2px);
					box-shadow:
						0 8px 22px rgba(37, 99, 235, 0.18);
				}

				.assign-manager-new-project:active {
					transform: translateY(0) scale(0.98);
				}

				.assign-manager-logout {
					width: 100%;
					height: 39px;
					padding: 0 13px;
					display: flex;
					align-items: center;
					gap: 11px;
					border: 0;
					background: transparent;
					color: #899bb1;
					font-family: inherit;
					font-size: 13px;
					font-weight: 600;
					cursor: pointer;
					text-align: left;
					transition:
						color 0.2s ease,
						background 0.2s ease,
						transform 0.2s ease;
				}

				.assign-manager-logout:hover {
					color: #e4edf6;
					background: #0d1c30;
					border-radius: 7px;
					transform: translateX(2px);
				}

				/* =================================================
				   TOPBAR
				================================================= */

				.assign-manager-main {
					width: calc(100% - 247px);
					min-height: 100vh;
					margin-left: 247px;
					background: #050d1a;
				}

				.assign-manager-topbar {
					position: sticky;
					top: 0;
					z-index: 40;
					height: 62px;
					padding: 0 30px;
					display: flex;
					align-items: center;
					justify-content: space-between;
					background: #071426;
					border-bottom: 1px solid #17263a;
					animation: assignTopbarIn 0.5s 0.08s ease-out both;
				}

				.assign-manager-topbar-left {
					display: flex;
					align-items: center;
					gap: 42px;
				}

				.assign-manager-topbar-brand {
					color: #f3f7fb;
					font-size: 16px;
					font-weight: 700;
					animation: assignTitleIn 0.5s 0.2s ease-out both;
				}

				.assign-manager-topbar-nav {
					height: 100%;
					display: flex;
					align-items: center;
					gap: 28px;
				}

				.assign-manager-topbar-item {
					position: relative;
					height: 100%;
					padding: 0;
					border: 0;
					background: transparent;
					color: #91a6bf;
					font-family: inherit;
					font-size: 12px;
					font-weight: 600;
					cursor: pointer;
					transition:
						color 0.2s ease,
						transform 0.2s ease;
				}

				.assign-manager-topbar-item:hover {
					color: #e7eef6;
					transform: translateY(-1px);
				}

				.assign-manager-topbar-item.active {
					color: #8db7f8;
				}

				.assign-manager-topbar-item.active::after {
					content: '';
					position: absolute;
					left: 0;
					right: 0;
					bottom: 0;
					height: 2px;
					border-radius: 2px 2px 0 0;
					background: #5b9cff;
					animation: assignPageFadeIn 0.4s ease-out both;
				}

				.assign-manager-topbar-right {
					display: flex;
					align-items: center;
					gap: 13px;
				}

				.assign-manager-icon-button {
					position: relative;
					width: 32px;
					height: 32px;
					display: flex;
					align-items: center;
					justify-content: center;
					border: 0;
					border-radius: 7px;
					background: transparent;
					color: #9aacc1;
					cursor: pointer;
					transition:
						color 0.2s ease,
						background 0.2s ease,
						transform 0.2s ease;
				}

				.assign-manager-icon-button:hover {
					color: #e7eef6;
					background: #0d1d32;
					transform: translateY(-1px);
				}

				.assign-manager-icon-button:active {
					transform: scale(0.94);
				}

				.assign-manager-notification-dot {
					position: absolute;
					top: 7px;
					right: 6px;
					width: 5px;
					height: 5px;
					border-radius: 50%;
					background: #ef4444;
					animation: assignNotificationPulse 2s ease-in-out infinite;
				}

				.assign-manager-topbar-divider {
					width: 1px;
					height: 25px;
					margin: 0 3px;
					background: #26364a;
				}

				.assign-manager-avatar {
					width: 31px;
					height: 31px;
					display: flex;
					align-items: center;
					justify-content: center;
					border: 1px solid #34465e;
					border-radius: 50%;
					background: #1d2d43;
					color: #dbe5ef;
					font-family: inherit;
					font-size: 11px;
					font-weight: 700;
					cursor: pointer;
					transition:
						border-color 0.2s ease,
						background 0.2s ease,
						transform 0.2s ease;
				}

				.assign-manager-avatar:hover {
					background: #263a54;
					border-color: #4b6380;
					transform: scale(1.06);
				}

				.assign-manager-avatar:active {
					transform: scale(0.96);
				}

				/* =================================================
				   CONTENT
				================================================= */

				.assign-manager-content {
					min-height: calc(100vh - 62px);
					background: #050d1a;
					animation: assignPageFadeIn 0.45s 0.12s ease-out both;
				}

				.assign-manager-content .assign-page {
					background: #050d1a !important;
				}

				/* =================================================
				   ASSIGN PAGE ENTRANCE ANIMATIONS
				================================================= */

				.assign-page-header {
					animation:
						assignPageSlideUp
						0.55s
						0.15s
						cubic-bezier(.22,.61,.36,1)
						both;
				}

				.assign-title-icon {
					animation:
						assignIconPulse
						3s
						0.8s
						ease-in-out
						infinite;
				}

				.assign-workspace {
					animation:
						assignPageSlideUp
						0.55s
						0.25s
						cubic-bezier(.22,.61,.36,1)
						both;
				}

				.assign-footer {
					animation:
						assignPageSlideUp
						0.55s
						0.38s
						cubic-bezier(.22,.61,.36,1)
						both;
				}

				/* =================================================
				   TASK CARD ANIMATIONS
				================================================= */

				.assign-task-option {
					animation:
						assignCardIn
						0.5s
						cubic-bezier(.22,.61,.36,1)
						both;

					transition:
						transform 0.25s ease,
						border-color 0.25s ease,
						background 0.25s ease,
						box-shadow 0.25s ease;
				}

				.assign-task-option:nth-child(1) {
					animation-delay: 0.35s;
				}

				.assign-task-option:nth-child(2) {
					animation-delay: 0.43s;
				}

				.assign-task-option:nth-child(3) {
					animation-delay: 0.51s;
				}

				.assign-task-option:nth-child(4) {
					animation-delay: 0.59s;
				}

				.assign-task-option:hover {
					transform: translateY(-3px);
					box-shadow:
						0 10px 26px rgba(0, 0, 0, 0.18);
				}

				.assign-task-option.selected {
					animation:
						assignCardIn
						0.4s
						ease-out
						both;
					box-shadow:
						0 0 20px rgba(0, 208, 132, 0.08);
				}

				/* =================================================
				   EMPLOYEE CARD ANIMATIONS
				================================================= */

				.assign-employee-option {
					animation:
						assignCardIn
						0.5s
						cubic-bezier(.22,.61,.36,1)
						both;

					transition:
						transform 0.25s ease,
						border-color 0.25s ease,
						background 0.25s ease,
						box-shadow 0.25s ease;
				}

				.assign-employee-option:nth-child(1) {
					animation-delay: 0.38s;
				}

				.assign-employee-option:nth-child(2) {
					animation-delay: 0.46s;
				}

				.assign-employee-option:nth-child(3) {
					animation-delay: 0.54s;
				}

				.assign-employee-option:nth-child(4) {
					animation-delay: 0.62s;
				}

				.assign-employee-option:hover:not(.disabled) {
					transform: translateY(-3px);
					box-shadow:
						0 10px 26px rgba(0, 0, 0, 0.18);
				}

				.assign-employee-option.selected {
					box-shadow:
						0 0 22px rgba(0, 208, 132, 0.08);
				}

				.assign-employee-option.disabled:hover {
					transform: none;
				}

				/* =================================================
				   CAPACITY BAR ANIMATION
				================================================= */

				.assign-capacity-track i {
					display: block;
					transform-origin: left center;
					animation:
						assignCapacityFill
						1.1s
						0.65s
						cubic-bezier(.22,.61,.36,1)
						both;
				}

				/* =================================================
				   CLOSE BUTTON
				================================================= */

				.assign-close-button {
					transition:
						transform 0.22s ease,
						background 0.22s ease,
						color 0.22s ease;
				}

				.assign-close-button:hover {
					transform: rotate(90deg);
				}

				.assign-close-button:active {
					transform: rotate(90deg) scale(0.9);
				}

				/* =================================================
				   FOOTER BUTTONS
				================================================= */

				.assign-cancel {
					transition:
						transform 0.2s ease,
						background 0.2s ease,
						color 0.2s ease;
				}

				.assign-cancel:hover {
					transform: translateY(-2px);
				}

				.assign-cancel:active {
					transform: translateY(0) scale(0.97);
				}

				.assign-confirm {
					position: relative;
					overflow: hidden;
					transition:
						transform 0.2s ease,
						box-shadow 0.2s ease;
				}

				.assign-confirm::before {
					content: '';
					position: absolute;
					top: 0;
					left: 0;
					width: 45%;
					height: 100%;
					background: linear-gradient(
						90deg,
						transparent,
						rgba(255,255,255,0.12),
						transparent
					);
					transform: translateX(-120%);
					pointer-events: none;
				}

				.assign-confirm:hover {
					transform: translateY(-2px);
					box-shadow:
						0 9px 24px rgba(0, 208, 132, 0.16);
				}

				.assign-confirm:hover::before {
					animation:
						assignButtonShine
						0.7s
						ease-out
						1;
				}

				.assign-confirm:active {
					transform: translateY(0) scale(0.98);
				}

				.assign-confirm svg {
					transition:
						transform 0.2s ease;
				}

				.assign-confirm:hover svg {
					transform: scale(1.12);
				}

				/* =================================================
				   SUCCESS MESSAGE
				================================================= */

				.assign-success {
					animation:
						assignSuccessIn
						0.35s
						cubic-bezier(.22,.61,.36,1)
						both;
				}

				.assign-success svg {
					animation:
						assignIconPulse
						1.5s
						ease-in-out
						infinite;
				}

				/* =================================================
				   RESPONSIVE SHELL
				================================================= */

				@media (max-width: 900px) {

					.assign-manager-sidebar {
						width: 210px;
					}

					.assign-manager-main {
						width: calc(100% - 210px);
						margin-left: 210px;
					}

					.assign-manager-topbar {
						padding: 0 20px;
					}

					.assign-manager-topbar-left {
						gap: 25px;
					}

					.assign-manager-topbar-nav {
						gap: 17px;
					}
				}

				@media (max-width: 700px) {

					.assign-manager-sidebar {
						width: 68px;
					}

					.assign-manager-main {
						width: calc(100% - 68px);
						margin-left: 68px;
					}

					.assign-manager-brand {
						padding: 0;
						justify-content: center;
					}

					.assign-manager-brand > div:last-child {
						display: none;
					}

					.assign-manager-nav {
						padding: 15px 9px;
					}

					.assign-manager-nav-item {
						justify-content: center;
						padding: 0;
					}

					.assign-manager-nav-item span:not(
						.assign-manager-alert-dot
					) {
						display: none;
					}

					.assign-manager-sidebar-bottom {
						padding: 9px;
					}

					.assign-manager-new-project,
					.assign-manager-logout {
						justify-content: center;
						padding: 0;
					}

					.assign-manager-new-project span,
					.assign-manager-logout span {
						display: none;
					}

					.assign-manager-topbar-brand {
						display: none;
					}

					.assign-manager-topbar-left {
						gap: 0;
					}

					.assign-manager-topbar-nav {
						gap: 15px;
					}
				}

				/* =================================================
				   REDUCED MOTION
				================================================= */

				@media (prefers-reduced-motion: reduce) {

					.assign-manager-shell,
					.assign-manager-sidebar,
					.assign-manager-topbar,
					.assign-manager-content,
					.assign-page-header,
					.assign-workspace,
					.assign-footer,
					.assign-task-option,
					.assign-employee-option,
					.assign-manager-nav-item {
						animation: none !important;
						transition: none !important;
					}

					.assign-manager-brand-icon,
					.assign-manager-alert-dot,
					.assign-manager-notification-dot,
					.assign-capacity-track i,
					.assign-success svg {
						animation: none !important;
					}
				}

			`}</style>

		</div>
	);
}

export default MAssignTask;