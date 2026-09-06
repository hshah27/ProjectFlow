import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage, RolePage, SignupPage, SuccessPage } from './pages/AuthPages';
import { Dashboard } from './pages/Dashboards';

export default function App(){return <Routes>
  <Route path="/" element={<Navigate to="/employee/login" replace/>}/>
  <Route path="/employee/login" element={<LoginPage role="employee"/>}/>
  <Route path="/manager/login" element={<LoginPage role="manager"/>}/>
  <Route path="/account-option" element={<RolePage/>}/>
  <Route path="/employee/signup" element={<SignupPage role="employee"/>}/>
  <Route path="/manager/signup" element={<SignupPage role="manager"/>}/>
  <Route path="/employee/account-created" element={<SuccessPage role="employee"/>}/>
  <Route path="/manager/account-created" element={<SuccessPage role="manager"/>}/>
  <Route path="/employee-dashboard" element={<Dashboard role="employee"/>}/>
  <Route path="/manager-dashboard" element={<Dashboard role="manager"/>}/>
  <Route path="*" element={<Navigate to="/employee/login" replace/>}/>
</Routes>}
