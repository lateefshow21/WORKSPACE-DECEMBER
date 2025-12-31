import { useState } from "react";
import { C, card, DEPTS, DEPT_ICONS } from "../shared";
import { Btn, Modal, IF, PBar } from "../components";

export default function Departments() {
  const [sel, setSel] = useState(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Departments</h2>
        <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{DEPTS.length} departments · {DEPTS.reduce((s, d) => s + d.doctors, 0)} doctors · {DEPTS.reduce((s, d) => s + d.beds, 0)} beds</p>
      </div>
      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: 14, color: C.navy, marginBottom: 16 }}>Bed Occupancy Overview</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {DEPTS.map(dept => (
            <div key={dept.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 20, width: 28, flexShrink: 0 }}>{DEPT_ICONS[dept.icon]}</span>
              <div style={{ width: 180, flexShrink: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: C.navy }}>{dept.name}</div>
                <div style={{ fontSize: 11, color: C.mu }}>{dept.occupied}/{dept.beds} beds</div>
              </div>
              <div style={{ flex: 1 }}><PBar val={dept.occupied} max={dept.beds} color={dept.color} /></div>
              <Btn ch="View" v="ghost" sz="sm" onClick={() => setSel(dept)} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
        {DEPTS.map(dept => {
          const occ = Math.round((dept.occupied / dept.beds) * 100);
          return (
            <div key={dept.id} onClick={() => setSel(dept)} style={{ ...card, cursor: "pointer", transition: "all .22s", borderTop: `4px solid ${dept.color}` }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div style={{ width: 50, height: 50, borderRadius: 14, background: `${dept.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>{DEPT_ICONS[dept.icon]}</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: C.navy }}>{dept.name}</div>
                  <div style={{ fontSize: 12, color: C.mu }}>{dept.head}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
                {[["Doctors", dept.doctors, "👨‍⚕️"], ["Nurses", dept.nurses, "👩‍⚕️"], ["Beds", dept.beds, "🛏️"]].map(([l, v, ic]) => (
                  <div key={l} style={{ background: C.tf, borderRadius: 10, padding: "10px 6px", textAlign: "center", border: `1px solid ${C.bo}` }}>
                    <div style={{ fontSize: 14, marginBottom: 2 }}>{ic}</div>
                    <div style={{ fontWeight: 700, fontSize: 18, color: C.navy, lineHeight: 1 }}>{v}</div>
                    <div style={{ fontSize: 10, color: C.mu, marginTop: 1 }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: C.mu, marginBottom: 6, fontWeight: 500 }}>
                <span>Bed Occupancy</span>
                <span style={{ fontWeight: 700, color: occ > 85 ? C.re : occ > 65 ? C.am : dept.color }}>{occ}%</span>
              </div>
              <PBar val={dept.occupied} max={dept.beds} color={dept.color} />
            </div>
          );
        })}
      </div>
      {sel && (
        <Modal title={`${DEPT_ICONS[sel.icon]} ${sel.name}`} sub={`Head: ${sel.head}`} onClose={() => setSel(null)} width={520}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px", marginBottom: 20 }}>
            <IF label="Department Head" value={sel.head} />   <IF label="Total Doctors"   value={sel.doctors} />
            <IF label="Total Nurses"    value={sel.nurses} /> <IF label="Total Beds"      value={sel.beds} />
            <IF label="Occupied Beds"   value={sel.occupied} /><IF label="Available Beds" value={sel.beds - sel.occupied} />
            <IF label="Occupancy Rate"  value={`${Math.round((sel.occupied / sel.beds) * 100)}%`} />
          </div>
          <PBar val={sel.occupied} max={sel.beds} color={sel.color} />
          <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "flex-end" }}>
            <Btn ch="Close"           v="outline"  onClick={() => setSel(null)} />
            <Btn ch="Edit Department" v="primary"  onClick={() => setSel(null)} />
          </div>
        </Modal>
      )}
    </div>
  );
}
