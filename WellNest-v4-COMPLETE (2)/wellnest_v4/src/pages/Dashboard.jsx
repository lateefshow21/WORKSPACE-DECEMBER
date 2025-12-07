import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import { C, card } from "../theme";
import { CHART_AGE, CHART_REV, CHART_PIE, CAL } from "../data";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av } from "../components/ui";

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const SC = ({ label, value, change, sub, pos, icon, color, onClick }) => (
  <div
    onClick={onClick}
    style={{ ...card, flex: 1, minWidth: 0, position: "relative", overflow: "hidden", cursor: onClick ? "pointer" : "default", transition: "all .22s" }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = C.shm; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; } }}
  >
    <div style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, borderRadius: "50%", background: `${color || C.teal}12`, pointerEvents: "none" }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 13, background: `${color || C.teal}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{icon}</div>
      {change && <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: pos ? C.gbg : C.rbg, color: pos ? C.gr : C.re }}>{pos ? "↑" : "↓"} {change}</span>}
    </div>
    <div style={{ fontWeight: 900, fontSize: 30, color: C.navy, marginBottom: 3, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 12, color: C.mu, fontWeight: 600 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: C.gh, marginTop: 3 }}>{sub}</div>}
    {onClick && <div style={{ fontSize: 11, color: color || C.teal, marginTop: 6, fontWeight: 700 }}>View all →</div>}
  </div>
);

// ─── MINI AREA SPARKLINE ─────────────────────────────────────────────────────
const Sparkline = ({ data, color, height = 50 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
      <defs>
        <linearGradient id={`sg${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={color} stopOpacity={0.3} />
          <stop offset="95%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey="v" stroke={color} fill={`url(#sg${color.replace("#","")})`} strokeWidth={2} dot={false} />
    </AreaChart>
  </ResponsiveContainer>
);

