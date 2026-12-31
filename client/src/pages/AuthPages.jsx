import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Command, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthFrame({ children, mode }) {
  return <div className="auth-page"><section className="auth-visual"><div className="auth-brand"><div className="brand-mark"><Command size={20}/></div> relaydesk</div><div className="auth-hero"><div className="eyebrow light"><Sparkles size={14}/> WORK WITHOUT INTERRUPTION</div><h1>Every shift.<br/><em>One clear story.</em></h1><p>Keep the context, clarity and momentum your team needs to move work forward.</p><div className="auth-quote"><div className="quote-line"/><span>Never lose context. Keep work moving.</span></div></div><div className="auth-visual-foot"><span>BUILT FOR CONTINUITY</span><span>01 — 03</span></div></section><section className="auth-form-side"><div className="auth-form-wrap">{children}<div className="auth-foot"><ShieldCheck size={15}/> Your workspace is private and secure.</div></div></section></div>;
}

export function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const change = e => setValues({ ...values, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await login(values); navigate("/"); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  return <AuthFrame><div className="auth-heading"><div className="eyebrow">WELCOME BACK</div><h2>Sign in to RelayDesk</h2><p>Pick up right where your team left off.</p></div><form className="auth-form" onSubmit={submit}><label>Email address<input type="email" name="email" value={values.email} onChange={change} placeholder="you@company.com" required autoComplete="email"/></label><label>Password<div className="password-wrap"><input type={show ? "text" : "password"} name="password" value={values.password} onChange={change} placeholder="Enter your password" required autoComplete="current-password"/><button type="button" onClick={() => setShow(!show)}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{error && <div className="form-error">{error}</div>}<button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={17}/></button></form><p className="auth-switch">New to RelayDesk? <Link to="/register">Create an account</Link></p><div className="auth-note">The first registered account becomes the workspace admin.</div></AuthFrame>;
}

export function RegisterPage() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", department: "Operations" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [show, setShow] = useState(false);
  const change = e => setValues({ ...values, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await register(values); navigate("/"); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  return <AuthFrame><div className="auth-heading"><div className="eyebrow">GET STARTED</div><h2>Create your workspace</h2><p>Bring your team's work into one clear view.</p></div><form className="auth-form" onSubmit={submit}><label>Full name<input name="name" value={values.name} onChange={change} placeholder="Your name" minLength="2" required/></label><label>Work email<input type="email" name="email" value={values.email} onChange={change} placeholder="you@company.com" required/></label><label>Department<input name="department" value={values.department} onChange={change} placeholder="Operations"/></label><label>Password<div className="password-wrap"><input type={show ? "text" : "password"} name="password" value={values.password} onChange={change} minLength="8" placeholder="At least 8 characters" required/><button type="button" onClick={() => setShow(!show)}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{error && <div className="form-error">{error}</div>}<button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={17}/></button></form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p><div className="auth-note">The first account is assigned the admin role. Other accounts join as employees.</div></AuthFrame>;
}
