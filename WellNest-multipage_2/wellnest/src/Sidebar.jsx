import { Link, useLocation } from "react-router-dom";
import { C, NAV } from "../shared";
import { useC } from "../shared";

export default function Sidebar() {
  const location = useLocation();
  const { msgs } = useC();
  const msgCount = msgs.reduce((s, m) => s + m.unread, 0);

  return (
    <aside style={{ width: 230, minHeight: "100vh", background: C.gnv, padding: "0 0 24px", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, zIndex: 100, boxShadow: "4px 0 24px rgba(0,0,0,.18)" }}>
      <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: C.grd, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏥</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17, color: "#fff", letterSpacing: -.3 }}>WellNest</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.35)" }}>HMS v2.0</div>
          </div>
        </div>
      </div>
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,.28)", letterSpacing: 1.2, padding: "0 10px", marginBottom: 8, marginTop: 4 }}>MAIN MENU</div>
        {NAV.map(item => {
          const on = location.pathname === `/${item.id}`;
          return (
            <Link key={item.id} to={`/${item.id}`} style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", width: "100%", borderRadius: 12, margin: "1px 0", textAlign: "left", background: on ? "rgba(0,184,169,.2)" : "transparent", color: on ? "#fff" : "rgba(255,255,255,.5)", fontWeight: on ? 700 : 500, fontSize: 13.5, transition: "all .2s", borderLeft: on ? `3px solid ${C.teal}` : "3px solid transparent" }}>
                <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={item.ic} /></svg>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && msgCount > 0 && (
                  <span style={{ background: C.rl, color: "#fff", borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{msgCount}</span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>
      <div style={{ margin: "0 12px", padding: "14px 16px", borderRadius: 14, background: "rgba(0,184,169,.1)", border: "1px solid rgba(0,184,169,.18)" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.teal, marginBottom: 3 }}>🔒 Secure Connection</div>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,.35)" }}>Last sync: just now</div>
      </div>
    </aside>
  );
}
