import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, ComposedChart } from "recharts";
import { C, card } from "../theme";
import { CHART_REV, CHART_PIE, CHART_BEDS, CHART_SATISFACTION } from "../data";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, StatCard, AlertBanner, SH } from "../components/ui";

const Sparkline = ({ data, color, height = 44 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
      <defs>
        <linearGradient id={`sg${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={color} stopOpacity={0.3} />
          <stop offset="95%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey="v" stroke={color} fill={`url(#sg${color.replace("#", "")})`} strokeWidth={2} dot={false} />
    </AreaChart>
  </ResponsiveContainer>
);

const MiniDonut = ({ pats }) => {
  const statColors = { Admitted: C.teal, Recovering: C.gr, Critical: C.re, Discharged: C.sl, Outpatient: C.bl, Surgery: C.pu };
  const data = Object.entries(pats.reduce((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc; }, {})).map(([k, v]) => ({ name: k, v, fill: statColors[k] || C.mu }));
  return (
    <div>
      <ResponsiveContainer width="100%" height={150}>
        <PieChart>
          <Pie data={data} dataKey="v" cx="50%" cy="50%" innerRadius={44} outerRadius={62} paddingAngle={2}>
            {data.map((d, i) => <Cell key={i} fill={d.fill} />)}
          </Pie>
          <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {data.map(d => (
          <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: d.fill }} />
              <span style={{ fontSize: 12, color: C.sl }}>{d.name}</span>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ width: 42, height: 4, background: C.bo, borderRadius: 4 }}>
                <div style={{ width: `${(d.v / pats.length) * 100}%`, height: "100%", background: d.fill, borderRadius: 4 }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.navy, minWidth: 18, textAlign: "right" }}>{d.v}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { docs, pats, appts, pays, inv, nurses, nurseTasks, labOrders, orSchedule, staffLeave, depts } = useC();
  const [selDay, setSelDay] = useState(22);

  // Key metrics
  const critPats = pats.filter(p => p.status === "Critical");
  const activePats = pats.filter(p => !["Discharged", "Outpatient"].includes(p.status));
  const availDocs = docs.filter(d => d.status === "Available");
  const onDutyNurses = nurses.filter(n => n.status === "On Duty");
  const lowInv = inv.filter(i => i.stock <= i.reorder);
  const overduePays = pays.filter(p => p.status === "Overdue");
  const collected = pays.filter(p => p.status === "Paid").reduce((s, p) => s + p.paid, 0);
  const totalBilled = pays.reduce((s, p) => s + p.amount, 0);
  const collRate = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0;
  const statLabs = labOrders ? labOrders.filter(l => l.priority === "STAT" && l.status !== "Completed") : [];
  const pendingLabs = labOrders ? labOrders.filter(l => l.status !== "Completed") : [];
  const todayOR = orSchedule ? orSchedule.filter(o => o.date === "2028-07-22") : [];
  const onLeave = staffLeave ? staffLeave.filter(s => s.status === "Approved") : [];
  const totalBeds = depts ? depts.reduce((s, d) => s + d.beds, 0) : 352;
  const unconfAppts = appts.filter(a => a.status === "Pending");

  // Revenue sparkline
  const revData = [{ v: 4800 }, { v: 5200 }, { v: 4600 }, { v: 6800 }, { v: 7200 }, { v: 3900 }, { v: 5800 }];

  // Activity feed
  const feed = useMemo(() => [
    ...critPats.map(p => ({ icon: "🚨", text: `CRITICAL: ${p.name} — ${p.diagnosis}`, time: "Live", tag: "Alert", urgent: true, link: "/patients" })),
    ...statLabs.map(l => ({ icon: "🧪", text: `STAT Lab: ${l.test} — ${l.patientName}`, time: "Pending", tag: "Lab", urgent: true, link: "/patients" })),
    ...todayOR.filter(o => o.status === "In Progress").map(o => ({ icon: "🔪", text: `OR ${o.room}: ${o.procedure} — ${o.surgeon}`, time: "In Progress", tag: "Surgery", urgent: false })),
    { icon: "💉", text: "Morning rounds completed — General Medicine, Ward A", time: "09:00", tag: "Clinical", urgent: false },
    { icon: "💊", text: `${lowInv.length} inventory items below reorder threshold`, time: "Today", tag: "Stock", urgent: lowInv.length > 4, link: "/inventory" },
    { icon: "💳", text: `${overduePays.length} invoice${overduePays.length > 1 ? "s" : ""} overdue — action required`, time: "Today", tag: "Finance", urgent: overduePays.length > 0, link: "/payments" },
    { icon: "🏥", text: "ICU bed capacity at 87% — monitor closely", time: "Now", tag: "Capacity", urgent: false },
    { icon: "📋", text: "Shift handover scheduled — 16:00 today", time: "Later today", tag: "Admin", urgent: false },
  ].slice(0, 9), [pats, labOrders, orSchedule, inv, pays]);

  // Calendar days with appointment counts
  const calDays = Array.from({ length: 35 }, (_, i) => {
    const d = i - 1;
    if (d < 1 || d > 31) return null;
    const count = appts.filter(a => {
      const m = a.date?.match(/(\d+)\s*(Jul)/i);
      return m && parseInt(m[1]) === d;
    }).length;
    return { d, count };
  });

  // Dept bed occupancy
  const bedData = depts ? depts.slice(0, 7).map(d => ({ name: d.name.split(" ")[0], occ: Math.round((d.occupied / d.beds) * 100), beds: d.beds, occupied: d.occupied })) : CHART_BEDS;

  // Tasks completion overview
  const taskStats = { total: nurseTasks.length, done: nurseTasks.filter(t => t.status === "Completed").length, urgent: nurseTasks.filter(t => t.priority === "Urgent" && t.status === "Pending").length };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Critical alerts */}
      {critPats.length > 0 && (
        <AlertBanner
          icon="🚨"
          title={`${critPats.length} Critical Patient${critPats.length > 1 ? "s" : ""} — Immediate Attention Required`}
          sub={critPats.map(p => `${p.name} (${p.room})`).join(" · ")}
          action={<Btn ch="View Patients →" v="danger" sz="sm" onClick={() => navigate("/patients")} />}
        />
      )}

      {/* Welcome */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 22, color: C.navy }}>Good morning, Dr. Westervelt 👋</div>
          <div style={{ fontSize: 13, color: C.mu, marginTop: 2 }}>Monday, 22 July 2028 · WellNest Memorial Hospital · Week 29</div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <div style={{ padding: "7px 14px", borderRadius: 11, background: C.tf, border: `1px solid ${C.bo}`, fontSize: 12, color: C.sl, fontWeight: 600 }}>🌤 72°F · Clear</div>
          <div style={{ padding: "7px 14px", borderRadius: 11, background: C.tb, border: `1px solid ${C.tl}`, fontSize: 12, color: C.teal, fontWeight: 700 }}>🔔 {unconfAppts.length} appointments pending</div>
          {statLabs.length > 0 && <div style={{ padding: "7px 14px", borderRadius: 11, background: C.pbg, border: `1px solid ${C.pl}30`, fontSize: 12, color: C.pu, fontWeight: 700 }}>🧪 {statLabs.length} STAT labs pending</div>}
        </div>
      </div>

      {/* Primary KPI row */}
      <div style={{ display: "flex", gap: 14 }}>
        <StatCard label="Total Patients" value={pats.length} change="+12%" pos icon="👥" color={C.bl} sub={`${activePats.length} active · ${critPats.length} critical`} onClick={() => navigate("/patients")} />
        <StatCard label="Today's Appointments" value={appts.filter(a => a.date === "2028-07-22").length} change="+8%" pos icon="📅" color={C.am} sub={`${unconfAppts.length} pending confirmation`} onClick={() => navigate("/appointments")} />
        <StatCard label="Revenue Collected" value={`$${(collected / 1000).toFixed(0)}k`} change={`${collRate}% rate`} pos icon="💰" color={C.gr} sub={`$${(totalBilled / 1000).toFixed(0)}k total billed`} onClick={() => navigate("/payments")} />
        <StatCard label="Beds Occupied" value={activePats.length} icon="🛏️" color={C.navy} sub={`${totalBeds - activePats.length} available of ${totalBeds}`} />
      </div>

      {/* Secondary metrics */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {[
          { l: "Doctors Available", v: `${availDocs.length}/${docs.length}`, ic: "🩺", c: availDocs.length > docs.length / 2 ? C.gr : C.am, link: "/doctors" },
          { l: "Nurses On Duty", v: `${onDutyNurses.length}/${nurses.length}`, ic: "🩹", c: C.teal, link: "/nurses" },
          { l: "OR Procedures Today", v: todayOR.length, ic: "🔪", c: C.pu, link: "/schedule" },
          { l: "Low Inventory", v: lowInv.length, ic: "📦", c: lowInv.length > 3 ? C.re : lowInv.length > 0 ? C.am : C.gr, link: "/inventory" },
          { l: "Overdue Invoices", v: overduePays.length, ic: "💳", c: overduePays.length > 0 ? C.re : C.gr, link: "/payments" },
          { l: "STAT Labs Pending", v: statLabs.length, ic: "🧪", c: statLabs.length > 0 ? C.pu : C.gr, link: "/patients" },
          { l: "Tasks Done Today", v: `${taskStats.done}/${taskStats.total}`, ic: "📋", c: taskStats.done / taskStats.total > 0.7 ? C.gr : C.am, link: "/nurses" },
          { l: "Staff On Leave", v: onLeave.length, ic: "🏖️", c: C.bl, link: "/schedule" },
        ].map(s => (
          <div key={s.l} onClick={() => s.link && navigate(s.link)} style={{ ...card, flex: "1 1 160px", padding: "14px 16px", minWidth: 0, cursor: s.link ? "pointer" : "default", borderTop: `3px solid ${s.c}`, transition: "all .18s" }}
            onMouseEnter={e => { if (s.link) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = C.shm; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>{s.ic}</span>
              <div>
                <div style={{ fontWeight: 900, fontSize: 20, color: s.c, lineHeight: 1 }}>{s.v}</div>
                <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, marginTop: 2, textTransform: "uppercase", letterSpacing: .3 }}>{s.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        {/* Revenue chart */}
        <div style={card}>
          <SH title="Revenue Overview" sub="Weekly income vs expense trend" action={
            <div style={{ display: "flex", gap: 6 }}>
              {["Week", "Month", "Quarter"].map(r => (
                <button key={r} style={{ padding: "4px 11px", borderRadius: 8, border: `1px solid ${C.bo}`, cursor: "pointer", fontSize: 11, fontWeight: 700, background: r === "Week" ? C.teal : C.tf, color: r === "Week" ? "#fff" : C.sl, fontFamily: "inherit" }}>{r}</button>
              ))}
            </div>
          } />
          <div style={{ display: "flex", gap: 20, marginBottom: 14 }}>
            {[{ l: "Total Revenue", v: "$38.7k", c: C.teal }, { l: "Expenses", v: "$25.1k", c: C.am }, { l: "Net", v: "$13.6k", c: C.gr }].map(m => (
              <div key={m.l}>
                <div style={{ fontWeight: 900, fontSize: 18, color: m.c }}>{m.v}</div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600 }}>{m.l}</div>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <ComposedChart data={CHART_REV} barSize={20} margin={{ left: -20, right: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
              <XAxis dataKey="d" tick={{ fontSize: 11, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: `1px solid ${C.bo}`, fontSize: 12 }} formatter={v => [`$${v}`, ""]} />
              <Bar dataKey="Income" fill={C.teal} radius={[4, 4, 0, 0]} fillOpacity={0.8} />
              <Bar dataKey="Expense" fill={C.am} radius={[4, 4, 0, 0]} fillOpacity={0.6} />
              <Line type="monotone" dataKey="Income" stroke={C.teal} strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Patient status donut */}
        <div style={card}>
          <SH title="Patient Distribution" sub={`${pats.length} total patients`} />
          <MiniDonut pats={pats} />
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
        {/* Bed occupancy */}
        <div style={card}>
          <SH title="Bed Occupancy by Dept" sub="% capacity today" />
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={bedData} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }} barSize={12}>
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 9, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} width={55} />
              <Tooltip formatter={v => [`${v}%`, "Occupancy"]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="occ" radius={[0, 6, 6, 0]} fill={C.teal}>
                {bedData.map((d, i) => <Cell key={i} fill={d.occ >= 90 ? C.re : d.occ >= 75 ? C.am : C.teal} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Patient satisfaction */}
        <div style={card}>
          <SH title="Patient Satisfaction" sub="Rolling 7-month average" />
          <div style={{ fontWeight: 900, fontSize: 32, color: C.gr, marginBottom: 4 }}>94<span style={{ fontSize: 14, fontWeight: 600, color: C.mu }}>/100</span></div>
          <div style={{ fontSize: 12, color: C.mu, marginBottom: 12 }}>⭐ Excellent — Top 5% nationally</div>
          <ResponsiveContainer width="100%" height={100}>
            <AreaChart data={CHART_SATISFACTION}>
              <defs>
                <linearGradient id="satGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.gr} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.gr} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="score" stroke={C.gr} fill="url(#satGrad)" strokeWidth={2} dot={{ fill: C.gr, r: 3 }} />
              <XAxis dataKey="month" tick={{ fontSize: 9, fill: C.mu }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Nursing task completion */}
        <div style={card}>
          <SH title="Today's Tasks" sub="Nursing task board" action={<Btn ch="View →" v="ghost" sz="sm" onClick={() => navigate("/nurses")} />} />
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            {[
              { l: "Total", v: taskStats.total, c: C.navy },
              { l: "Done", v: taskStats.done, c: C.gr },
              { l: "Urgent", v: taskStats.urgent, c: C.re },
            ].map(s => (
              <div key={s.l} style={{ flex: 1, textAlign: "center", padding: "10px 8px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
                <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
                <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 7, background: C.bo, borderRadius: 7, overflow: "hidden", marginBottom: 10 }}>
            <div style={{ width: `${taskStats.total > 0 ? Math.round((taskStats.done / taskStats.total) * 100) : 0}%`, height: "100%", background: C.ggr, borderRadius: 7, transition: "width .5s" }} />
          </div>
          <div style={{ fontSize: 11, color: C.mu, textAlign: "right", fontWeight: 600 }}>
            {taskStats.total > 0 ? Math.round((taskStats.done / taskStats.total) * 100) : 0}% complete
          </div>
          {/* Active nurses preview */}
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 7 }}>
            {nurses.filter(n => n.status === "On Duty").slice(0, 3).map(n => {
              const myDone = nurseTasks.filter(t => t.nurseId === n.id && t.status === "Completed").length;
              const myTotal = n.tasksToday;
              return (
                <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Av src={n.img} name={n.name} size={24} />
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: C.navy, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.name.split(" ")[0]}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: myDone === myTotal ? C.gr : C.am }}>{myDone}/{myTotal}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: 18 }}>

        {/* Activity feed */}
        <div style={card}>
          <SH title="Live Activity Feed" sub="Real-time hospital events" />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {feed.map((item, i) => (
              <div key={i} onClick={() => item.link && navigate(item.link)} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px", background: item.urgent ? C.abg : C.tf, borderRadius: 12, border: `1px solid ${item.urgent ? "#f5d98a" : C.bo}`, cursor: item.link ? "pointer" : "default", transition: "transform .15s" }}
                onMouseEnter={e => { if (item.link) e.currentTarget.style.transform = "translateX(3px)"; }}
                onMouseLeave={e => e.currentTarget.style.transform = ""}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: item.urgent ? C.abg : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 12, color: C.navy, lineHeight: 1.4 }}>{item.text}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 3, alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: C.mu }}>{item.time}</span>
                    <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 6, background: C.wh, color: C.sl }}>{item.tag}</span>
                  </div>
                </div>
                {item.urgent && <span style={{ fontSize: 9, fontWeight: 800, color: C.am, background: C.abg, border: `1px solid #f5d98a`, padding: "2px 7px", borderRadius: 10, whiteSpace: "nowrap", alignSelf: "flex-start" }}>ACTION</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Mini calendar + today's appointments */}
        <div style={card}>
          <SH title="July 2028" sub="Appointment calendar" />
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, marginBottom: 5 }}>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
                <div key={d} style={{ textAlign: "center", fontSize: 9.5, color: C.mu, fontWeight: 700, padding: "3px 0" }}>{d}</div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
              {calDays.map((item, i) => {
                if (!item) return <div key={i} />;
                const { d, count } = item;
                const isSel = d === selDay;
                const isToday = d === 22;
                return (
                  <div key={i} onClick={() => setSelDay(d)} style={{ textAlign: "center", padding: "6px 2px", borderRadius: 8, fontSize: 12, cursor: "pointer", fontWeight: isSel ? 800 : 400, background: isSel ? C.teal : "transparent", color: isSel ? "#fff" : isToday ? C.teal : C.sl, border: isToday && !isSel ? `1px solid ${C.tl}` : "1px solid transparent", position: "relative", transition: "all .12s" }}>
                    {d}
                    {count > 0 && !isSel && <span style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: count > 3 ? C.re : C.teal, display: "block" }} />}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ borderTop: `1px solid ${C.bo}`, paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .6, marginBottom: 8 }}>
              {appts.filter(a => { const m = a.date?.match(/(\d+)/); return m && parseInt(m[1]) === selDay; }).length} appts · Jul {selDay}
            </div>
            {appts.filter(a => { const m = a.date?.match(/(\d+)/); return m && parseInt(m[1]) === selDay; }).slice(0, 3).map(a => (
              <div key={a.id} style={{ display: "flex", gap: 8, marginBottom: 7, alignItems: "center" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: C.teal, minWidth: 38 }}>{a.time}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</div>
                  <div style={{ fontSize: 10.5, color: C.mu, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.treatment}</div>
                </div>
                <Badge s={a.status} />
              </div>
            ))}
          </div>
        </div>

        {/* OR Schedule + Staff on leave */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...card, flex: 1 }}>
            <SH title="Today's OR Schedule" sub="22 July 2028" action={<Btn ch="Full →" v="ghost" sz="sm" onClick={() => navigate("/schedule")} />} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {todayOR.map(o => (
                <div key={o.id} style={{ padding: "10px 12px", borderRadius: 12, background: o.status === "In Progress" ? "#fff8f5" : o.status === "Completed" ? C.gbg : C.tf, border: `1px solid ${o.status === "In Progress" ? C.or + "50" : o.status === "Completed" ? C.tl : C.bo}`, borderLeft: `3px solid ${o.status === "In Progress" ? C.or : o.status === "Completed" ? C.gr : C.teal}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: C.navy, flex: 1, paddingRight: 8 }}>{o.procedure}</div>
                    <Badge s={o.status} />
                  </div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 4 }}>{o.room} · {o.startTime} · {o.surgeon.replace("Dr. ", "")}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...card, flex: 1 }}>
            <SH title="Staff On Leave" sub="Currently approved" />
            {onLeave.slice(0, 3).map(s => (
              <div key={s.id} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "center" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.staffType === "Doctor" ? C.teal : C.pu, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{s.staffName}</div>
                  <div style={{ fontSize: 10.5, color: C.mu }}>{s.leaveType} · until {s.endDate?.slice(5)}</div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: C.tf, color: C.sl }}>{s.staffType}</span>
              </div>
            ))}
            {onLeave.length > 3 && <div style={{ fontSize: 11, color: C.mu, marginTop: 4 }}>+{onLeave.length - 3} more →</div>}
          </div>
        </div>
      </div>

      {/* Top doctors row */}
      <div style={card}>
        <SH title="Doctors On Shift Today" sub="Available for consultation" action={<Btn ch="View All →" v="ghost" sz="sm" onClick={() => navigate("/doctors")} />} />
        <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 4 }}>
          {docs.filter(d => d.sch?.Mon).map(doc => (
            <div key={doc.id} onClick={() => navigate("/doctors")} style={{ flexShrink: 0, width: 150, padding: "14px 16px", borderRadius: 16, background: doc.status === "Available" ? "linear-gradient(135deg, #f0fdfb, #e0f7fa)" : C.tf, border: `1px solid ${doc.status === "Available" ? C.tl : C.bo}`, cursor: "pointer", textAlign: "center", transition: "all .2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = C.shm; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ position: "relative", display: "inline-block", marginBottom: 8 }}>
                <Av src={doc.img} name={doc.name} size={46} />
                <span style={{ position: "absolute", bottom: 1, right: 1, width: 12, height: 12, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 12, color: C.navy, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.name.replace("Dr. ", "Dr. ").split(" ").slice(0, 2).join(" ")}</div>
              <div style={{ fontSize: 10, color: C.mu, marginBottom: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.spec}</div>
              <Badge s={doc.status} />
              <div style={{ fontSize: 10, color: C.mu, marginTop: 5 }}>⭐ {doc.rating} · {doc.patientsThisMonth} pts</div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
