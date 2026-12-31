import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Bell, ChevronDown, ClipboardList, Command, LayoutDashboard, LogOut, Plus, Settings2, Users, BarChart3, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/handoffs", label: "All handoffs", icon: ClipboardList },
    { to: "/assigned", label: "Assigned to me", icon: Users },
    { to: "/create", label: "Create handoff", icon: Plus },
    { to: "/activity", label: "Activity history", icon: Activity },
    { to: "/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/notifications", label: "Notifications", icon: Bell }
  ];
  const signOut = async () => { await logout(); navigate("/login"); };
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Command size={20}/></div><span>relay<span className="brand-light">desk</span></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace-switch"><div className="workspace-avatar">O</div><div><b>Operations team</b><small>Free workspace</small></div><ChevronDown size={15}/></div>
      <nav className="main-nav">{nav.map(item => <NavLink key={item.to} to={item.to} end={item.to === "/"} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><item.icon size={18}/><span>{item.label}</span>{item.to === "/notifications" && <i className="nav-dot"/>}</NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon">✦</div><b>Keep work moving</b><p>Good handoffs make better teams.</p></div>
        <button className="profile-row" onClick={() => navigate("/profile")}><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div className="profile-copy"><b>{user?.name}</b><small>{user?.role === "admin" ? "Workspace admin" : user?.department || "Employee"}</small></div><Settings2 size={17}/></button>
        <button className="logout-link" onClick={signOut}><LogOut size={16}/> Sign out</button>
      </div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button><div className="breadcrumb">Workspace <span>/</span> <b>Operations</b></div><div className="topbar-right"><span className="live-pill"><i/> All systems operational</span><button className="icon-button" onClick={() => navigate("/notifications")} aria-label="Notifications"><Bell size={18}/></button><div className="top-avatar">{user?.name?.[0]?.toUpperCase()}</div></div></header>
      <div className="content"><Outlet/></div>
    </main>
  </div>;
}
