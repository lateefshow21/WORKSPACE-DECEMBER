import { Link, useLocation } from "react-router-dom";
import { C, NAV } from "./shared";
import { useC } from "./shared";

export default function Sidebar() {
  const location = useLocation();
  const { msgs } = useC();
  const msgCount = msgs.reduce((s,m) => s + m.unread, 0);

  return (
    <aside style={{ width:230, minHeight:"100vh", background:C.gnv, padding:"0 0 24px", display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, zIndex:100, boxShadow:"4px 0 24px rgba(0,0,0,.18)" }}>
      <div style={{ padding:"20px 18px 16px", borderBottom:"1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:40, height:40, borderRadius:13, background:C.grd, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>🏥</div>
          <div>
            <div style={{ fontWeight:800, fontSize:17, color:"#fff", letterSpacing:-.3 }}>WellNest</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,.35)" }}>HMS v5.0 · Secure</div>
          </div>
        </div>
      </div>
      <nav style={{ flex:1, padding:"10px 8px", overflowY:"auto" }}>
        <div style={{ fontSize:9.5, fontWeight:700, color:"rgba(255,255,255,.28)", letterSpacing:1.4, padding:"0 10px", marginBottom:6, marginTop:6 }}>NAVIGATION</div>
        {NAV.map(item => {
          const on = location.pathname === `/${item.id}`;
          return (
            <Link key={item.id} to={`/${item.id}`} style={{ textDecoration:"none" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 11px", borderRadius:11, margin:"1px 0", background: on ? "rgba(0,184,169,.18)" : "transparent", color: on ? "#fff" : "rgba(255,255,255,.52)", fontWeight: on ? 700 : 500, fontSize:13, transition:"all .18s", borderLeft: on ? `3px solid ${C.teal}` : "3px solid transparent" }}>
                <svg width={17} height={17} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0 }}><path d={item.ic} /></svg>
                <span style={{ flex:1 }}>{item.label}</span>
                {item.badge && msgCount > 0 && (
                  <span style={{ background:C.rl, color:"#fff", borderRadius:"50%", width:18, height:18, fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>{msgCount}</span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>
      <div style={{ margin:"0 10px", padding:"12px 14px", borderRadius:13, background:"rgba(0,184,169,.1)", border:"1px solid rgba(0,184,169,.2)" }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.teal, marginBottom:2 }}>🔒 Secure Connection</div>
        <div style={{ fontSize:10, color:"rgba(255,255,255,.32)" }}>Last sync: just now · TLS 1.3</div>
      </div>
    </aside>
  );
}
