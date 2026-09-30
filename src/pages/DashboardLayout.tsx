import {
	Bell,
	CircleHelp,
	LayoutDashboard,
	LogOut,
	Plus,
	Settings,
	TrendingUp,
	Users,
	Zap,
} from 'lucide-react';

import {
	useLocation,
	useNavigate,
} from 'react-router-dom';

import { Brand } from '../components/Brand';

type Role = 'employee' | 'manager';

const navItems = [
	['Overview', LayoutDashboard],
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
		const user = JSON.parse(
			localStorage.getItem(
				'projectflow_user',
			) ?? '{}',
		) as {
			fullName?: string;
		};

		return (
			user.fullName?.trim() ||
			'User'
		);
	} catch {
		return 'User';
	}
}

function Topbar({
	userName,
}: {
	userName: string;
}) {
	const nav = useNavigate();

	return (
		<header className="topbar">
			<Brand compact />

			<nav>
				<button type="button">
					Dashboard
				</button>

				<button type="button">
					Projects
				</button>

				<button type="button">
					Team
				</button>

				<button type="button">
					Reports
				</button>
			</nav>

			<div>
				<Bell />

				<Settings />

				<button
					className="avatar"
					type="button"
					aria-label="Open profile"
					onClick={() =>
						nav('/profile')
					}
				>
					{userName
						.charAt(0)
						.toUpperCase()}
				</button>
			</div>
		</header>
	);
}

export function DashboardLayout({
	role,
	children,
}: {
	role: Role;
	children: React.ReactNode;
}) {
	const userName = getUserName();

	return (
		<main className="dashboard-shell">
			<Sidebar role={role} />

			<section className="dashboard-area">
				<Topbar
					userName={userName}
				/>

				<div className="dashboard-content">
					{children}
				</div>
			</section>
		</main>
	);
}