import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { C } from "../theme";
import { NAV } from "../data";
import { Av } from "./ui";
import { useC } from "../context/AppContext";

export default function Header({ toast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const page = location.pathname.replace("/", "") || "dashboard";
  const [showNotif, setShowNotif] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [q, setQ] = useState("");
  const searchRef = useRef(null);
  const { pats, docs, nurses, inv, pays, labOrders, appts } = useC();

  useEffect(() => {
    if (showSearch && searchRef.current) searchRef.current.focus();
  }, [showSearch]);

  // Global search results
  const results = q.length > 1 ? [
    ...pats.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.diagnosis.toLowerCase().includes(q.toLowerCase())).slice(0, 3).map(p => ({ type: "Patient", label: p.name, sub: `${p.diagnosis} · ${p.room}`, icon: "👤", link: "/patients", color: C.bl })),
    ...docs.filter(d => d.name.toLowerCase().includes(q.toLowerCase()) || d.spec.toLowerCase().includes(q.toLowerCase())).slice(0, 2).map(d => ({ type: "Doctor", label: d.name, sub: d.spec, icon: "🩺", link: "/doctors", color: C.teal })),
    ...nurses.filter(n => n.name.toLowerCase().includes(q.toLowerCase()) || n.dept.toLowerCase().includes(q.toLowerCase())).slice(0, 2).map(n => ({ type: "Nurse", label: n.name, sub: `${n.grade} · ${n.dept}`, icon: "🩹", link: "/nurses", color: C.gr })),
  ] : [];

  // Notifications derived from real data
  const critPats = pats.filter(p => p.status === "Critical");
  const statLabs = labOrders ? labOrders.filter(l => l.priority === "STAT" && l.status !== "Completed") : [];
  const lowInv = inv.filter(i => i.stock <= i.reorder);
  const overduePayments = pays.filter(p => p.status === "Overdue");

  const notifs = [
    ...critPats.map(p => ({ icon: "🚨", text: `CRITICAL: ${p.name} — ${p.diagnosis} (${p.room})`, time: "Live", urgent: true, link: "/patients" })),
    ...statLabs.map(l => ({ icon: "🧪", text: `STAT Lab pending: ${l.test} for ${l.patientName}`, time: "Pending", urgent: true, link: "/patients" })),
    ...(lowInv.length > 0 ? [{ icon: "📦", text: `${lowInv.length} inventory item${lowInv.length > 1 ? "s" : ""} below reorder threshold`, time: "Today", urgent: lowInv.length > 4, link: "/inventory" }] : []),
    ...(overduePayments.length > 0 ? [{ icon: "💳", text: `${overduePayments.length} invoice${overduePayments.length > 1 ? "s" : ""} overdue — finance follow-up needed`, time: "Today", urgent: true, link: "/payments" }] : []),
    { icon: "📋", text: "3 patients have discharge criteria met today", time: "This morning", urgent: false, link: "/patients" },
    { icon: "💊", text: "Medication round scheduled — Ward A, 20:00", time: "Tonight", urgent: false, link: "/nurses" },
  ];
  const urgentCount = notifs.filter(n => n.urgent).length;

  const pageName = NAV.find(n => n.id === page)?.label || "Dashboard";
  const breadcrumbs = page !== "dashboard" ? ["Home", pageName] : ["Home"];

  return (
    <header style={{ height: 64, background: C.wh, borderBottom: `1px solid ${C.bo}`, display: "flex", alignItems: "center", padding: "0 28px", gap: 14, position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 8px rgba(0,90,80,.04)" }}>

      {/* Left — page name + breadcrumb */}
      <div style={{ minWidth: 180 }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, lineHeight: 1.1 }}>{pageName}</div>
        <div style={{ fontSize: 10.5, color: C.mu, marginTop: 1 }}>
          {breadcrumbs.map((b, i) => (
            <span key={b}>
              {i > 0 && <span style={{ margin: "0 4px", opacity: .4 }}>›</span>}
              <span style={{ opacity: i === breadcrumbs.length - 1 ? 1 : .5 }}>{b}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Global search */}
      <div style={{ flex: 1, maxWidth: 440, position: "relative" }}>
        {showSearch ? (
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.tf, borderRadius: 13, padding: "9px 14px", border: `2px solid ${C.teal}`, boxShadow: `0 0 0 3px ${C.tb}` }}>
              <svg width={14} height={14} fill="none" stroke={C.teal} strokeWidth={2} viewBox="0 0 24 24"><circle cx={11} cy={11} r={8} /><path d="m21 21-4.35-4.35" /></svg>
              <input ref={searchRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search patients, doctors, nurses…" style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, color: C.navy, width: "100%" }} />
              <button onClick={() => { setShowSearch(false); setQ(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 16, padding: 0, lineHeight: 1 }}>×</button>
            </div>
            {results.length > 0 && (
              <div style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, background: C.wh, borderRadius: 16, boxShadow: C.shl, border: `1px solid ${C.bo}`, overflow: "hidden", zIndex: 200 }}>
                {results.map((r, i) => (
                  <div key={i} onClick={() => { navigate(r.link); setShowSearch(false); setQ(""); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderBottom: i < results.length - 1 ? `1px solid ${C.tf}` : "none", cursor: "pointer", transition: "background .15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.tf}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span style={{ width: 32, height: 32, borderRadius: 10, background: `${r.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{r.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{r.label}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{r.sub}</div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 10, background: `${r.color}18`, color: r.color }}>{r.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => setShowSearch(true)} style={{ display: "flex", alignItems: "center", gap: 8, background: C.tf, borderRadius: 13, padding: "9px 16px", border: `1.5px solid ${C.bo}`, cursor: "pointer", width: "100%", transition: "all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.tl; e.currentTarget.style.background = C.tb; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.bo; e.currentTarget.style.background = C.tf; }}>
            <svg width={14} height={14} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><circle cx={11} cy={11} r={8} /><path d="m21 21-4.35-4.35" /></svg>
            <span style={{ fontSize: 13, color: C.mu }}>Search patients, doctors, nurses…</span>
            <span style={{ marginLeft: "auto", fontSize: 10, color: C.gh, background: C.bo, padding: "2px 7px", borderRadius: 7, fontWeight: 600 }}>⌘K</span>
          </button>
        )}
      </div>

      {/* Right side actions */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>

        {/* Quick stat chips */}
        <div style={{ display: "flex", gap: 6, marginRight: 4 }}>
          {critPats.length > 0 && (
            <button onClick={() => navigate("/patients")} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 10, background: C.rbg, border: `1px solid #fca5a5`, cursor: "pointer", fontSize: 11, fontWeight: 700, color: C.re }}>
              🚨 {critPats.length} Critical
            </button>
          )}
          {statLabs.length > 0 && (
            <button onClick={() => navigate("/patients")} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 10, background: C.pbg, border: `1px solid ${C.pl}30`, cursor: "pointer", fontSize: 11, fontWeight: 700, color: C.pu }}>
              🧪 {statLabs.length} STAT
            </button>
          )}
        </div>

        {/* Notifications */}
        <div style={{ position: "relative" }}>
          <button onClick={() => setShowNotif(v => !v)} style={{ width: 38, height: 38, borderRadius: 12, background: showNotif ? C.tb : C.tf, border: `1.5px solid ${showNotif ? C.tl : C.bo}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", transition: "all .2s" }}>
            <svg width={17} height={17} fill="none" stroke={showNotif ? C.teal : C.mu} strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            {urgentCount > 0 && <span style={{ position: "absolute", top: -5, right: -5, width: 18, height: 18, background: C.rl, borderRadius: "50%", fontSize: 9, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" }}>{urgentCount}</span>}
          </button>

          {showNotif && (
            <div onClick={e => e.stopPropagation()} style={{ position: "absolute", right: 0, top: "calc(100% + 10px)", width: 380, background: C.wh, borderRadius: 20, boxShadow: C.shl, border: `1px solid ${C.bo}`, zIndex: 200, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontWeight: 800, fontSize: 15, color: C.navy }}>Notifications</span>
                  {urgentCount > 0 && <span style={{ marginLeft: 8, fontSize: 10, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 8px", borderRadius: 10 }}>{urgentCount} urgent</span>}
                </div>
                <button onClick={() => setShowNotif(false)} style={{ fontSize: 11, color: C.teal, background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>Mark all read</button>
              </div>
              <div style={{ maxHeight: 340, overflowY: "auto" }}>
                {notifs.map((n, i) => (
                  <div key={i} onClick={() => { if (n.link) { navigate(n.link); setShowNotif(false); } }} style={{ display: "flex", gap: 12, padding: "13px 20px", borderBottom: `1px solid ${C.tf}`, background: n.urgent ? "rgba(239,68,68,.03)" : "transparent", cursor: n.link ? "pointer" : "default", transition: "background .15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.tf}
                    onMouseLeave={e => e.currentTarget.style.background = n.urgent ? "rgba(239,68,68,.03)" : "transparent"}>
                    <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{n.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12.5, color: C.navy, lineHeight: 1.5, fontWeight: n.urgent ? 600 : 400 }}>{n.text}</div>
                      <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{n.time}</div>
                    </div>
                    {n.urgent && <span style={{ fontSize: 9, fontWeight: 800, color: C.re, background: C.rbg, padding: "2px 7px", borderRadius: 10, alignSelf: "flex-start", whiteSpace: "nowrap", marginTop: 3 }}>URGENT</span>}
                  </div>
                ))}
              </div>
              <div style={{ padding: "12px 20px", textAlign: "center", borderTop: `1px solid ${C.bo}` }}>
                <button onClick={() => setShowNotif(false)} style={{ fontSize: 12, color: C.teal, background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>View all notifications →</button>
              </div>
            </div>
          )}
        </div>

        {/* User profile */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px", borderRadius: 13, background: C.tf, border: `1.5px solid ${C.bo}`, cursor: "pointer", transition: "all .2s" }}
          onMouseEnter={e => { e.currentTarget.style.background = C.tb; e.currentTarget.style.borderColor = C.tl; }}
          onMouseLeave={e => { e.currentTarget.style.background = C.tf; e.currentTarget.style.borderColor = C.bo; }}>
          <div style={{ position: "relative" }}>
            <Av src="https://i.pravatar.cc/36?img=20" name="Alfredo Westervelt" size={32} />
            <span style={{ position: "absolute", bottom: 0, right: 0, width: 9, height: 9, borderRadius: "50%", background: C.gl, border: "2px solid white" }} />
          </div>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: C.navy, lineHeight: 1.2 }}>Alfredo Westervelt</div>
            <div style={{ fontSize: 10, color: C.teal, fontWeight: 600 }}>Administrator</div>
          </div>
          <svg width={12} height={12} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>
    </header>
  );
}
