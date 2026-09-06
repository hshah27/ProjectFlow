import { FormEvent, useState } from 'react';
import { ArrowRight, Building2, Check, Eye, EyeOff, LockKeyhole, Mail, RotateCcw, Search, ShieldCheck, User, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Brand } from '../components/Brand';

type Role='employee'|'manager';
const API_URL=import.meta.env.VITE_API_URL??'http://localhost:4000/api';

async function apiRequest<T>(path:string, options:RequestInit):Promise<T>{
 const response=await fetch(`${API_URL}${path}`,{...options,headers:{'Content-Type':'application/json',...options.headers}});
 const data=await response.json() as T & {message?:string};
 if(!response.ok)throw new Error(data.message??'Something went wrong.');
 return data;
}

function WorkflowArtwork(){return <div className="workflow-art" aria-hidden="true">
  <div className="mock-toolbar"><b>Projects</b><span><Search/> Search...</span></div>
  <div className="mock-flow">
    <i className="flow-line line-one"/><i className="flow-line line-two"/><i className="flow-line line-three"/><i className="flow-line line-four"/>
    <span className="flow-node node-one"/><span className="flow-node node-two"/><span className="flow-node node-three"/><span className="flow-node node-four"/><span className="flow-node node-five"/><span className="flow-node node-six"/>
  </div>
  <div className="mock-board">
    {[78,52,86].map((width,index)=><div className="mock-row" key={width}><span/><i><b style={{width:`${width}%`}}/></i><em/></div>)}
  </div>
  <div className="mock-activity"><b>MS</b><span>Recent activity</span>{[0,1,2,3].map(i=><i key={i}/>)}</div>
</div>}

function VisualPanel({variant='login'}:{variant?:'login'|'role'|'signup'|'success'}){return <section className={`visual-panel ${variant}`}>
  {variant!=='success'&&<><Brand/>{variant==='role'&&<span className="edition">Enterprise Edition</span>}</>}
  <WorkflowArtwork/>
  <div className="visual-copy">
    {variant==='login'?<><h1>Orchestrate your <em>enterprise</em> workflows.</h1><p>Secure, high-velocity project management for cross-functional teams. Gain control, visibility, and precision.</p></>:variant==='role'?<><h1>Streamline your workflow.</h1><p>Join thousands of teams already using ProjectFlow to manage their work and collaborate more effectively.</p></>:variant==='signup'?<><h1>Streamline Your<br/>High-Velocity<br/>Workflows.</h1><p>Join ProjectFlow to manage tasks, collaborate with your team, and track project timelines with precision in a distraction-free, modern workspace.</p></>:<><h1>Welcome to ProjectFlow.</h1><p>Your enterprise workspace is almost ready. Prepare to streamline your high-velocity workflows with precision.</p></>}
  </div>
  {variant==='login'&&<div className="status">SYSTEM STATUS: <b>● OPTIMAL</b></div>}
</section>}

export function LoginPage({role}:{role:Role}){
 const nav=useNavigate(), [show,setShow]=useState(false), [error,setError]=useState(''), [loading,setLoading]=useState(false);
 const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setError('');setLoading(true);const form=new FormData(e.currentTarget);
  try{
  const data=await apiRequest<{token:string;user:{fullName:string;role:string}}>(`/auth/login`,{method:'POST',body:JSON.stringify({email:form.get('email'),password:form.get('password')})});
   if(data.user.role.toLowerCase()!==role)throw new Error(`This account is registered as a ${data.user.role.toLowerCase()}.`);
   localStorage.setItem('projectflow_token',data.token);localStorage.setItem('projectflow_user',JSON.stringify(data.user));
   nav(role==='employee'?'/employee-dashboard':'/manager-dashboard');
  }catch(requestError){setError(requestError instanceof Error?requestError.message:'Unable to log in.');}finally{setLoading(false)}
 };
 return <main className="auth-shell"><VisualPanel/><section className="light-panel"><div className="login-card">
  <nav className="auth-tabs"><b>Login</b><Link to="/account-option">Sign Up</Link></nav>
  <div className="role-switch"><Link className={role==='employee'?'active':''} to="/employee/login"><User/> Employee</Link><Link className={role==='manager'?'active':''} to="/manager/login"><ShieldCheck/> Manager</Link></div>
  <form onSubmit={submit} className="form">
  <label>Email<div className="input"><Mail/><input name="email" required type="email" placeholder="Enter your email"/></div></label>
  <label>Password<div className="input"><LockKeyhole/><input name="password" required type={show?'text':'password'} placeholder="••••••••"/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></label>
   <label>Team Name<div className="input"><Users/><input required placeholder="e.g. Engineering Alpha"/></div></label>
   <label>Department / Project ID<div className="input strong"><Building2/><input required defaultValue="DEP-7734"/></div></label>
   <div className="form-row"><label className="check"><input type="checkbox"/> Remember me</label><button type="button" className="link-button" onClick={()=>alert('Demo only: password reset link sent.')}>Forgot password?</button></div>
  {error&&<p className="error">{error}</p>}<button className="primary" disabled={loading}>{loading?'Signing in...':`Login as ${role==='employee'?'Employee':'Manager'}`} {!loading&&<ArrowRight/>}</button>
  </form><p className="security">Protected by ProjectFlow Enterprise Security.</p>
 </div></section></main>
}

