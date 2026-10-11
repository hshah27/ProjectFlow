import {
	CircleHelp,
	FolderKanban,
	LayoutDashboard,
	LogOut,
	Plus,
	TrendingUp,
	Users,
	Zap,
} from 'lucide-react';

import {
	useLocation,
	useNavigate,
} from 'react-router-dom';

import { Brand } from '../components/Brand';
import { AppNavbar } from '../components/AppNavbar';
import { getStoredUser } from '../services/api';

type Role = 'employee' | 'manager';

const navItems = [
	['Overview', LayoutDashboard],
	['Projects', FolderKanban],
	['Project Timeline', TrendingUp],
	['Team Workload', Users],
	['Burnout Detection', Zap],
] as const;

function Sidebar({ role }: { role: Role }) {
	const nav = useNavigate();
	const location = useLocation();

	function handleNavigation(label: string) {
		/*
			Manager navigation
		*/
		if (role === 'manager') {
			switch (label) {
				case 'Overview':
					nav('/manager-dashboard');
					break;

				case 'Projects':
					nav('/manager/projects');
					break;

				case 'Team Workload':
					nav('/manager/task-allocation');
					break;

				case 'Burnout Detection':
					nav('/manager/burnout-detection');
					break;

				default:
					break;
			}

			return;
		}

		/*
			Employee navigation
		*/
		if (role === 'employee') {
			switch (label) {
				case 'Overview':
					nav('/employee-dashboard');
					break;

				case 'Projects':
					nav('/manager/projects');
					break;

				default:
					break;
			}
		}
	}

	function isSelected(label: string) {
		/*
			Manager selected sidebar item
		*/
		if (role === 'manager') {
			if (
				label === 'Overview' &&
				location.pathname === '/manager-dashboard'
			) {
				return true;
			}

			if (
				label === 'Projects' &&
				location.pathname === '/manager/projects'
			) {
				return true;
			}

			if (
				label === 'Team Workload' &&
				(
					location.pathname ===
						'/manager/task-allocation' ||
					location.pathname ===
						'/manager/task-allocation/assign'
				)
			) {
				return true;
			}

			if (
				label === 'Burnout Detection' &&
				location.pathname ===
					'/manager/burnout-detection'
			) {
				return true;
			}
		}

		/*
			Employee selected sidebar item
		*/
		if (
			role === 'employee' &&
			label === 'Overview' &&
			location.pathname === '/employee-dashboard'
		) {
			return true;
		}

		return false;
	}

	return (
		<aside className="sidebar">
			<Brand manager={role === 'manager'} />

			{role === 'employee' && (
				<small>
					Enterprise Edition
				</small>
			)}

			<nav>
				{navItems.map(([label, Icon]) => {
					/*
						Burnout Detection is only available
						in the Manager Portal.
					*/
					if (
						role === 'employee' &&
						label === 'Burnout Detection'
					) {
						return null;
					}

					return (
						<button
							className={
								isSelected(label)
									? 'selected'
									: ''
							}
							key={label}
							type="button"
							onClick={() =>
								handleNavigation(label)
							}
						>
							<Icon />

							{label}
						</button>
					);
				})}
			</nav>

			<div className="sidebar-bottom">
				{role === 'employee' && (
					<button type="button">
						<CircleHelp />
						Help Center
					</button>
				)}

				{role === 'manager' && (
					<button
						type="button"
						className="new-project"
						onClick={() =>
							nav('/manager/new-project')
						}
					>
						<Plus />
						New Project
					</button>
				)}

				<button
					type="button"
					onClick={() =>
						nav(`/${role}/login`)
					}
				>
					<LogOut />
					Logout
				</button>
			</div>
		</aside>
	);
}

export function getUserName() {
	try {
		const user = getStoredUser<{
			fullName?: string;
		}>() ?? {};

		return (
			user.fullName?.trim() ||
			'User'
		);
	} catch {
		return 'User';
	}
}

export function DashboardLayout({
	role,
	children,
}: {
	role: Role;
	children: React.ReactNode;
}) {
	return (
		<main className="dashboard-shell">
			<Sidebar role={role} />

			<section className="dashboard-area">
				<AppNavbar role={role} />

				<div className="dashboard-content">
					{children}
				</div>
			</section>
		</main>
	);
}