// ─── ALERT ITEM ───────────────────────────────────────────────────────────────
const AlertItem = ({ icon, title, time, tag, urgent, onClick }) => (
  <div
    onClick={onClick}
    style={{
      display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
      background: urgent ? C.abg : C.tf, borderRadius: 11,
      border: `1px solid ${urgent ? "#f5d98a" : C.bo}`, cursor: "pointer",
      transition: "transform .15s"
    }}
    onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
    onMouseLeave={e => e.currentTarget.style.transform = ""}
  >
    <div style={{ width: 34, height: 34, borderRadius: 10, background: urgent ? C.abg : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{icon}</div>
    <div style={{ flex: 1 }}>
      <div style={{ fontWeight: 600, fontSize: 12.5, color: C.navy }}>{title}</div>
      <div style={{ fontSize: 11, color: C.mu }}>{time}</div>
    </div>
    <svg width={13} height={13} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
  </div>
);

// ─── MINI CALENDAR ───────────────────────────────────────────────────────────
const MiniCal = ({ selDay, setSelDay, appts }) => {
  const wds = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const calDays = Array.from({ length: 35 }, (_, i) => { const d = i - 1; return d < 1 || d > 31 ? null : d; });
  const apptDays = new Set(appts.map(a => {
    const m = a.date?.match(/(\d+)\s*(Jul|Aug)/i);
    return m ? parseInt(m[1]) : null;
  }).filter(Boolean));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <button style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 18, padding: "2px 8px" }}>‹</button>
        <span style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>July 2028</span>
        <button style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 18, padding: "2px 8px" }}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, marginBottom: 4 }}>
        {wds.map(d => <div key={d} style={{ textAlign: "center", fontSize: 10, color: C.mu, fontWeight: 700, padding: "4px 0" }}>{d}</div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
        {calDays.map((d, i) => {
          const isSelected = d === selDay;
          const isToday = d === 20;
          const hasAppt = d && apptDays.has(d);
          return (
            <div key={i} onClick={() => d && setSelDay(d)} style={{
              textAlign: "center", padding: "7px 2px", borderRadius: 9, fontSize: 12, cursor: d ? "pointer" : "default",
              fontWeight: isSelected ? 800 : 400,
              background: isSelected ? C.teal : "transparent",
              color: isSelected ? "#fff" : isToday ? C.teal : d ? C.sl : C.gh,
              border: isToday && !isSelected ? `1px solid ${C.tl}` : "1px solid transparent",
              position: "relative", transition: "all .15s"
            }}>
              {d || ""}
              {hasAppt && !isSelected && <span style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: C.teal, display: "block" }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── PATIENT STATUS DONUT ────────────────────────────────────────────────────
const PatientDonut = ({ pats }) => {
  const statuses = ["Admitted", "Recovering", "Critical", "Discharged", "Outpatient", "Surgery"];
  const colors = { Admitted: C.teal, Recovering: C.gr, Critical: C.re, Discharged: C.navy, Outpatient: C.bl, Surgery: C.am };
  const data = statuses.map(s => ({ name: s, v: pats.filter(p => p.status === s).length })).filter(d => d.v > 0);
  const total = pats.length;

  return (
    <div>
      <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie data={data} dataKey="v" cx="50%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={2}>
              {data.map(d => <Cell key={d.name} fill={colors[d.name] || C.teal} />)}
            </Pie>
            <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${C.bo}` }} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center", pointerEvents: "none" }}>
          <div style={{ fontSize: 10, color: C.mu, fontWeight: 700, textTransform: "uppercase" }}>Patients</div>
          <div style={{ fontWeight: 900, fontSize: 24, color: C.navy, lineHeight: 1.1 }}>{total}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 8 }}>
        {data.map(d => (
          <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 9, height: 9, borderRadius: "50%", background: colors[d.name] || C.teal, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: C.sl }}>{d.name}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 50, height: 4, background: C.bo, borderRadius: 4 }}>
                <div style={{ width: `${(d.v / total) * 100}%`, height: "100%", background: colors[d.name] || C.teal, borderRadius: 4 }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.navy, minWidth: 16, textAlign: "right" }}>{d.v}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const { docs, pats, appts, pays, inv, nurses, nurseTasks } = useC();
  const [selDay, setSelDay] = useState(20);
  const [revRange, setRevRange] = useState("Week");

  // Derived metrics
  const crit = pats.filter(p => p.status === "Critical").length;
  const available = docs.filter(d => d.status === "Available").length;
  const lowInv = inv.filter(i => i.stock <= i.reorder).length;
  const unconfirmed = appts.filter(a => a.status === "Pending").length;
  const collected = pays.filter(p => p.status === "Paid").reduce((s, p) => s + p.paid, 0);
  const totalBilled = pays.reduce((s, p) => s + p.amount, 0);
  const collectionRate = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0;
  const totalBeds = 352; // from DEPTS sum
  const occupied = pats.filter(p => !["Discharged", "Outpatient"].includes(p.status)).length;

  // Overnight admissions (admitted today)
  const admToday = pats.filter(p => p.admitted === "2028-07-20" || p.admitted === "2028-07-21").length;

  // Today's appointments
  const todayAppts = appts.filter(a => a.date === "2028-07-20" || a.date?.includes("20") || a.date?.includes("Jul"));

  // Revenue sparklines (mock weekly data)
  const revSparkData = [
    { v: 4800 }, { v: 5200 }, { v: 4600 }, { v: 6800 }, { v: 7200 }, { v: 3900 }, { v: 2800 }
  ];

  // Department occupancy for bar chart
  const deptOccData = [
    { name: "Gen. Med", occ: 82, cap: 100 },
    { name: "Emergency", occ: 94, cap: 100 },
    { name: "Cardiology", occ: 71, cap: 100 },
    { name: "Pediatrics", occ: 58, cap: 100 },
    { name: "Ortho", occ: 66, cap: 100 },
    { name: "Surgery", occ: 89, cap: 100 },
    { name: "Oncology", occ: 74, cap: 100 },
  ];

  // Activity feed — derived from real data + static recent events
  const activityFeed = useMemo(() => [
    ...pats.filter(p => p.status === "Critical").map(p => ({
      icon: "🚨", text: `Critical alert: ${p.name} in ${p.room} (${p.diagnosis})`,
      time: "Live", tag: "Alert", urgent: true, link: "/patients"
    })),
    ...pats.filter(p => p.admitted === "2028-07-20").slice(0, 2).map(p => ({
      icon: "🛏️", text: `${p.name} admitted to ${p.room} — ${p.diagnosis}`,
      time: "Today", tag: "Admission", urgent: false, link: "/patients"
    })),
    ...[
      { icon: "💉", text: "Dr. Petra Winsbury completed morning rounds in Ward B", time: "10:00 AM", tag: "Clinical", urgent: false },
      { icon: "📋", text: "New critical lab results: Troponin I elevated for Ocean J. Lupre", time: "11:00 AM", tag: "Lab", urgent: true },
      { icon: "💊", text: `${lowInv} inventory item${lowInv > 1 ? "s" : ""} below reorder threshold`, time: "Ongoing", tag: "Inventory", urgent: lowInv > 3, link: "/inventory" },
      { icon: "💳", text: `${pays.filter(p => p.status === "Overdue").length} invoice${pays.filter(p => p.status === "Overdue").length > 1 ? "s" : ""} overdue — follow-up required`, time: "Today", tag: "Finance", urgent: pays.filter(p => p.status === "Overdue").length > 0, link: "/payments" },
      { icon: "🔧", text: "Scheduled HVAC maintenance in ICU wing", time: "Tomorrow 08:00", tag: "Facility", urgent: false },
    ]
  ].slice(0, 8), [pats, pays, lowInv]);

  // Top available doctors
  const onDuty = docs.filter(d => d.sch?.["Thu"]).slice(0, 6);

  // Recent appointments
  const recentAppts = appts.slice(0, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

      {/* ─ Critical Alert Banner ─ */}
      {crit > 0 && (
        <div style={{ background: "#fff5f5", border: `1.5px solid #fca5a5`, borderRadius: 14, padding: "13px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "#fde8e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>🚨</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 13, color: C.re }}>
              {crit} Critical Patient{crit > 1 ? "s" : ""} — Immediate Attention Required
            </div>
            <div style={{ fontSize: 11, color: C.re, opacity: .75, marginTop: 1 }}>
              {pats.filter(p => p.status === "Critical").map(p => p.name).join(", ")}
            </div>
          </div>
          <Btn ch="View Patients →" v="danger" sz="sm" onClick={() => navigate("/patients")} />
        </div>
      )}

      {/* ─ Welcome bar ─ */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 22, color: C.navy }}>Good morning, Dr. Winsbury 👋</div>
          <div style={{ fontSize: 13, color: C.mu, marginTop: 2 }}>Thursday, 20 July 2028 · WellNest Memorial Hospital</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ padding: "8px 16px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}`, fontSize: 12, color: C.sl, fontWeight: 600 }}>
            🌤 72°F · Clear
          </div>
          <div style={{ padding: "8px 16px", borderRadius: 12, background: C.tb, border: `1px solid ${C.tl}`, fontSize: 12, color: C.teal, fontWeight: 700 }}>
            🔔 {unconfirmed} pending appointment{unconfirmed !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {/* ─ KPI Row ─ */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <SC label="Total Patients" value={pats.length} change="+3.78%" pos icon="👤" color={C.bl}
          sub={`${admToday} new today · ${crit} critical`} onClick={() => navigate("/patients")} />
        <SC label="Appointments Today" value={todayAppts.length} change="+12%" pos icon="📅" color={C.am}
          sub={`${unconfirmed} pending confirmation`} onClick={() => navigate("/appointments")} />
        <SC label="Revenue Collected" value={`$${(collected / 1000).toFixed(0)}k`} change={`${collectionRate}%`} pos icon="💰" color={C.gr}
          sub={`$${(totalBilled / 1000).toFixed(0)}k billed total`} onClick={() => navigate("/payments")} />
        <SC label="Beds Occupied" value={occupied} change="+1.6%" pos icon="🛏️" color={C.navy}
          sub={`${totalBeds - occupied} available of ${totalBeds}`} />
      </div>

      {/* ─ Secondary metrics ─ */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "Nurses On Duty", value: nurses ? nurses.filter(n=>n.status==="On Duty").length : 0, icon: "🩺", color: C.teal, link: "/nurses" },
          { label: "Doctors Available", value: `${available}/${docs.length}`, icon: "👨‍⚕️", color: available > docs.length / 2 ? C.gr : C.am },
          { label: "Low Inventory", value: lowInv, icon: "📦", color: lowInv > 0 ? C.am : C.gr, link: "/inventory" },
          { label: "Overdue Invoices", value: pays.filter(p => p.status === "Overdue").length, icon: "💳", color: pays.filter(p => p.status === "Overdue").length > 0 ? C.re : C.gr, link: "/payments" },
          { label: "Unread Messages", value: 0, icon: "💬", color: C.teal, link: "/messages" },
          { label: "Collection Rate", value: `${collectionRate}%`, icon: "📊", color: collectionRate > 75 ? C.gr : collectionRate > 50 ? C.am : C.re },
          { label: "Avg. Wait Time", value: "18 min", icon: "⏱", color: C.bl },
        ].map(s => (
          <div key={s.label}
            onClick={() => s.link && navigate(s.link)}
            style={{ ...card, flex: 1, padding: "14px 16px", minWidth: 0, cursor: s.link ? "pointer" : "default", borderTop: `3px solid ${s.color}`, transition: "all .18s" }}
            onMouseEnter={e => { if (s.link) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = C.shm; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
              <div>
                <div style={{ fontWeight: 900, fontSize: 20, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, marginTop: 2, textTransform: "uppercase", letterSpacing: .4 }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─ Charts Row 1 ─ */}
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18 }}>
        {/* Revenue chart */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Revenue Overview</div>
              <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>Income vs Expenses · This Week</div>
            </div>
            <div style={{ display: "flex", background: C.tf, borderRadius: 10, padding: 4, gap: 2, border: `1px solid ${C.bo}` }}>
              {["Week", "Month", "Year"].map(t => (
                <button key={t} onClick={() => setRevRange(t)} style={{ padding: "4px 12px", borderRadius: 7, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 11.5, fontFamily: "inherit", background: revRange === t ? C.wh : "transparent", color: revRange === t ? C.teal : C.mu, boxShadow: revRange === t ? C.sh : "none", transition: "all .2s" }}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, marginBottom: 12 }}>
            {[["Income", C.navy, "$" + CHART_REV.reduce((s, d) => s + d.Income, 0).toLocaleString()],
              ["Expenses", C.teal, "$" + CHART_REV.reduce((s, d) => s + d.Expense, 0).toLocaleString()]
            ].map(([l, c, v]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                <span style={{ fontSize: 11, color: C.sl, fontWeight: 600 }}>{l}</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: C.navy }}>{v}</span>
              </div>
            ))}
            <div style={{ marginLeft: "auto", fontSize: 12, color: C.gr, fontWeight: 700 }}>
              Profit: ${(CHART_REV.reduce((s, d) => s + d.Income - d.Expense, 0)).toLocaleString()}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={CHART_REV} margin={{ top: 0, right: 0, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.navy} stopOpacity={.15} /><stop offset="95%" stopColor={C.navy} stopOpacity={0} /></linearGradient>
                <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.teal} stopOpacity={.15} /><stop offset="95%" stopColor={C.teal} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
              <XAxis dataKey="d" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={v => `$${v.toLocaleString()}`} contentStyle={{ borderRadius: 10, border: `1px solid ${C.bo}`, fontSize: 12 }} />
              <Area type="monotone" dataKey="Income" stroke={C.navy} fill="url(#gI)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="Expense" stroke={C.teal} fill="url(#gE)" strokeWidth={2} strokeDasharray="5 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Patient mix donut */}
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 2 }}>Patient Status Breakdown</div>
          <div style={{ fontSize: 11, color: C.mu, marginBottom: 8 }}>Live occupancy overview</div>
          <PatientDonut pats={pats} />
        </div>
      </div>

      {/* ─ Charts Row 2 ─ */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {/* Patients by age group */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Patient Admissions</div>
              <div style={{ fontSize: 11, color: C.mu }}>by Age Group · Last 8 Days</div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              {[["Child", C.tl], ["Adult", C.teal], ["Elderly", C.navy]].map(([l, c]) => (
                <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: C.sl }}>
                  <span style={{ width: 9, height: 9, borderRadius: 2, background: c, display: "inline-block" }} />{l}
                </span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={CHART_AGE} barSize={9} barGap={2} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
              <XAxis dataKey="d" tick={{ fontSize: 9, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: C.mu }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${C.bo}`, fontSize: 12 }} />
              <Bar dataKey="Child" fill={C.tl} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Adult" fill={C.teal} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Elderly" fill={C.navy} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Department occupancy */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Bed Occupancy by Dept.</div>
              <div style={{ fontSize: 11, color: C.mu }}>Current utilisation %</div>
            </div>
            <Btn ch="All Depts →" v="ghost" sz="sm" onClick={() => navigate("/departments")} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {deptOccData.map(d => {
              const col = d.occ > 85 ? C.re : d.occ > 70 ? C.am : C.gr;
              return (
                <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 80, fontSize: 11, fontWeight: 600, color: C.sl, flexShrink: 0 }}>{d.name}</div>
                  <div style={{ flex: 1, height: 7, background: C.bo, borderRadius: 7, overflow: "hidden" }}>
                    <div style={{ width: `${d.occ}%`, height: "100%", background: col, borderRadius: 7, transition: "width .5s" }} />
                  </div>
                  <div style={{ width: 42, fontSize: 11, fontWeight: 800, color: col, textAlign: "right", flexShrink: 0 }}>{d.occ}%</div>
                  {d.occ > 85 && <span style={{ fontSize: 12, flexShrink: 0 }}>⚠️</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─ Main Bottom Section ─ */}
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr 1fr", gap: 18 }}>

        {/* Calendar */}
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.navy, marginBottom: 14 }}>Calendar</div>
          <MiniCal selDay={selDay} setSelDay={setSelDay} appts={appts} />
        </div>

        {/* Doctors on duty */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>Doctors on Duty</div>
              <div style={{ fontSize: 11, color: C.mu }}>Today (Thu) · {onDuty.length} active</div>
            </div>
            <Btn ch="Schedule →" v="ghost" sz="sm" onClick={() => navigate("/schedule")} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {onDuty.map(doc => (
              <div key={doc.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.ow; e.currentTarget.style.transform = "translateX(3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.tf; e.currentTarget.style.transform = ""; }}
                onClick={() => navigate("/doctors")}>
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <Av src={doc.img} name={doc.name} size={36} />
                  <span style={{ position: "absolute", bottom: 1, right: 1, width: 9, height: 9, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.name}</div>
                  <div style={{ fontSize: 10.5, color: C.mu }}>{doc.spec} · {doc.shift}</div>
                </div>
                <Badge s={doc.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Alerts & Reports */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>Alerts & Reports</div>
            <span style={{ width: 22, height: 22, background: C.rbg, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: C.re }}>
              {activityFeed.filter(a => a.urgent).length}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {activityFeed.slice(0, 5).map((a, i) => (
              <AlertItem key={i} {...a} onClick={() => a.link && navigate(a.link)} />
            ))}
          </div>
        </div>
      </div>

      {/* ─ Calendar Day View ─ */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Day Schedule — {selDay} July 2028</div>
            <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>
              {CAL.length} scheduled events · {todayAppts.filter(a => a.status === "Confirmed").length} confirmed appointments
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn ch="+ Add Event" v="primary" sz="sm" />
            <Btn ch="Full Schedule →" v="outline" sz="sm" onClick={() => navigate("/schedule")} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {/* Time slots */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {["07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"].map(t => {
                const ev = CAL.find(e => e.t === t);
                const apptNow = recentAppts.filter(a => a.time?.startsWith(t.slice(0, 2)));
                return (
                  <div key={t} style={{ display: "flex", gap: 12, minHeight: 38 }}>
                    <div style={{ width: 44, flexShrink: 0, fontSize: 11, color: t === "09:00" ? C.teal : C.mu, paddingTop: 10, textAlign: "right", fontWeight: t === "09:00" ? 700 : 500 }}>{t}</div>
                    <div style={{ flex: 1, paddingTop: ev || apptNow.length > 0 ? 0 : 10 }}>
                      {ev ? (
                        <div style={{ background: ev.bg, borderRadius: 11, padding: "9px 14px", cursor: "pointer", border: "1px solid rgba(0,0,0,.07)", transition: "transform .15s", marginBottom: 3 }}
                          onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
                          onMouseLeave={e => e.currentTarget.style.transform = ""}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: ev.tc }}>{ev.title}</div>
                          <div style={{ fontSize: 11, color: ev.tc, opacity: .8, marginTop: 2 }}>{ev.dur}</div>
                        </div>
                      ) : apptNow.length > 0 ? (
                        apptNow.map(a => (
                          <div key={a.id} style={{ background: a.priority === "Urgent" ? "#fde8e8" : C.tb, borderRadius: 10, padding: "7px 12px", cursor: "pointer", border: `1px solid ${a.priority === "Urgent" ? "#fca5a5" : C.tl}`, marginBottom: 3, transition: "transform .15s" }}
                            onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
                            onMouseLeave={e => e.currentTarget.style.transform = ""}
                            onClick={() => navigate("/appointments")}>
                            <div style={{ fontWeight: 700, fontSize: 12, color: a.priority === "Urgent" ? C.re : C.teal }}>{a.treatment}</div>
                            <div style={{ fontSize: 10.5, color: C.mu, marginTop: 1 }}>👤 {a.name} · {a.doctor?.replace("Dr. ", "")}</div>
                          </div>
                        ))
                      ) : (
                        <div style={{ borderTop: `1px dashed ${C.bo}`, marginTop: 18 }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Today summary sidebar */}
          <div style={{ width: 220, flexShrink: 0, borderLeft: `1px solid ${C.bo}`, paddingLeft: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Today at a Glance</div>
            {[
              { label: "Appointments", value: todayAppts.length, icon: "📅", color: C.teal },
              { label: "Confirmed", value: todayAppts.filter(a => a.status === "Confirmed").length, icon: "✅", color: C.gr },
              { label: "Pending", value: todayAppts.filter(a => a.status === "Pending").length, icon: "⏳", color: C.am },
              { label: "Urgent Cases", value: todayAppts.filter(a => a.priority === "Urgent").length, icon: "🚨", color: C.re },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", borderRadius: 10, marginBottom: 7, background: C.tf, border: `1px solid ${C.bo}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span style={{ fontSize: 15 }}>{s.icon}</span>
                  <span style={{ fontSize: 12, color: C.sl, fontWeight: 600 }}>{s.label}</span>
                </div>
                <span style={{ fontWeight: 900, fontSize: 16, color: s.color }}>{s.value}</span>
              </div>
            ))}

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Next Up</div>
              {recentAppts.slice(0, 3).map(a => (
                <div key={a.id} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: a.priority === "Urgent" ? C.re : C.teal, marginTop: 5, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{a.name}</div>
                    <div style={{ fontSize: 10.5, color: C.mu }}>{a.time} · {a.treatment}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─ Recent Activity Feed ─ */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Recent Activity</div>
          <span style={{ fontSize: 11, color: C.mu }}>Auto-refreshed · Live feed</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {activityFeed.map((a, i) => (
            <div key={i}
              onClick={() => a.link && navigate(a.link)}
              style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: i < activityFeed.length - 1 ? `1px solid ${C.tf}` : "none", cursor: a.link ? "pointer" : "default", transition: "background .15s" }}
              onMouseEnter={e => { if (a.link) e.currentTarget.style.background = C.ow; }}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: a.urgent ? C.rbg : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>{a.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: C.navy, lineHeight: 1.5, fontWeight: 500 }}>{a.text}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 3 }}>
                  <span style={{ fontSize: 11, color: C.mu }}>{a.time}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 20, background: a.urgent ? C.rbg : C.tb, color: a.urgent ? C.re : C.teal }}>{a.tag}</span>
                </div>
              </div>
              {a.link && <svg width={13} height={13} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
