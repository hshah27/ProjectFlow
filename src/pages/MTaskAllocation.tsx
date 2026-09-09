import {
	Archive,
	ArrowDownToLine,
	HeartPulse,
	Plus,
} from 'lucide-react';

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { DashboardLayout } from './DashboardLayout';

type MemberStatus = 'Overloaded' | 'Optimal' | 'Available';

type Member = {
	initials: string;
	name: string;
	role: string;
	squad: string;
	hours: number;
	capacity: number;
	status: MemberStatus;
	tasks: [string, number, string][];
};

const members: Member[] = [
	{
		initials: 'AR',
		name: 'Alex Rivera',
		role: 'Senior UI/UX Designer',
		squad: 'Squad Alpha',
		hours: 47,
		capacity: 118,
		status: 'Overloaded',
		tasks: [
			['Design System Migration', 18, 'coral'],
			['Checkout Flow Redesign', 15, 'amber'],
			['Design QA & Handoff', 14, 'green'],
		],
	},
	{
		initials: 'JL',
		name: 'Jamie Lin',
		role: 'Lead Frontend Engineer',
		squad: 'Core App Squad',
		hours: 34,
		capacity: 85,
		status: 'Optimal',
		tasks: [
			['Auth Flow V2 Refactor', 16, 'green'],
			['GraphQL Client Integration', 12, 'sky'],
			['PR Code Reviews', 6, 'muted'],
		],
	},
	{
		initials: 'MV',
		name: 'Marcus Vance',
		role: 'Principal Backend Architect',
		squad: 'Infra Squad',
		hours: 44,
		capacity: 110,
		status: 'Overloaded',
		tasks: [
			['PostgreSQL Index Re-architecture', 20, 'coral'],
			['K8s Cluster Upgrade & Canary', 24, 'amber'],
		],
	},
	{
		initials: 'SC',
		name: 'Sophia Chen',
		role: 'Frontend Engineer',
		squad: 'Core App Squad',
		hours: 24,
		capacity: 60,
		status: 'Available',
		tasks: [
			['UI Kit Token Synchronization', 18, 'green'],
			['Sprint Bug Fixes', 6, 'muted'],
		],
	},
	{
		initials: 'LD',
		name: 'Liam Davis',
		role: 'Senior QA & Automation',
		squad: 'Quality Squad',
		hours: 32,
		capacity: 80,
		status: 'Optimal',
		tasks: [
			['Playwright E2E Test Suite', 20, 'sky'],
			['Release 2.4 Smoke Testing', 12, 'amber'],
		],
	},
];

const queue = [
	[
		'Stripe Billing Portal Webhooks',
		'High Priority',
		'12h',
		'Backend',
		['Sophia Chen', 'Liam Davis', 'Jamie Lin'],
	],
	[
		'User Profile Modal Dialog',
		'Med Priority',
		'6h',
		'UI/Frontend',
		['Sophia Chen', 'Liam Davis', 'Jamie Lin'],
	],
	[
		'Security Audit NPM Patches',
		'Urgent',
		'8h',
		'DevOps / QA',
		['Liam Davis', 'Sophia Chen'],
	],
] as const;

function statusTone(status: MemberStatus) {
	return status.toLowerCase();
}

function MemberCard({ member }: { member: Member }) {
	const isOverloaded = member.status === 'Overloaded';
	const availableHours = 40 - member.hours;

	return (
		<article
			className={`allocation-member ${statusTone(member.status)}`}
		>
			<div className="allocation-member-head">
				<div className="allocation-person">
					<span className="allocation-avatar">
						{member.initials}
					</span>

					<div>
						<div className="allocation-name-row">
							<strong>{member.name}</strong>

							<span className="allocation-status">
								{member.status} · {member.capacity}%
							</span>
						</div>

						<small>
							{member.role} · {member.squad}
						</small>
					</div>
				</div>

				<div className="allocation-hours">
					<strong>
						{member.hours}h <span>/ 40h</span>
					</strong>

					<small>
						{isOverloaded
							? `+${member.hours - 40}h over capacity`
							: `${availableHours}h ${
									member.status === 'Available'
										? 'open headroom'
										: 'headroom available'
								}`}
					</small>
				</div>
			</div>

			<div className="allocation-progress">
				<i
					style={{
						width: `${Math.min(member.capacity, 100)}%`,
					}}
				/>
			</div>

			<div className="allocation-task-list">
				<span>Assigned Tasks:</span>

				{member.tasks.map(([task, hours, tone]) => (
					<span
						className="allocation-task"
						key={task}
					>
						<i className={tone} />

						{task}

						<small>{hours}h</small>
					</span>
				))}
			</div>
		</article>
	);
}

function TeamHealth() {
	return (
		<article className="allocation-side-panel">
			<div className="allocation-panel-title">
				<h2>
					<HeartPulse />
					Team Health & Burnout
				</h2>

				<small>Live Pulse</small>
			</div>

			<div className="health-list">
				{[
					['A', 'Alex R.', 'HIGH RISK', 'high'],
					['M', 'Marcus V.', 'HIGH RISK', 'high'],
					['J', 'Jamie L.', 'MED RISK', 'medium'],
					['S', 'Sophia C.', 'HEALTHY', 'healthy'],
				].map(([initial, name, risk, tone]) => (
					<div
						className="health-row"
						key={name}
					>
						<span className="health-avatar">
							{initial}
						</span>

						<strong>{name}</strong>

						<em className={tone}>
							{risk}
						</em>
					</div>
				))}
			</div>
		</article>
	);
}

