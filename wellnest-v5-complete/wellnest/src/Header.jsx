import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { C, NAV } from "./shared";
import { useC } from "./shared";
import { Srch, Av } from "./components";

export default function Header({ search, setSearch, toast }) {
  const [showN, setShowN] = useState(false);
  const [showP, setShowP] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { pats, msgs } = useC();
  const currentId = location.pathname.replace("/","");
  const pageLabel = NAV.find(n => n.id === currentId)?.label || "Dashboard";
  const msgCount  = msgs.reduce((s,m) => s + m.unread, 0);
  const critPats  = pats.filter(p => p.status === "Critical");

  const notifs = [
    ...critPats.map(p => ({ id:p.id, icon:"🚨", text:`${p.name} — Critical vitals in ${p.room}`, time:"Now", urgent:true, link:"/patients" })),
    { id:"n_inv", icon:"💊", text:"IV Cannula 18G stock below reorder threshold", time:"8 min ago", urgent:true,  link:"/inventory" },
    { id:"n_pay", icon:"📋", text:"Invoice INV-0048 (Omar Ali) is 8 days overdue", time:"1 hr ago",  urgent:false, link:"/payments" },
    { id:"n_sch", icon:"📅", text:"Dr. Ameena Karim has 3 appointments today",     time:"2 hrs ago", urgent:false, link:"/appointments" },
    { id:"n_nur", icon:"👩‍⚕️", text:"Nurse Yemi Adeyinka on leave — ward coverage needed", time:"3 hrs ago", urgent:false, link:"/nurses" },
  ];

  return (
    <header style={{ height:66, background:C.wh, borderBottom:`1px solid ${C.bo}`, display:"flex", alignItems:"center", padding:"0 28px", gap:14, position:"sticky", top:0, zIndex:50, boxShadow:"0 1px 8px rgba(0,90,80,.05)" }}>
      <div style={{ fontWeight:800, fontSize:16, color:C.navy, minWidth:180, display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ width:4, height:20, borderRadius:4, background:C.grd }} />
        {pageLabel}
      </div>
      <div style={{ flex:1, maxWidth:460 }}>
        <Srch val={search} set={setSearch} ph="Search patients, doctors, nurses, invoices…" w="100%" />
      </div>
      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ position:"relative" }}>
          <button onClick={() => { setShowN(v => !v); setShowP(false); }} style={{ width:40, height:40, borderRadius:12, background:C.tf, border:`1.5px solid ${C.bo}`, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}>
            <svg width={18} height={18} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            <span style={{ position:"absolute", top:-4, right:-4, width:18, height:18, background:C.rl, borderRadius:"50%", fontSize:10, fontWeight:800, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", border:"2px solid white" }}>{notifs.length}</span>
          </button>
          {showN && (
            <div onClick={e => e.stopPropagation()} style={{ position:"absolute", right:0, top:"calc(100% + 10px)", width:380, background:C.wh, borderRadius:18, boxShadow:C.shl, border:`1px solid ${C.bo}`, zIndex:200, overflow:"hidden" }}>
              <div style={{ padding:"15px 18px", borderBottom:`1px solid ${C.bo}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ fontWeight:800, fontSize:14, color:C.navy }}>Notifications</span>
                <span style={{ background:C.rbg, color:C.re, fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:20 }}>{notifs.filter(n=>n.urgent).length} urgent</span>
              </div>
              {notifs.map(n => (
                <div key={n.id} onClick={() => { navigate(n.link); setShowN(false); }} style={{ display:"flex", gap:12, padding:"12px 18px", borderBottom:`1px solid ${C.tf}`, background: n.urgent ? `${C.rbg}88` : "transparent", cursor:"pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.tf}
                  onMouseLeave={e => e.currentTarget.style.background = n.urgent ? `${C.rbg}88` : "transparent"}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{n.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12.5, color:C.navy, lineHeight:1.5, fontWeight: n.urgent ? 700 : 400 }}>{n.text}</div>
                    <div style={{ fontSize:11, color:C.mu, marginTop:3 }}>{n.time}</div>
                  </div>
                  {n.urgent && <span style={{ fontSize:10, fontWeight:700, color:C.re, background:C.rbg, padding:"2px 8px", borderRadius:20, alignSelf:"flex-start", whiteSpace:"nowrap" }}>URGENT</span>}
                </div>
              ))}
              <div style={{ padding:"11px 18px", textAlign:"center" }}>
                <button onClick={() => setShowN(false)} style={{ fontSize:12, color:C.teal, background:"none", border:"none", cursor:"pointer", fontWeight:700 }}>Dismiss all</button>
              </div>
            </div>
          )}
        </div>
        {msgCount > 0 && (
          <button onClick={() => navigate("/messages")} style={{ width:40, height:40, borderRadius:12, background:C.tf, border:`1.5px solid ${C.bo}`, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}>
            <svg width={18} height={18} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            <span style={{ position:"absolute", top:-4, right:-4, width:18, height:18, background:C.teal, borderRadius:"50%", fontSize:10, fontWeight:800, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", border:"2px solid white" }}>{msgCount}</span>
          </button>
        )}
        <div style={{ position:"relative" }}>
          <div onClick={() => { setShowP(v => !v); setShowN(false); }} style={{ display:"flex", alignItems:"center", gap:10, padding:"6px 14px", borderRadius:13, background:C.tf, border:`1.5px solid ${C.bo}`, cursor:"pointer" }}>
            <Av src="https://i.pravatar.cc/36?img=20" name="Alfredo Westervelt" size={32} />
            <div>
              <div style={{ fontSize:12.5, fontWeight:700, color:C.navy, lineHeight:1.2 }}>Alfredo Westervelt</div>
              <div style={{ fontSize:10, color:C.teal, fontWeight:600 }}>Administrator</div>
            </div>
            <svg width={13} height={13} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
          </div>
          {showP && (
            <div onClick={e => e.stopPropagation()} style={{ position:"absolute", right:0, top:"calc(100% + 10px)", width:200, background:C.wh, borderRadius:16, boxShadow:C.shl, border:`1px solid ${C.bo}`, zIndex:200, overflow:"hidden" }}>
              {[["👤","My Profile"],["⚙️","Settings"],["🔐","Security"],["—",""],["🚪","Sign Out"]].map(([ic,label]) =>
                label === "" ? <div key="sep" style={{ height:1, background:C.bo }} /> :
                <div key={label} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 16px", fontSize:13, color:C.navy, cursor:"pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.tf}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <span>{ic}</span><span>{label}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
