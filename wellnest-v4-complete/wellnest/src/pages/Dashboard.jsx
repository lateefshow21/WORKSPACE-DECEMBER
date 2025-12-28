import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { C, card, CHART_AGE, CHART_REV, CHART_PIE, CAL } from "../shared";
import { useC } from "../shared";
import { Btn, Badge, Av } from "../components";

const SC = ({ label, value, change, sub, pos, icon, color }) => (
  <div style={{ ...card, flex: 1, minWidth: 0, position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: `${color || C.teal}15`, pointerEvents: "none" }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color || C.teal}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
      <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: pos ? C.gbg : C.rbg, color: pos ? C.gr : C.re }}>{pos ? "↑" : "↓"} {change}</span>
    </div>
    <div style={{ fontWeight: 800, fontSize: 28, color: C.navy, marginBottom: 3, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 12, color: C.mu, fontWeight: 500 }}>{label}</div>
    <div style={{ fontSize: 11, color: C.gh, marginTop: 3 }}>{sub}</div>
  </div>
);

export default function Dashboard() {
  const [selDay, setSelDay] = useState(20);
  const { docs, pats } = useC();
  const navigate = useNavigate();
  const crit = pats.filter(p => p.status === "Critical").length;
  const wds = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const calDays = Array.from({ length: 35 }, (_, i) => { const d = i - 1; return d < 1 || d > 31 ? null : d; });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {crit > 0 && (
        <div style={{ background: C.rbg, border: `1px solid #f5b8b8`, borderRadius: 14, padding: "12px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20 }}>🚨</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.re }}>{crit} critical patient{crit > 1 ? "s" : ""} require immediate attention.</span>
          <Btn ch="View Patients →" v="danger" sz="sm" onClick={() => navigate("/patients")} style={{ marginLeft: "auto" }} />
        </div>
      )}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <SC label="Total Invoices"  value="1,287" change="+2.14%" sub="56 more than yesterday"  pos icon="🧾" color={C.teal} />
        <SC label="Total Patients"  value={pats.length} change="+3.78%" sub="45 more than yesterday" pos icon="👤" color={C.bl} />
        <SC label="Appointments"    value="128"   change="-1.56%" sub="18 less than yesterday"      icon="📅" color={C.am} />
        <SC label="Beds Occupied"   value="315"   change="+1.64%" sub="56 more than yesterday"  pos icon="🛏️" color={C.navy} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18 }}>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div><div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Patient Overview</div><div style={{ fontSize: 11, color: C.mu }}>by Age Stages</div></div>
            <select style={{ fontSize: 12, border: `1px solid ${C.bo}`, borderRadius: 8, padding: "5px 10px", background: C.tf, color: C.teal, fontWeight: 600, outline: "none", cursor: "pointer" }}><option>Last 8 Days</option><option>Last 30 Days</option></select>
          </div>
          <div style={{ display: "flex", gap: 14, marginBottom: 10 }}>
            {[["Child", C.tl], ["Adult", C.teal], ["Elderly", C.navy]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: C.sl }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={CHART_AGE} barSize={9} barGap={2}>
              <XAxis dataKey="d" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${C.bo}`, fontSize: 12 }} />
              <Bar dataKey="Child"  fill={C.tl}   radius={[4, 4, 0, 0]} />
              <Bar dataKey="Adult"  fill={C.teal}  radius={[4, 4, 0, 0]} />
              <Bar dataKey="Elderly" fill={C.navy} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Revenue Overview</div>
            <div style={{ display: "flex", gap: 3 }}>
              {["Week", "Month", "Year"].map((t, i) => (
                <button key={t} style={{ padding: "5px 10px", borderRadius: 8, border: "none", cursor: "pointer", background: i === 0 ? C.teal : "transparent", color: i === 0 ? "#fff" : C.mu, fontWeight: 600, fontSize: 12, fontFamily: "inherit" }}>{t}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={CHART_REV}>
              <defs>
                <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.navy} stopOpacity={.14} /><stop offset="95%" stopColor={C.navy} stopOpacity={0} /></linearGradient>
                <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.teal} stopOpacity={.14} /><stop offset="95%" stopColor={C.teal} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="d" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => `$${v}`} contentStyle={{ borderRadius: 10, border: `1px solid ${C.bo}`, fontSize: 12 }} />
              <Area type="monotone" dataKey="Income"  stroke={C.navy} fill="url(#gI)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="Expense" stroke={C.teal} fill="url(#gE)" strokeWidth={2} strokeDasharray="5 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr 1fr", gap: 18 }}>
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.navy, marginBottom: 2 }}>Patient Mix</div>
          <div style={{ fontSize: 11, color: C.mu, marginBottom: 10 }}>by Department</div>
          <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
            <ResponsiveContainer width="100%" height={155}>
              <PieChart>
                <Pie data={CHART_PIE} dataKey="v" cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={3}>
                  {CHART_PIE.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={v => `${v}%`} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center", pointerEvents: "none" }}>
              <div style={{ fontSize: 10, color: C.mu }}>Total</div>
              <div style={{ fontWeight: 800, fontSize: 20, color: C.navy }}>1,890</div>
            </div>
          </div>
          {CHART_PIE.map(d => (
            <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.sl }}>
                <span style={{ width: 9, height: 9, borderRadius: 2, background: d.color, display: "inline-block" }} />{d.name}
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{d.v}%</span>
            </div>
          ))}
        </div>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>Doctors on Duty</div>
            <Btn ch="Full Schedule →" v="ghost" sz="sm" onClick={() => navigate("/schedule")} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {docs.slice(0, 5).map(doc => (
              <div key={doc.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <Av src={doc.img} name={doc.name} size={40} />
                  <span style={{ position: "absolute", bottom: 1, right: 1, width: 11, height: 11, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{doc.spec} · {doc.shift}</div>
                </div>
                <Badge s={doc.status} />
              </div>
            ))}
          </div>
        </div>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>Reports & Alerts</div>
            <span style={{ width: 22, height: 22, background: C.rbg, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: C.re }}>5</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {[["🧹","Room Cleaning Needed","1 min ago",false],["🔧","Equipment Maintenance","3 min ago",false],["💊","Medication Restock","5 min ago",true],["❄️","HVAC System Issue","1 hr ago",false],["🚑","Patient Transport Required","Yesterday",false]].map(([ic, t, a, urg]) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: urg ? C.abg : C.tf, borderRadius: 11, border: `1px solid ${urg ? "#f5d98a" : C.bo}`, cursor: "pointer", transition: "transform .15s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
                onMouseLeave={e => e.currentTarget.style.transform = ""}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: urg ? C.abg : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{ic}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 12.5, color: C.navy }}>{t}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{a}</div>
                </div>
                <svg width={14} height={14} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 16 }}>Calendar — July 2028</div>
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ minWidth: 280 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 18, padding: "2px 8px" }}>‹</button>
              <span style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>July 2028</span>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 18, padding: "2px 8px" }}>›</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, marginBottom: 4 }}>
              {wds.map(d => <div key={d} style={{ textAlign: "center", fontSize: 10.5, color: C.mu, fontWeight: 700, padding: "5px 0" }}>{d}</div>)}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
              {calDays.map((d, i) => (
                <div key={i} onClick={() => d && setSelDay(d)}
                  style={{ textAlign: "center", padding: "7px 2px", borderRadius: 9, fontSize: 12.5, cursor: d ? "pointer" : "default", fontWeight: d === selDay ? 700 : 400, background: d === selDay ? C.teal : d === 20 ? "rgba(0,184,169,.15)" : "transparent", color: d === selDay ? "#fff" : d === 20 ? C.teal : d ? C.sl : C.gh, border: d === 20 && d !== selDay ? `1px solid ${C.tl}` : "1px solid transparent", transition: "all .15s" }}>
                  {d || ""}
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, borderLeft: `1px solid ${C.bo}`, paddingLeft: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{selDay} July 2028</div>
              <Btn ch="+ Add Event" v="primary" sz="sm" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"].map(t => {
                const ev = CAL.find(e => e.t === t);
                return (
                  <div key={t} style={{ display: "flex", gap: 10, minHeight: 34 }}>
                    <div style={{ width: 40, flexShrink: 0, fontSize: 11, color: C.mu, paddingTop: 8, textAlign: "right", fontWeight: 500 }}>{t}</div>
                    <div style={{ flex: 1, paddingTop: ev ? 0 : 8 }}>
                      {ev ? (
                        <div style={{ background: ev.bg, borderRadius: 10, padding: "8px 12px", cursor: "pointer", border: "1px solid rgba(0,0,0,.06)", transition: "transform .15s" }}
                          onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
                          onMouseLeave={e => e.currentTarget.style.transform = ""}>
                          <div style={{ fontWeight: 700, fontSize: 12, color: ev.tc }}>{ev.title}</div>
                          <div style={{ fontSize: 11, color: ev.tc, opacity: .75, marginTop: 2 }}>{ev.dur}</div>
                        </div>
                      ) : <div style={{ borderTop: `1px dashed ${C.bo}` }} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 16 }}>Recent Activity</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {[
            ["🏥","Felix Mueller discharged from Room 205 after successful treatment","08:30 AM","Discharge"],
            ["🛏️","Lea Rousseau admitted to Room 112 for influenza treatment","09:15 AM","Admission"],
            ["💉","Dr. Petra Winsbury completed morning rounds in Ward B","10:00 AM","Clinical"],
            ["📋","New lab results available for patient Omar Ali","10:45 AM","Lab"],
            ["🚨","Critical alert raised for Ocean Lupre in ICU-3","11:00 AM","Alert"],
          ].map(([ic, t, tm, tag]) => (
            <div key={t} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: `1px solid ${C.tf}` }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: tag === "Alert" ? C.rbg : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{ic}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: C.navy, lineHeight: 1.5, fontWeight: 500 }}>{t}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 3 }}>
                  <span style={{ fontSize: 11, color: C.mu }}>{tm}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 20, background: tag === "Alert" ? C.rbg : C.tb, color: tag === "Alert" ? C.re : C.teal }}>{tag}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
