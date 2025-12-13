import { Link, useLocation } from "react-router-dom";
import { C } from "../theme";
import { NAV } from "../data";
import { useC } from "../context/AppContext";

const NAV_GROUPS = [
  { label: "OVERVIEW", items: ["dashboard"] },
  { label: "CLINICAL", items: ["appointments", "patients", "doctors", "nurses"] },
  { label: "OPERATIONS", items: ["departments", "schedule", "inventory"] },
  { label: "FINANCE & COMMS", items: ["payments", "messages"] },
];

export default function Sidebar({ msgCount }) {
  const location = useLocation();
  const active = location.pathname.replace("/", "") || "dashboard";
  const { pats, inv, pays, nurses, labOrders } = useC();

  const criticalPats = pats ? pats.filter(p => p.status === "Critical").length : 0;
  const lowInvItems = inv ? inv.filter(i => i.stock <= i.reorder).length : 0;
  const overduePays = pays ? pays.filter(p => p.status === "Overdue").length : 0;
  const statLabs = labOrders ? labOrders.filter(l => l.priority === "STAT" && l.status !== "Completed").length : 0;

  const getBadge = (id) => {
    if (id === "messages" && msgCount > 0) return { val: msgCount, c: C.rl };
    if (id === "patients" && criticalPats > 0) return { val: criticalPats, c: C.rl };
    if (id === "inventory" && lowInvItems > 0) return { val: lowInvItems, c: C.am };
    if (id === "payments" && overduePays > 0) return { val: overduePays, c: C.am };
    return null;
  };

  return (
    <aside style={{ width: 242, minHeight: "100vh", background: C.gnv, padding: "0 0 24px", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, zIndex: 100, boxShadow: "4px 0 28px rgba(0,0,0,.2)" }}>

      {/* Logo */}
      <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid rgba(255,255,255,.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: C.grd, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(0,184,169,.45)", flexShrink: 0 }}>
            <svg width={22} height={22} fill="none" stroke="#fff" strokeWidth={2.5} viewBox="0 0 24 24" strokeLinecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 18, color: "#fff", letterSpacing: -.4, lineHeight: 1.1 }}>WellNest</div>
            <div style={{ fontSize: 9.5, color: "rgba(255,255,255,.35)", fontWeight: 600, letterSpacing: .5 }}>HMS v5.0 · 2028</div>
          </div>
        </div>
      </div>

      {/* Live status bar */}
      <div style={{ padding: "10px 18px 8px" }}>
        <div style={{ padding: "8px 12px", borderRadius: 12, background: "rgba(0,184,169,.08)", border: "1px solid rgba(0,184,169,.14)", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#22a366", display: "inline-block", boxShadow: "0 0 0 2px rgba(34,163,102,.3)", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontWeight: 600 }}>System Live</span>
          {criticalPats > 0 && (
            <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 800, color: "#f87171", background: "rgba(239,68,68,.15)", padding: "2px 8px", borderRadius: 10 }}>
              🚨 {criticalPats} critical
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "6px 10px", overflowY: "auto" }}>
        {NAV_GROUPS.map(g => {
          const groupItems = NAV.filter(n => g.items.includes(n.id));
          return (
            <div key={g.label} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,.22)", letterSpacing: 1.6, padding: "8px 12px 4px", textTransform: "uppercase" }}>{g.label}</div>
              {groupItems.map(item => {
                const on = active === item.id;
                const badge = getBadge(item.id);
                const isNew = item.id === "nurses";
                return (
                  <Link key={item.id} to={`/${item.id}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 12, margin: "1px 0", background: on ? "rgba(0,184,169,.16)" : "transparent", color: on ? "#fff" : "rgba(255,255,255,.48)", fontWeight: on ? 700 : 500, fontSize: 13, transition: "all .18s", borderLeft: on ? `3px solid ${C.teal}` : "3px solid transparent", textDecoration: "none", position: "relative" }}
                    onMouseEnter={e => { if (!on) { e.currentTarget.style.background = "rgba(255,255,255,.06)"; e.currentTarget.style.color = "rgba(255,255,255,.8)"; } }}
                    onMouseLeave={e => { if (!on) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,.48)"; } }}>
                    <svg width={17} height={17} fill="none" stroke="currentColor" strokeWidth={on ? 2.2 : 1.8} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: on ? 1 : .7 }}>
                      <path d={item.ic} />
                    </svg>
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {badge && (
                      <span style={{ fontSize: 10, fontWeight: 800, minWidth: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", background: badge.c, color: "#fff", borderRadius: "50%", padding: "0 4px" }}>{badge.val}</span>
                    )}
                    {isNew && !badge && (
                      <span style={{ fontSize: 9, fontWeight: 800, background: C.grd, color: "#fff", padding: "2px 7px", borderRadius: 8, letterSpacing: .3 }}>NEW</span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Hospital info footer */}
      <div style={{ margin: "0 10px 0", padding: "13px 14px", borderRadius: 14, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.5)", marginBottom: 6 }}>WellNest Memorial Hospital</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {[
            { icon: "🏥", label: `${pats ? pats.filter(p => !["Discharged", "Outpatient"].includes(p.status)).length : 0} inpatients` },
            { icon: "🩺", label: `${nurses ? nurses.filter(n => n.status === "On Duty").length : 0} nurses on duty` },
            { icon: "🔬", label: statLabs > 0 ? `${statLabs} STAT labs pending` : "Labs up to date" },
          ].map(r => (
            <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 11 }}>{r.icon}</span>
              <span style={{ fontSize: 10.5, color: "rgba(255,255,255,.3)", fontWeight: 500 }}>{r.label}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
