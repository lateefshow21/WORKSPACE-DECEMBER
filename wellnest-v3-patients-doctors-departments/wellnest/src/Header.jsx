import { useState } from "react";
import { useLocation } from "react-router-dom";
import { C, NAV } from "../shared";
import { Srch, Av } from "../components";

export default function Header({ search, setSearch, toast }) {
  const [showN, setShowN] = useState(false);
  const location = useLocation();
  const currentId = location.pathname.replace("/", "");
  const pageLabel = NAV.find(n => n.id === currentId)?.label || "Dashboard";

  const notifs = [
    { id: 1, icon: "🚨", text: "Ocean Lupre — Critical vitals alert in ICU-3",      time: "2 min ago",  urgent: true  },
    { id: 2, icon: "💊", text: "IV Cannula 18G stock below reorder threshold",       time: "8 min ago",  urgent: true  },
    { id: 3, icon: "📋", text: "Invoice INV-0048 is 8 days overdue",                 time: "1 hr ago",   urgent: false },
    { id: 4, icon: "📅", text: "Dr. Ameena Karim has 3 appointments today",          time: "2 hrs ago",  urgent: false },
  ];

  return (
    <header style={{ height: 66, background: C.wh, borderBottom: `1px solid ${C.bo}`, display: "flex", alignItems: "center", padding: "0 28px", gap: 16, position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 8px rgba(0,90,80,.05)" }}>
      <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, minWidth: 200 }}>{pageLabel}</div>
      <div style={{ flex: 1, maxWidth: 440 }}>
        <Srch val={search} set={setSearch} ph="Search patients, doctors, invoices…" w="100%" />
      </div>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ position: "relative" }}>
          <button onClick={() => setShowN(v => !v)} style={{ width: 40, height: 40, borderRadius: 12, background: C.tf, border: `1.5px solid ${C.bo}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <svg width={18} height={18} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            <span style={{ position: "absolute", top: -4, right: -4, width: 18, height: 18, background: C.rl, borderRadius: "50%", fontSize: 10, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" }}>4</span>
          </button>
          {showN && (
            <div onClick={e => e.stopPropagation()} style={{ position: "absolute", right: 0, top: "calc(100% + 10px)", width: 360, background: C.wh, borderRadius: 18, boxShadow: C.shl, border: `1px solid ${C.bo}`, zIndex: 200, overflow: "hidden" }}>
              <div style={{ padding: "16px 18px", borderBottom: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: 14, color: C.navy }}>Notifications</span>
                <button onClick={() => setShowN(false)} style={{ fontSize: 11, color: C.teal, background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>Dismiss all</button>
              </div>
              {notifs.map(n => (
                <div key={n.id} style={{ display: "flex", gap: 12, padding: "13px 18px", borderBottom: `1px solid ${C.tf}`, background: n.urgent ? C.rbg + "66" : "transparent", cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.tf}
                  onMouseLeave={e => e.currentTarget.style.background = n.urgent ? C.rbg + "66" : "transparent"}>
                  <span style={{ fontSize: 20, flexShrink: 0 }}>{n.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, color: C.navy, lineHeight: 1.5, fontWeight: n.urgent ? 700 : 400 }}>{n.text}</div>
                    <div style={{ fontSize: 11, color: C.mu, marginTop: 3 }}>{n.time}</div>
                  </div>
                  {n.urgent && <span style={{ fontSize: 10, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 8px", borderRadius: 20, alignSelf: "flex-start", whiteSpace: "nowrap" }}>URGENT</span>}
                </div>
              ))}
              <div style={{ padding: "12px 18px", textAlign: "center" }}>
                <button style={{ fontSize: 12, color: C.teal, background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>View all notifications →</button>
              </div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 14px", borderRadius: 14, background: C.tf, border: `1.5px solid ${C.bo}`, cursor: "pointer" }}>
          <Av src="https://i.pravatar.cc/36?img=20" name="Alfredo Westervelt" size={34} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, lineHeight: 1.2 }}>Alfredo Westervelt</div>
            <div style={{ fontSize: 10, color: C.teal, fontWeight: 600 }}>Administrator</div>
          </div>
          <svg width={14} height={14} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>
    </header>
  );
}
