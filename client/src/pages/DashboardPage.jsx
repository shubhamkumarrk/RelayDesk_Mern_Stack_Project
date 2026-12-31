import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight, Clock3, CheckCircle2, CircleDashed, AlertTriangle, Plus, Activity, Users, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import ContinuityMeter from "../components/ContinuityMeter";
import EmptyState from "../components/EmptyState";

const statConfig = [
  ["total", "Total handoffs", "all", CircleDashed],
  ["pending", "Awaiting review", "pending", Clock3],
  ["inProgress", "In progress", "in progress", Activity],
  ["completed", "Completed", "completed", CheckCircle2]
];
export default function DashboardPage() {
  const [data, setData] = useState(null); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/dashboard/summary").then(r => setData(r.data)).catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="page-loading"><span className="spinner"/> Loading your overview…</div>;
  if (error) return <div className="error-panel">{error}</div>;
  const counts = data.counts;
  const chart = [{ status: "Pending", count: counts.pending }, { status: "Acknowledged", count: counts.acknowledged }, { status: "In progress", count: counts.inProgress }, { status: "Completed", count: counts.completed }, { status: "Rejected", count: counts.rejected }];
  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">MONDAY, YOUR WORKSPACE</div><h1>Good work starts with <em>clarity.</em></h1><p>Here's what's moving across your handoffs today.</p></div><Link className="btn btn-primary" to="/create"><Plus size={17}/> New handoff</Link></div>
    <div className="stats-grid">{statConfig.map(([key, label, sub, Icon]) => <div className="stat-card" key={key}><div className="stat-top"><span>{label}</span><div className={`stat-icon ${key}`}><Icon size={18}/></div></div><div className="stat-value">{counts[key]}</div><div className="stat-foot"><span className="stat-sub">{sub}</span><span className="stat-arrow"><ArrowUpRight size={15}/></span></div></div>)}</div>
    <div className="insight-row"><div className="insight-card warning"><div className="insight-icon"><AlertTriangle size={19}/></div><div><b>{counts.overdue} overdue handoff{counts.overdue === 1 ? "" : "s"}</b><p>{counts.overdue ? "A deadline has passed. Follow up to keep work on track." : "You're clear. No handoffs are past their deadline."}</p></div><Link to="/handoffs">Review <ArrowRight size={14}/></Link></div><div className="insight-card score"><div className="insight-icon"><Target size={19}/></div><div><b>{data.averageScore}% average continuity</b><p>Completeness across your team's handoffs.</p></div><Link to="/analytics">Explore <ArrowRight size={14}/></Link></div></div>
    <div className="dashboard-grid"><section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>The latest updates from your team</p></div><Link to="/activity" className="text-link">View all <ArrowRight size={15}/></Link></div>{data.recent?.length ? <div className="activity-list">{data.recent.map(item => <div className="activity-item" key={item._id}><div className="activity-dot"/><div className="activity-copy"><b>{item.performedBy?.name || "A teammate"} <span>{item.description}</span></b><small>{item.handoff?.title || "Handoff"} · {new Date(item.createdAt).toLocaleString()}</small></div></div>)}</div> : <EmptyState title="A fresh start" description="Activity will appear here as your team works through handoffs."/>}</section>
      <section className="panel pulse-panel"><div className="panel-heading"><div><h2>Handoff status mix</h2><p>Live distribution from your workspace</p></div><span className="mini-tag">THIS WEEK</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><CartesianGrid stroke="#edf0f4" vertical={false}/><XAxis dataKey="status" axisLine={false} tickLine={false} tick={{ fill: "#98a1af", fontSize: 9 }}/><YAxis hide allowDecimals={false}/><Tooltip/><Area type="monotone" dataKey="count" stroke="#6487ef" strokeWidth={2} fill="#6487ef" fillOpacity={0.12}/></AreaChart></ResponsiveContainer></div><div className="pulse-footer"><span><b>{counts.total}</b> total handoffs</span><span><b>{counts.overdue}</b> overdue</span></div></section></div>
    <section className="panel"><div className="panel-heading"><div><h2>Continuity at a glance</h2><p>Make sure every handoff tells the full story.</p></div><Link to="/create" className="text-link">Create a handoff <ArrowRight size={15}/></Link></div><div className="continuity-callout"><div className="callout-symbol">✦</div><div><b>Small details make a big difference.</b><p>Include the next action, blockers and relevant context to help the next person pick up without a meeting.</p></div><span className="callout-score">{data.averageScore}% <small>AVG SCORE</small></span></div></section>
  </div>;
}
