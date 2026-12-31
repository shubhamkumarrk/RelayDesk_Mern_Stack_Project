import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import EmptyState from "../components/EmptyState";
export default function NotificationsPage() {
  const [items,setItems]=useState([]); const [error,setError]=useState("");
  const load=()=>api.get("/dashboard/notifications").then(r=>setItems(r.data.notifications)).catch(e=>setError(e.message));
  useEffect(()=>{load()},[]);
  const mark=async id=>{try{await api.patch(`/dashboard/notifications/${id}/read`);load()}catch(e){setError(e.message)}};
  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">STAY IN THE LOOP</div><h1>Your <em>notifications.</em></h1><p>Updates about handoffs that need your attention.</p></div></div>{error&&<div className="inline-error">{error}</div>}<section className="panel notification-list">{items.length?items.map(n=><div className={`notification-item ${n.isRead?"read":""}`} key={n._id}><div className="notification-icon"><Bell size={17}/></div><div className="notification-copy"><b>{n.title}</b><p>{n.message}</p><small>{new Date(n.createdAt).toLocaleString()}</small>{n.relatedHandoff&&<Link to={`/handoffs/${n.relatedHandoff._id}`}>Open handoff</Link>}</div>{!n.isRead&&<button className="mark-read" onClick={()=>mark(n._id)}><Check size={15}/> Mark read</button>}</div>):<EmptyState title="You're all caught up" description="New handoff updates will appear here."/>}</section></div>;
}
