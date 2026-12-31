import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import api from "../services/api";
import EmptyState from "../components/EmptyState";
export default function ActivityPage() {
  const [items,setItems]=useState([]); const [error,setError]=useState("");
  useEffect(()=>{api.get("/handoffs",{params:{limit:50}}).then(async r=>{const all=await Promise.all(r.data.handoffs.map(h=>api.get(`/handoffs/${h._id}/activities`).then(x=>x.data.activities).catch(()=>[])));setItems(all.flat().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))) }).catch(e=>setError(e.message))},[]);
  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">WHAT'S HAPPENING</div><h1>Activity <em>history.</em></h1><p>A running record of handoffs and ownership changes.</p></div></div>{error&&<div className="inline-error">{error}</div>}<section className="panel activity-full">{items.length?<div className="timeline">{items.map(a=><div className="timeline-item" key={a._id}><div className="timeline-marker"/><div><b>{a.description}</b><p>{a.performedBy?.name || "Team member"} · {new Date(a.createdAt).toLocaleString()}</p></div></div>)}</div>:<EmptyState title="No activity recorded" description="Handoff events will appear here."/>}</section></div>;
}
