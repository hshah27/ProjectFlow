import { Navigate, Route, Routes } from 'react-router-dom';

import { LoginPage } from './pages/Login';
import { RolePage, SignupPage, SuccessPage } from './pages/SignUp';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { MTaskAllocation } from './pages/TeamWorkload';
import { MAssignTask } from './pages/AssignTask';
import { BurnoutDetection } from './pages/BurnoutDetection';
import { ProfilePage } from './pages/Profile';
import { NewProject } from './pages/NewProject';
import { Projects } from './pages/ProjectList';
import { ProjectTimeline } from './pages/ProjectTimeline';
import { EmployeeTasks } from './pages/EmployeeTasks';
import { ReviewTasks } from './pages/ReviewTasks';

export default function App() {
	return (
		<Routes>
			<Route
				path="/"
				element={
					<Navigate
						to="/employee/login"
						replace
					/>
				}
			/>

			<Route
				path="/employee/login"
				element={
					<LoginPage role="employee" />
				}
			/>

			<Route
				path="/manager/login"
				element={
					<LoginPage role="manager" />
				}
			/>

			<Route
				path="/account-option"
				element={<RolePage />}
			/>

			<Route
				path="/employee/signup"
				element={
					<SignupPage role="employee" />
				}
			/>

			<Route
				path="/manager/signup"
				element={
					<SignupPage role="manager" />
				}
			/>

			<Route
				path="/employee/account-created"
				element={
					<SuccessPage role="employee" />
				}
			/>

			<Route
				path="/manager/account-created"
				element={
					<SuccessPage role="manager" />
				}
			/>

			<Route
				path="/employee-dashboard"
				element={<EmployeeDashboard />}
			/>

			<Route
				path="/employee/project-timeline"
				element={<ProjectTimeline />}
			/>

			<Route
				path="/employee/tasks"
				element={<EmployeeTasks />}
			/>

			<Route
				path="/manager-dashboard"
				element={<ManagerDashboard />}
			/>

			<Route
				path="/manager/team-workload"
				element={<MTaskAllocation />}
			/>
			<Route
				path="/manager/review-tasks"
				element={<ReviewTasks />}
			/>

			<Route
				path="/manager/team-workload/assigntask"
				element={<MAssignTask />}
			/>

			{/* Burnout Detection */}
			<Route
				path="/manager/burnout-detection"
				element={<BurnoutDetection />}
			/>

			{/* New Project */}
			<Route
				path="/manager/new-project"
				element={<NewProject />}
			/>

			<Route
				path="/manager/projects"
				element={<Projects />}
			/>

			<Route
				path="/profile"
				element={<ProfilePage />}
			/>

			<Route
				path="*"
				element={
					<Navigate
						to="/employee/login"
						replace
					/>
				}
			/>
		</Routes>
	);
}