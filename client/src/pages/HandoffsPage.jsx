import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Search, ArrowUpRight, CalendarDays, ArrowRight } from "lucide-react";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import ContinuityMeter from "../components/ContinuityMeter";
import EmptyState from "../components/EmptyState";

export default function HandoffsPage({ assignedOnly = false }) {
  const [params] = useSearchParams();
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [priority, setPriority] = useState("");
  const load = async () => { setLoading(true); try { const { data } = await api.get("/handoffs", { params: { scope: assignedOnly ? "assigned" : "all", search, status, priority, limit: 50 } }); setItems(data.handoffs); setError(""); } catch(e) { setError(e.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [assignedOnly, status, priority]);
  useEffect(() => { const timer = setTimeout(load, 300); return () => clearTimeout(timer); }, [search]);
  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">WORK TRANSFER</div><h1>{assignedOnly ? "Assigned to me" : "All handoffs"}</h1><p>{assignedOnly ? "Work your teammates have passed into your care." : "Every transfer, with the context to keep it moving."}</p></div><Link className="btn btn-primary" to="/create"><Plus size={17}/> New handoff</Link></div>
    <section className="panel table-panel"><div className="table-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search handoffs…"/></div><div className="filters"><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{["Pending","Acknowledged","In Progress","Completed","Rejected"].map(s => <option key={s}>{s}</option>)}</select><select value={priority} onChange={e => setPriority(e.target.value)}><option value="">All priorities</option>{["Low","Medium","High","Critical"].map(p => <option key={p}>{p}</option>)}</select></div></div>
    {error && <div className="inline-error">{error}</div>}
    {loading ? <div className="table-loading"><span className="spinner"/> Loading handoffs…</div> : items.length ? <div className="table-scroll"><table><thead><tr><th>HANDOFF</th><th>OWNER → ASSIGNEE</th><th>PRIORITY</th><th>STATUS</th><th>CONTINUITY</th><th>DEADLINE</th><th/></tr></thead><tbody>{items.map(h => <tr key={h._id}><td><Link className="handoff-title" to={`/handoffs/${h._id}`}>{h.title}<small>{h.category}</small></Link></td><td><div className="people-cell"><span className="tiny-avatar">{h.outgoingEmployee?.name?.[0]}</span><span>{h.outgoingEmployee?.name}</span><span className="arrow-muted">→</span><span className="tiny-avatar lavender">{h.incomingEmployee?.name?.[0]}</span><span>{h.incomingEmployee?.name}</span></div></td><td><span className={`priority ${h.priority.toLowerCase()}`}>{h.priority}</span></td><td><StatusBadge status={h.status}/></td><td><ContinuityMeter score={h.continuityScore} compact/></td><td><span className="date-cell"><CalendarDays size={14}/>{new Date(h.deadline).toLocaleDateString()}</span></td><td><Link className="row-arrow" to={`/handoffs/${h._id}`}><ArrowUpRight size={17}/></Link></td></tr>)}</tbody></table></div> : <EmptyState title="No handoffs found" description="Try changing your filters, or create the first handoff."/>}
    </section></div>;
}