function UnassignedQueue() {
	const [assigned, setAssigned] =
		useState<Record<string, string>>({});

	return (
		<article className="allocation-side-panel allocation-queue">
			<div className="allocation-panel-title">
				<h2>
					<Archive />
					Unassigned Queue
				</h2>

				<span>3 Pending</span>
			</div>

			<div className="queue-list">
				{queue.map(
					([
						task,
						priority,
						hours,
						department,
						options,
					]) => (
						<div
							className="queue-task"
							key={task}
						>
							<div className="queue-task-head">
								<strong>{task}</strong>

								<em>{priority}</em>
							</div>

							<small>
								Est: <b>{hours}</b> · {department}
							</small>

							<select
								aria-label={`Assign ${task} to member`}
								value={assigned[task] ?? ''}
								onChange={(event) =>
									setAssigned({
										...assigned,
										[task]: event.target.value,
									})
								}
							>
								<option value="">
									Assign to member...
								</option>

								{options.map((option) => (
									<option
										key={option}
										value={option}
									>
										{option}
									</option>
								))}
							</select>

							{assigned[task] && (
								<span className="assigned-confirmation">
									Assigned to {assigned[task]}
								</span>
							)}
						</div>
					),
				)}
			</div>
		</article>
	);
}

export function MTaskAllocation() {
	const navigate = useNavigate();

	const [squad, setSquad] =
		useState('All Squads');

	const [status, setStatus] =
		useState<MemberStatus | 'All'>('All');

	const squads = [
		'All Squads',
		'UI/UX Design',
		'Frontend',
		'Backend & Cloud',
		'QA & Sec',
	];

	const filteredMembers = useMemo(
		() =>
			members.filter((member) => {
				const matchesStatus =
					status === 'All' ||
					member.status === status;

				const matchesSquad =
					squad === 'All Squads' ||
					(squad === 'UI/UX Design' &&
						member.role.includes('UI/UX')) ||
					(squad === 'Frontend' &&
						member.role.includes('Frontend')) ||
					(squad === 'Backend & Cloud' &&
						member.role.includes('Backend')) ||
					(squad === 'QA & Sec' &&
						member.role.includes('QA'));

				return matchesStatus && matchesSquad;
			}),
		[squad, status],
	);

	return (
		<DashboardLayout role="manager">
			<div className="allocation-page">
				<section className="allocation-heading">
					<div>
						<h1>
							Task Allocation & Workload Dispatch
						</h1>

						<p>
							Distribute tasks, balance sprint
							capacity, and prevent engineer
							burnout across active squads.
						</p>
					</div>

					<div className="allocation-actions">
						<button type="button">
							<ArrowDownToLine />
							Export Allocation
						</button>

						<button
							className="allocation-primary"
							type="button"
							onClick={() =>
								navigate(
									'/manager/task-allocation/assign',
								)
							}
						>
							<Plus />
							Assign Task
						</button>
					</div>
				</section>

				<section className="allocation-metrics">
					<article>
						<small>
							Total Allocated Hours
						</small>

						<strong>
							342h <span>/ 380h</span>
						</strong>

						<div>
							<i
								style={{
									width: '90%',
								}}
							/>
						</div>

						<em>
							90% of capacity utilized
						</em>
					</article>

					<article className="danger">
						<small>
							Overburdened Members
						</small>

						<strong>
							3{' '}
							<span>
								Members (&gt;100%)
							</span>
						</strong>

						<div>
							<i
								style={{
									width: '65%',
								}}
							/>
						</div>

						<em>
							Action required: Rebalance tasks
						</em>
					</article>

					<article className="sky">
						<small>
							Unassigned Backlog
						</small>

						<strong>
							3{' '}
							<span>
								Pending tasks
							</span>
						</strong>

						<div>
							<i
								style={{
									width: '42%',
								}}
							/>
						</div>

						<em>
							24h waiting for dispatch
						</em>
					</article>

					<article className="blue">
						<small>
							Team Velocity
						</small>

						<strong>
							86%{' '}
							<span>
								of sprint target
							</span>
						</strong>

						<div>
							<i
								style={{
									width: '86%',
								}}
							/>
						</div>

						<em>
							Tracking ahead of forecast
						</em>
					</article>
				</section>

				<div className="allocation-columns">
					<section className="allocation-members-area">
						<div className="allocation-filters">
							<div className="squad-tabs">
								{squads.map((item) => (
									<button
										className={
											squad === item
												? 'active'
												: ''
										}
										key={item}
										onClick={() =>
											setSquad(item)
										}
										type="button"
									>
										{item}
									</button>
								))}
							</div>

							<div className="status-filters">
								<span>
									Filter status:
								</span>

								{(
									[
										'All',
										'Overloaded',
										'Optimal',
										'Available',
									] as const
								).map((item) => (
									<button
										className={
											status === item
												? `active ${item.toLowerCase()}`
												: ''
										}
										key={item}
										onClick={() =>
											setStatus(item)
										}
										type="button"
									>
										{item === 'All'
											? 'All Members'
											: item}
									</button>
								))}
							</div>
						</div>

						<div className="allocation-member-list">
							{filteredMembers.map(
								(member) => (
									<MemberCard
										key={member.name}
										member={member}
									/>
								),
							)}
						</div>
					</section>

					<aside className="allocation-sidebar-content">
						<TeamHealth />

						<UnassignedQueue />
					</aside>
				</div>
			</div>
		</DashboardLayout>
	);
}