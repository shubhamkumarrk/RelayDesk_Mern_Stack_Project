import { useAuth } from "../context/AuthContext";
import { UserRound, Mail, Building2, ShieldCheck } from "lucide-react";
export default function ProfilePage() {
  const { user } = useAuth();
  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">YOUR ACCOUNT</div><h1>Profile & <em>workspace.</em></h1><p>Your RelayDesk account information.</p></div></div><section className="panel profile-panel"><div className="profile-large-avatar">{user.name?.[0]?.toUpperCase()}</div><h2>{user.name}</h2><p>{user.role==="admin"?"Workspace administrator":"Team member"}</p><div className="profile-details"><div><UserRound size={18}/><span><small>FULL NAME</small><b>{user.name}</b></span></div><div><Mail size={18}/><span><small>EMAIL ADDRESS</small><b>{user.email}</b></span></div><div><Building2 size={18}/><span><small>DEPARTMENT</small><b>{user.department}</b></span></div><div><ShieldCheck size={18}/><span><small>ACCESS ROLE</small><b>{user.role}</b></span></div></div></section></div>;
}
