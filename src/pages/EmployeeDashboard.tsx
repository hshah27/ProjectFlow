import { DashboardLayout, getUserName } from './DashboardLayout';

export function EmployeeDashboard() {
	return (
		<DashboardLayout role="employee">
			<EmployeeContent />
		</DashboardLayout>
	);
}

function EmployeeContent() {
	const userName = getUserName();

	return (
		<>
			<div className="page-heading">
				<div>
					<h1>Welcome back, {userName}</h1>

					<p className="page-subtitle">
						Here's your personal workspace overview.
					</p>
				</div>
			</div>

			<section className="employee-grid">
				<div>
					<article className="panel project-card">
						<span className="pill">On Track</span>

						<h2>Alpha Redesign</h2>

						<p>Core Infrastructure Migration</p>

						<b>
							Overall Progress <em>68%</em>
						</b>

						<div className="big-progress">
							<i />
						</div>

						<div className="phases">
							<span>
								Phase 1: Setup
								<br />
								<b>100%</b>
							</span>

							<span>
								Phase 2: Dev
								<br />
								<b>75%</b>
							</span>

							<span>
								Phase 3: QA
								<br />
								<b>0%</b>
							</span>
						</div>
					</article>

					<article className="panel tasks">
						<h2>My Tasks</h2>

						{[
							'Update API Endpoint logic',
							'Draft technical specs for v2.1',
							'Review pull requests from Junior Devs',
						].map((task, index) => (
							<p key={task}>
								<input type="checkbox" />

								<span>
									{task}

									<small>
										{index ? 'Tomorrow' : 'Due Today'}
									</small>
								</span>

								<em>
									{['High', 'Medium', 'Low'][index]}
								</em>
							</p>
						))}
					</article>
				</div>

				<aside>
					<article className="panel insight">
						<h2>⚠ Insight Engine</h2>

						<p>
							Analyzing your current velocity against upcoming
							milestones.
						</p>

						<blockquote>
							<b>Risk Detected: API Integration</b>
							<br />
							The Payment Gateway milestone is predicted to be
							delayed by 2 days.
						</blockquote>
					</article>

					<article className="panel stats">
						<h2>My Stats</h2>

						<div>
							<strong>
								12
								<small>Tasks Done</small>
							</strong>

							<strong>
								3
								<small>Active Deadlines</small>
							</strong>
						</div>
					</article>
				</aside>
			</section>
		</>
	);
}