export function RolePage(){return <main className="auth-shell role-page"><VisualPanel variant="role"/><section className="light-panel"><div className="role-card">
 <nav className="auth-tabs"><Link to="/employee/login">Login</Link><b>Sign Up</b></nav><div className="choice-box"><h1>Create your account</h1><p>Choose your role to get started</p>
 <Link className="role-choice" to="/employee/signup"><span><User/></span><div><b>I'm an Employee</b><p>Join an existing workspace, view assigned tasks, and track your progress.</p></div><ArrowRight/></Link>
 <Link className="role-choice manager" to="/manager/signup"><span><Building2/></span><div><b>I'm a Manager</b><p>Create a new workspace, invite team members, and manage projects.</p></div><ArrowRight/></Link>
 <small>By continuing, you agree to our <a>Terms of Service</a> and <a>Privacy Policy.</a></small></div></div></section></main>}

export function SignupPage({role}:{role:Role}){const nav=useNavigate(),[show,setShow]=useState(false),[error,setError]=useState('');
 const [loading,setLoading]=useState(false);
 const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setError('');const f=new FormData(e.currentTarget);if(f.get('password')!==f.get('confirm')){setError('Passwords do not match.');return}setLoading(true);
  try{await apiRequest('/auth/register',{method:'POST',body:JSON.stringify({fullName:f.get('name'),email:f.get('email'),password:f.get('password'),role})});nav(`/${role}/account-created`)}catch(requestError){setError(requestError instanceof Error?requestError.message:'Unable to create the account.')}finally{setLoading(false)}
 };
 return <main className="dark-auth"><VisualPanel variant="signup"/><section className="signup-side"><form className="signup-card" onSubmit={submit}><h1>Create Account</h1><p>Enter your details to get started as a {role}.</p>
  <label>Full Name<div className="input"><User/><input name="name" required placeholder="John Doe"/></div></label>
  <label>Corporate Email<div className="input"><Mail/><input name="email" required type="email" placeholder="john.doe@company.com"/></div></label>
  <label>Password<div className="input"><LockKeyhole/><input name="password" minLength={6} required type={show?'text':'password'} placeholder="••••••••"/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></label>
  <label>Confirm Password<div className="input"><RotateCcw/><input name="confirm" minLength={6} required type={show?'text':'password'} placeholder="••••••••"/></div></label>
  {error&&<p className="error">{error}</p>}<label className="check"><input required type="checkbox"/> I agree to the Terms of Service and Privacy Policy.</label>
  <button className="primary" disabled={loading}>{loading?'Creating account...':'Create Account'} {!loading&&<ArrowRight/>}</button><p className="center">Already have an account? <Link to={`/${role}/login`}>Log in</Link></p>
 </form></section></main>}

export function SuccessPage({role}:{role:Role}){return <main className="dark-auth success"><VisualPanel variant="success"/><section className="signup-side"><div className="success-card"><span className="check-badge"><Check/></span><h1>Account Created<br/>Successfully!</h1><p>Please check your email to verify your account<br/>and set up your workspace.</p><Link className="blue-button" to={`/${role}/login`}>Go to Login</Link><div className="or">OR</div><p>Didn't receive an email?</p><button onClick={()=>alert('Verification email resent.')}>✉ Resend Email</button></div></section></main>}
