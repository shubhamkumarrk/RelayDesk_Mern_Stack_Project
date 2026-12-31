import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Check, CircleAlert, Clock3, FileText, MessageSquare, Play, XCircle } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import ContinuityMeter from "../components/ContinuityMeter";
import EmptyState from "../components/EmptyState";

export default function HandoffDetailPage() {
  const { id } = useParams(); const { user } = useAuth(); const navigate = useNavigate();
  const [handoff, setHandoff] = useState(null); const [activities, setActivities] = useState([]); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [reason, setReason] = useState("");
  const load = async () => { try { const [h,a] = await Promise.all([api.get(`/handoffs/${id}`), api.get(`/handoffs/${id}/activities`)]); setHandoff(h.data.handoff); setActivities(a.data.activities); } catch(e) { setError(e.message); } };
  useEffect(() => { load(); }, [id]);
  const run = async (path, body = {}) => { setBusy(true); setError(""); try { await api.patch(`/handoffs/${id}/${path}`, body); await load(); } catch(e) { setError(e.message); } finally { setBusy(false); } };
  const isAssignee = handoff && String(handoff.incomingEmployee?._id) === String(user.id);
  const isCreator = handoff && String(handoff.outgoingEmployee?._id) === String(user.id);
  const overdue = handoff && new Date(handoff.deadline) < new Date() && handoff.status !== "Completed";
  if (error && !handoff) return <div className="error-panel">{error}<p><Link to="/handoffs">Return to handoffs</Link></p></div>;
  if (!handoff) return <div className="page-loading"><span className="spinner"/> Loading handoff…</div>;
  return <div className="page-stack"><div className="page-heading detail-heading"><div><Link to="/handoffs" className="back-link"><ArrowLeft size={15}/> All handoffs</Link><div className="eyebrow">{handoff.category.toUpperCase()} · {handoff.priority.toUpperCase()} PRIORITY</div><h1>{handoff.title}</h1><p>{handoff.description}</p></div><StatusBadge status={handoff.status}/></div>
    {error && <div className="inline-error">{error}</div>}
    <div className="detail-grid"><div className="detail-main"><section className="panel detail-panel"><div className="panel-heading"><div><h2>Handoff context</h2><p>Everything the next person needs to know.</p></div><div className="detail-deadline"><CalendarDays size={15}/>{new Date(handoff.deadline).toLocaleString()}</div></div><div className="context-grid"><div className="context-block"><span>COMPLETED WORK</span><p>{handoff.completedWork || "Not provided"}</p></div><div className="context-block"><span>PENDING WORK</span><p>{handoff.pendingWork || "Not provided"}</p></div><div className="context-block"><span>CURRENT BLOCKERS</span><p>{handoff.blockers || "None recorded"}</p></div><div className="context-block"><span>IMPORTANT CONTEXT</span><p>{handoff.context || "No additional context"}</p></div><div className="context-block next-action"><span>NEXT ACTION</span><p>{handoff.nextAction}</p></div></div>{handoff.rejectionReason && <div className="rejection-note"><b>Rejection reason</b><p>{handoff.rejectionReason}</p></div>}</section>
      <section className="panel detail-panel"><div className="panel-heading"><div><h2>Activity timeline</h2><p>A transparent record of every change.</p></div><span className="mini-tag">{activities.length} EVENTS</span></div>{activities.length ? <div className="timeline">{activities.map(a=><div className="timeline-item" key={a._id}><div className="timeline-marker"/><div><b>{a.description}</b><p>{a.performedBy?.name || "Team member"} · {new Date(a.createdAt).toLocaleString()}</p></div></div>)}</div> : <EmptyState title="No activity yet"/>}</section></div>
      <aside className="detail-aside"><section className="panel continuity-panel"><div className="panel-heading"><div><h2>Continuity score</h2><p>Handoff completeness</p></div></div><div className="detail-score">{handoff.continuityScore}<small>/100</small></div><ContinuityMeter score={handoff.continuityScore}/><p className="score-explain">{handoff.continuityScore >= 85 ? "Excellent. This handoff has strong context." : "Review the handoff details to improve clarity."}</p></section>
      <section className="panel people-panel"><h2>Ownership</h2><div className="owner-person"><div className="person-avatar">{handoff.outgoingEmployee?.name?.[0]}</div><div><small>HANDED OFF BY</small><b>{handoff.outgoingEmployee?.name}</b><span>{handoff.outgoingEmployee?.department}</span></div></div><div className="owner-connector"/><div className="owner-person"><div className="person-avatar purple">{handoff.incomingEmployee?.name?.[0]}</div><div><small>ASSIGNED TO</small><b>{handoff.incomingEmployee?.name}</b><span>{handoff.incomingEmployee?.department}</span></div></div></section>
      {overdue && <div className="overdue-card"><CircleAlert size={18}/><div><b>Past deadline</b><p>This handoff needs attention.</p></div></div>}
      {isAssignee && <section className="panel action-panel"><h2>Your next step</h2>{handoff.status === "Pending" && <><p>Review the context, then accept or reject responsibility.</p><button className="btn btn-primary btn-full" disabled={busy} onClick={()=>run("acknowledge")}><Check size={16}/> Acknowledge handoff</button><textarea value={reason} onChange={e=>setReason(e.target.value)} placeholder="Reason for rejection (if needed)" rows="2"/><button className="btn btn-danger-outline btn-full" disabled={busy || reason.trim().length<5} onClick={()=>run("reject",{reason})}><XCircle size={16}/> Reject handoff</button></>}
      {handoff.status === "Acknowledged" && <><p>You've accepted responsibility. Start working when ready.</p><button className="btn btn-primary btn-full" disabled={busy} onClick={()=>run("status",{status:"In Progress"})}><Play size={16}/> Start work</button></>}
      {handoff.status === "In Progress" && <><p>Mark the work complete when all pending items are resolved.</p><button className="btn btn-primary btn-full" disabled={busy} onClick={()=>run("status",{status:"Completed",progressNote:"Work completed by assignee."})}><Check size={16}/> Mark completed</button></>}
      {["Completed","Rejected"].includes(handoff.status) && <p>This handoff is {handoff.status.toLowerCase()}. No further action is required.</p>}</section>}
      {isCreator && handoff.status === "Pending" && <section className="panel action-panel"><h2>Manage handoff</h2><p>You can edit or remove this handoff until the incoming employee responds.</p><button className="btn btn-ghost btn-full" onClick={async()=>{if(confirm("Delete this pending handoff?")){try{await api.delete(`/handoffs/${id}`);navigate("/handoffs")}catch(e){setError(e.message)}}}}>Delete handoff</button></section>}
      </aside></div>
  </div>;
}
