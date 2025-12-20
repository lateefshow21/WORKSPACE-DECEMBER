import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { DEPTS as INIT_DEPTS, DEPT_ICONS } from "../data";
import { Btn, Modal, IF, PBar, Srch, Badge, Av, FIn, Confirm } from "../components/ui";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

// ─── OCCUPANCY RING ──────────────────────────────────────────────────────────
const OccRing = ({ occupied, beds, color, size = 80 }) => {
  const pct = Math.round((occupied / beds) * 100);
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const col = pct > 85 ? C.re : pct > 70 ? C.am : color;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.bo} strokeWidth={7} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={7}
          strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontWeight: 900, fontSize: size * 0.2, color: col, lineHeight: 1 }}>{pct}%</div>
        <div style={{ fontSize: size * 0.1, color: C.mu, fontWeight: 700 }}>BEDS</div>
      </div>
    </div>
  );
};

// ─── WAIT BADGE ───────────────────────────────────────────────────────────────
const WaitBadge = ({ mins }) => {
  const col = mins <= 10 ? C.gr : mins <= 20 ? C.am : C.re;
  const bg = mins <= 10 ? C.gbg : mins <= 20 ? C.abg : "#fde8e8";
  return <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: bg, color: col }}>⏱ {mins} min</span>;
};

// ─── MINI STAT ────────────────────────────────────────────────────────────────
const MiniStat = ({ icon, label, value, color }) => (
  <div style={{ background: C.tf, borderRadius: 12, padding: "12px 10px", border: `1px solid ${C.bo}`, textAlign: "center" }}>
    <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
    <div style={{ fontWeight: 900, fontSize: 20, color: color || C.navy, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 10, color: C.mu, fontWeight: 700, marginTop: 2, textTransform: "uppercase", letterSpacing: .5 }}>{label}</div>
  </div>
);

// ─── DEPT DETAIL MODAL ───────────────────────────────────────────────────────
function DeptDetail({ dept, docs, pats, appts, onClose, onEdit }) {
  const [tab, setTab] = useState("overview");

  const deptDocs = docs.filter(d => d.deptId === dept.id || d.dept === dept.name);
  const deptPats = pats.filter(p => p.dept === dept.name);
  const deptAppts = appts.filter(a => a.dept === dept.name);
  const occ = Math.round((dept.occupied / dept.beds) * 100);
  const available = dept.beds - dept.occupied;
  const occColor = occ > 85 ? C.re : occ > 70 ? C.am : dept.color;

  const TABS = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "staff", label: "Staff", icon: "👨‍⚕️" },
    { id: "patients", label: "Patients", icon: "🏥" },
    { id: "appointments", label: "Appointments", icon: "📅" },
  ];

  const apptStatusData = ["Confirmed", "Pending", "Cancelled"]
    .map(s => ({ name: s, value: deptAppts.filter(a => a.status === s).length }))
    .filter(d => d.value > 0);
  const PIE_COLORS = [C.teal, C.am, C.re];

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", paddingBottom: 16, borderBottom: `1px solid ${C.bo}`, marginBottom: 0 }}>
        <div style={{ width: 58, height: 58, borderRadius: 16, flexShrink: 0, background: dept.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
          {DEPT_ICONS[dept.icon] || "🏥"}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 19, color: C.navy, marginBottom: 3 }}>{dept.name}</div>
          <div style={{ fontSize: 13, color: C.mu, marginBottom: 6 }}>
            Head: <strong style={{ color: C.navy }}>{dept.head}</strong>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <WaitBadge mins={dept.waitTime || 20} />
            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: dept.color + "18", color: dept.color }}>
              {dept.admissionsToday || 0} admissions today
            </span>
            {dept.location && (
              <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.bbg, color: C.bl }}>
                📍 {dept.location}
              </span>
            )}
          </div>
        </div>
        <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={onEdit} />
      </div>

      {/* Key metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10, margin: "14px 0", paddingBottom: 14, borderBottom: `1px solid ${C.bo}` }}>
        <MiniStat icon="👨‍⚕️" label="Doctors" value={dept.doctors} color={C.bl} />
        <MiniStat icon="👩‍⚕️" label="Nurses" value={dept.nurses} color={C.pu} />
        <MiniStat icon="🛏️" label="Total Beds" value={dept.beds} color={C.navy} />
        <MiniStat icon="✅" label="Available" value={available} color={available > 0 ? C.gr : C.re} />
        <MiniStat icon="📋" label="Appts" value={deptAppts.filter(a => a.status !== "Cancelled").length} color={C.teal} />
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, marginBottom: 18, borderBottom: `1px solid ${C.bo}` }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            display: "flex", alignItems: "center", gap: 5, padding: "9px 14px", border: "none", cursor: "pointer",
            fontWeight: 700, fontSize: 12, fontFamily: "inherit", background: "transparent", whiteSpace: "nowrap",
            color: tab === t.id ? C.teal : C.mu,
            borderBottom: tab === t.id ? `2.5px solid ${C.teal}` : "2.5px solid transparent",
            transition: "all .2s"
          }}><span>{t.icon}</span>{t.label}</button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {/* Occupancy */}
            <div style={{ background: C.tf, border: `1px solid ${C.bo}`, borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 14 }}>Bed Occupancy</div>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <OccRing occupied={dept.occupied} beds={dept.beds} color={dept.color} size={90} />
                <div style={{ flex: 1 }}>
                  {[["Occupied", dept.occupied, occColor], ["Available", available, C.gr], ["Total", dept.beds, C.navy]].map(([l, v, c]) => (
                    <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, fontSize: 13 }}>
                      <span style={{ color: C.mu, fontWeight: 600 }}>{l}</span>
                      <span style={{ fontWeight: 800, color: c }}>{v}</span>
                    </div>
                  ))}
                  <div style={{ height: 7, background: C.bo, borderRadius: 8, overflow: "hidden", marginTop: 8 }}>
                    <div style={{ width: `${occ}%`, height: "100%", background: occColor, borderRadius: 8 }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Info */}
            <div style={{ background: C.tf, border: `1px solid ${C.bo}`, borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Department Info</div>
              <IF label="Location" value={dept.location || "—"} />
              <IF label="Extension" value={dept.ext ? `Ext. ${dept.ext}` : "—"} />
              <IF label="Direct Line" value={dept.phone || "—"} />
              <IF label="Avg. Wait Time" value={<WaitBadge mins={dept.waitTime || 20} />} />
              <IF label="Admissions Today" value={<strong style={{ color: C.teal }}>{dept.admissionsToday || 0}</strong>} />
            </div>
          </div>

          {/* Appointment distribution */}
          {apptStatusData.length > 0 && (
            <div style={{ marginTop: 14, background: C.tf, border: `1px solid ${C.bo}`, borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Appointment Breakdown</div>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <ResponsiveContainer width={120} height={120}>
                  <PieChart>
                    <Pie data={apptStatusData} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={55} paddingAngle={3}>
                      {apptStatusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % 3]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {apptStatusData.map((d, i) => (
                    <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 9, height: 9, borderRadius: "50%", background: PIE_COLORS[i % 3] }} />
                        <span style={{ fontSize: 12, color: C.sl, fontWeight: 600 }}>{d.name}</span>
                      </div>
                      <span style={{ fontWeight: 800, color: C.navy }}>{d.value}</span>
                    </div>
                  ))}
                  <div style={{ paddingTop: 8, borderTop: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 12, color: C.mu }}>Total</span>
                    <span style={{ fontWeight: 800, color: C.navy }}>{deptAppts.length}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Staff ratios */}
          <div style={{ marginTop: 14, background: C.tf, border: `1px solid ${C.bo}`, borderRadius: 14, padding: "16px 18px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Staff Ratios</div>
            <div style={{ display: "flex", gap: 12 }}>
              {[
                { label: "Patients / Doctor", value: dept.doctors > 0 ? (dept.occupied / dept.doctors).toFixed(1) : "—", icon: "🩺", high: dept.doctors > 0 && (dept.occupied / dept.doctors) > 8 },
                { label: "Patients / Nurse", value: dept.nurses > 0 ? (dept.occupied / dept.nurses).toFixed(1) : "—", icon: "👩‍⚕️", high: dept.nurses > 0 && (dept.occupied / dept.nurses) > 5 },
                { label: "Doctor : Nurse", value: dept.doctors > 0 ? `1 : ${(dept.nurses / dept.doctors).toFixed(1)}` : "—", icon: "⚖️", high: false },
              ].map(r => (
                <div key={r.label} style={{ flex: 1, background: r.high ? "#fff8f5" : C.wh, border: `1px solid ${r.high ? C.am : C.bo}`, borderRadius: 10, padding: "10px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{r.icon}</div>
                  <div style={{ fontWeight: 800, fontSize: 17, color: r.high ? C.am : C.navy }}>{r.value}</div>
                  <div style={{ fontSize: 10, color: C.mu, marginTop: 2 }}>{r.label}</div>
                  {r.high && <div style={{ fontSize: 9, color: C.am, fontWeight: 700, marginTop: 2 }}>⚠️ High Load</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Staff */}
      {tab === "staff" && (
        <div>
          {deptDocs.length === 0
            ? <div style={{ textAlign: "center", padding: 36, color: C.mu }}><div style={{ fontSize: 32, marginBottom: 8 }}>👨‍⚕️</div><div style={{ fontWeight: 700 }}>No doctors linked to this department</div></div>
            : deptDocs.map(d => (
              <div key={d.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.bo}`, marginBottom: 10, alignItems: "center", background: C.tf }}>
                <Av src={d.img} name={d.name} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{d.name}</div>
                    <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10.5, fontWeight: 700, background: d.status === "Available" ? C.gbg : "#fde8e8", color: d.status === "Available" ? C.gr : C.re }}>{d.status}</span>
                  </div>
                  <div style={{ fontSize: 11, color: C.teal, fontWeight: 700, marginTop: 1 }}>{d.spec}</div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>{d.exp} yrs exp · ⭐ {d.rating} · {d.pts} patients · {d.shift}</div>
                </div>
                <div style={{ fontSize: 11, color: C.mu, textAlign: "right" }}>
                  {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].filter(day => d.sch?.[day]).map(day => day[0]).join(" ")}
                </div>
              </div>
            ))
          }
          <div style={{ padding: "12px 14px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            <span style={{ fontSize: 12, color: C.mu, fontWeight: 600 }}>Total Nursing Staff</span>
            <span style={{ fontWeight: 800, color: C.navy }}>{dept.nurses} nurses</span>
          </div>
        </div>
      )}

      {/* Patients */}
      {tab === "patients" && (
        <div>
          {deptPats.length === 0
            ? <div style={{ textAlign: "center", padding: 36, color: C.mu }}><div style={{ fontSize: 32, marginBottom: 8 }}>🏥</div><div style={{ fontWeight: 700 }}>No patients currently in this department</div></div>
            : deptPats.map(p => (
              <div key={p.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, border: `1px solid ${p.status === "Critical" ? C.re : C.bo}`, marginBottom: 10, alignItems: "center", background: p.status === "Critical" ? "#fff8f8" : C.tf }}>
                <Av src={p.img} name={p.name} size={36} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{p.name}</div>
                    {p.status === "Critical" && <span>🚨</span>}
                  </div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>{p.diagnosis} · Room {p.room} · {p.ward}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{p.age} yrs · {p.gender} · 🩸 {p.blood}
                    {(p.allergies && p.allergies !== "None") && <span style={{ color: C.re, fontWeight: 700, marginLeft: 6 }}>⚠️ {p.allergies}</span>}
                  </div>
                </div>
                <Badge s={p.status} />
              </div>
            ))
          }
        </div>
      )}

      {/* Appointments */}
      {tab === "appointments" && (
        <div>
          {deptAppts.length === 0
            ? <div style={{ textAlign: "center", padding: 36, color: C.mu }}><div style={{ fontSize: 32, marginBottom: 8 }}>📅</div><div style={{ fontWeight: 700 }}>No appointments scheduled</div></div>
            : deptAppts.map(a => (
              <div key={a.id} style={{ display: "flex", gap: 12, padding: "11px 14px", borderRadius: 12, border: `1px solid ${a.priority === "Urgent" ? C.re : C.bo}`, marginBottom: 8, alignItems: "flex-start", background: a.priority === "Urgent" ? "#fff8f8" : C.tf }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: a.priority === "Urgent" ? "#fde8e8" : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                  {a.priority === "Urgent" ? "🚨" : "📅"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{a.treatment}</div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>👤 {a.name} · 👨‍⚕️ {a.doctor} · {a.date} {a.time}</div>
                  {a.room && <div style={{ fontSize: 11, color: C.mu }}>📍 {a.room}{a.duration ? ` · ⏱ ${a.duration} min` : ""}</div>}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                  <Badge s={a.status} />
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: a.priority === "Urgent" ? C.re : a.priority === "High" ? C.am : C.mu }}>{a.priority}</span>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

// ─── DEPT FORM ────────────────────────────────────────────────────────────────
function DeptForm({ initial, docs, onSave, onClose }) {
  const [f, setF] = useState({
    name: "", head: "", headId: "", doctors: 0, nurses: 0,
    beds: 0, occupied: 0, waitTime: 20, admissionsToday: 0,
    phone: "", ext: "", location: "", color: "#00B8A9", icon: "stethoscope",
    ...initial
  });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Department Name" value={f.name} onChange={v => upd("name", v)} req />
        <FIn label="Head of Department" value={f.headId} onChange={v => upd("headId", v)} opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Total Doctors" value={String(f.doctors)} onChange={v => upd("doctors", Number(v))} type="number" />
        <FIn label="Total Nurses" value={String(f.nurses)} onChange={v => upd("nurses", Number(v))} type="number" />
        <FIn label="Total Beds" value={String(f.beds)} onChange={v => upd("beds", Number(v))} type="number" />
        <FIn label="Occupied Beds" value={String(f.occupied)} onChange={v => upd("occupied", Number(v))} type="number" />
        <FIn label="Avg. Wait Time (min)" value={String(f.waitTime)} onChange={v => upd("waitTime", Number(v))} type="number" />
        <FIn label="Admissions Today" value={String(f.admissionsToday)} onChange={v => upd("admissionsToday", Number(v))} type="number" />
        <FIn label="Phone" value={f.phone} onChange={v => upd("phone", v)} />
        <FIn label="Extension" value={f.ext} onChange={v => upd("ext", v)} placeholder="e.g. 104" />
      </div>
      <FIn label="Location" value={f.location} onChange={v => upd("location", v)} placeholder="e.g. Building B, Floor 3" />
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Department Color</label>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input type="color" value={f.color} onChange={e => upd("color", e.target.value)} style={{ width: 40, height: 36, borderRadius: 8, border: "none", cursor: "pointer" }} />
          {["#00B8A9","#e53935","#1565c0","#c47a0a","#5b21b6","#1b7a4e","#1e4068","#37474f"].map(c => (
            <button key={c} onClick={() => upd("color", c)} style={{ width: 26, height: 26, borderRadius: "50%", background: c, border: f.color === c ? `3px solid ${C.navy}` : "3px solid transparent", cursor: "pointer" }} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Add Department"} v="primary" onClick={() => {
          const headDoc = docs.find(d => d.id === f.headId);
          onSave({ ...f, head: headDoc?.name || f.head });
        }} />
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Departments() {
  const { docs, pats, appts, toast, nurses: allNurses } = useC();
  const [depts, setDepts] = useState(INIT_DEPTS);
  const [sel, setSel] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [search, setSrch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [view, setView] = useState("grid");

  const save = (data) => {
    if (data.id) {
      setDepts(p => p.map(d => d.id === data.id ? { ...d, ...data } : d));
      toast("Department updated.", "success");
    } else {
      setDepts(p => [{ ...data, id: "dept" + Date.now() }, ...p]);
      toast("Department added.", "success");
    }
    setShowForm(false); setEditDept(null);
    if (sel?.id === data.id) setSel(prev => ({ ...prev, ...data }));
  };

  const removeDept = (id) => {
    setDepts(p => p.filter(d => d.id !== id));
    toast("Department removed.", "success");
    setConfirm(null); setSel(null);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let arr = depts.filter(d => [d.name, d.head, d.location || ""].join(" ").toLowerCase().includes(q));
    if (sortBy === "occupancy") arr = [...arr].sort((a, b) => (b.occupied / b.beds) - (a.occupied / a.beds));
    else if (sortBy === "beds") arr = [...arr].sort((a, b) => b.beds - a.beds);
    else if (sortBy === "wait") arr = [...arr].sort((a, b) => (a.waitTime || 99) - (b.waitTime || 99));
    else arr = [...arr].sort((a, b) => a.name.localeCompare(b.name));
    return arr;
  }, [depts, search, sortBy]);

  // Summary stats
  const totalBeds = depts.reduce((s, d) => s + d.beds, 0);
  const totalOcc = depts.reduce((s, d) => s + d.occupied, 0);
  const totalDocs = depts.reduce((s, d) => s + d.doctors, 0);
  const totalAdmissions = depts.reduce((s, d) => s + (d.admissionsToday || 0), 0);
  const overallOcc = totalBeds > 0 ? Math.round((totalOcc / totalBeds) * 100) : 0;
  const criticalDepts = depts.filter(d => Math.round((d.occupied / d.beds) * 100) > 85);

  // Bar chart data
  const chartData = depts.map(d => ({
    name: d.name.split(" ")[0],
    occupied: d.occupied,
    available: d.beds - d.occupied,
    color: d.color
  })).sort((a, b) => b.occupied - a.occupied).slice(0, 8);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: C.navy, margin: 0 }}>Departments</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>
            {depts.length} departments · {totalDocs} doctors · {totalBeds} beds
            {criticalDepts.length > 0 && <span style={{ color: C.re, fontWeight: 700, marginLeft: 8 }}>⚠️ {criticalDepts.length} dept{criticalDepts.length > 1 ? "s" : ""} near capacity</span>}
          </p>
        </div>
        <Btn ch="+ Add Department" v="primary" onClick={() => { setEditDept(null); setShowForm(true); }} />
      </div>

      {/* Top Stats */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "Total Departments", value: depts.length, icon: "🏥", color: C.navy },
          { label: "Total Beds", value: totalBeds, icon: "🛏️", color: C.bl, sub: `${totalOcc} occupied` },
          { label: "Overall Occupancy", value: `${overallOcc}%`, icon: "📊", color: overallOcc > 80 ? C.re : overallOcc > 65 ? C.am : C.gr },
          { label: "Admissions Today", value: totalAdmissions, icon: "📥", color: C.teal },
        ].map(s => (
          <div key={s.label} style={{ ...card, flex: 1, padding: "17px 18px", borderTop: `4px solid ${s.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 26, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase", letterSpacing: .6, marginTop: 2 }}>{s.label}</div>
                {s.sub && <div style={{ fontSize: 11, color: C.mu }}>{s.sub}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Occupancy Overview Bar Chart */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>Bed Occupancy by Department</div>
          <div style={{ display: "flex", gap: 10, fontSize: 11, color: C.mu }}>
            <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: C.teal, marginRight: 4 }} />Occupied</span>
            <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: C.bo, marginRight: 4 }} />Available</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: C.mu }} />
            <YAxis tick={{ fontSize: 10, fill: C.mu }} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${C.bo}` }}
              formatter={(v, n) => [v, n === "occupied" ? "Occupied" : "Available"]}
            />
            <Bar dataKey="occupied" stackId="a" fill={C.teal} radius={[0, 0, 0, 0]} name="Occupied" />
            <Bar dataKey="available" stackId="a" fill={C.bo} radius={[4, 4, 0, 0]} name="Available" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Occupancy compact list */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>Occupancy Summary</div>
          <div style={{ display: "flex", gap: 8 }}>
            <Srch val={search} set={v => { setSrch(v); }} ph="Search departments…" w={200} />
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${C.bo}`, fontSize: 12, color: C.navy, background: C.tf, cursor: "pointer", fontFamily: "inherit" }}>
              <option value="name">Sort: Name</option>
              <option value="occupancy">Sort: Occupancy</option>
              <option value="beds">Sort: Beds</option>
              <option value="wait">Sort: Wait Time</option>
            </select>
            {[["grid","⊞"],["list","☰"]].map(([v, ic]) => (
              <button key={v} onClick={() => setView(v)} style={{ padding: "6px 12px", borderRadius: 10, border: `1.5px solid ${view === v ? C.teal : C.bo}`, background: view === v ? C.teal : C.wh, color: view === v ? "#fff" : C.sl, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>{ic}</button>
            ))}
          </div>
        </div>

        {view === "list" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map(dept => {
              const occ = Math.round((dept.occupied / dept.beds) * 100);
              const occColor = occ > 85 ? C.re : occ > 70 ? C.am : dept.color;
              return (
                <div key={dept.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 12, border: `1px solid ${occ > 85 ? C.re : C.bo}`, background: occ > 85 ? "#fff8f8" : C.tf, transition: "all .2s", cursor: "pointer" }}
                  onClick={() => setSel(dept)}
                  onMouseEnter={e => e.currentTarget.style.background = occ > 85 ? "#fde8e8" : C.ow}
                  onMouseLeave={e => e.currentTarget.style.background = occ > 85 ? "#fff8f8" : C.tf}>
                  <span style={{ fontSize: 22, width: 30, flexShrink: 0 }}>{DEPT_ICONS[dept.icon] || "🏥"}</span>
                  <div style={{ width: 180, flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{dept.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{dept.occupied}/{dept.beds} beds · <WaitBadge mins={dept.waitTime || 20} /></div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <PBar val={dept.occupied} max={dept.beds} color={occColor} />
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <Btn ch="View" v="ghost" sz="sm" onClick={e => { e.stopPropagation(); setSel(dept); }} />
                    <Btn ch="Edit" v="outline" sz="sm" onClick={e => { e.stopPropagation(); setEditDept(dept); setShowForm(true); }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grid View (outside the card) */}
      {view === "grid" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16, marginTop: -8 }}>
          {filtered.map(dept => {
            const occ = Math.round((dept.occupied / dept.beds) * 100);
            const occColor = occ > 85 ? C.re : occ > 70 ? C.am : dept.color;
            return (
              <div key={dept.id}
                onClick={() => setSel(dept)}
                style={{ ...card, cursor: "pointer", transition: "all .22s", borderTop: `4px solid ${dept.color}`, position: "relative" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; }}>

                {occ > 85 && (
                  <div style={{ position: "absolute", top: 12, right: 12, padding: "2px 8px", borderRadius: 20, fontSize: 10.5, fontWeight: 800, background: "#fde8e8", color: C.re }}>
                    ⚠️ Near Capacity
                  </div>
                )}

                {/* Icon + Name */}
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: dept.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                    {DEPT_ICONS[dept.icon] || "🏥"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 14, color: C.navy }}>{dept.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{dept.head}</div>
                  </div>
                </div>

                {/* Stats grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                  {[["Doctors", dept.doctors, "👨‍⚕️"], ["Nurses", dept.nurses, "👩‍⚕️"], ["Beds", dept.beds, "🛏️"]].map(([l, v, ic]) => (
                    <div key={l} style={{ background: C.tf, borderRadius: 10, padding: "9px 6px", textAlign: "center", border: `1px solid ${C.bo}` }}>
                      <div style={{ fontSize: 14, marginBottom: 2 }}>{ic}</div>
                      <div style={{ fontWeight: 700, fontSize: 17, color: C.navy, lineHeight: 1 }}>{v}</div>
                      <div style={{ fontSize: 10, color: C.mu, marginTop: 1 }}>{l}</div>
                    </div>
                  ))}
                </div>

                {/* Wait time + admissions */}
                <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
                  <WaitBadge mins={dept.waitTime || 20} />
                  <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.tb, color: C.teal }}>
                    📥 {dept.admissionsToday || 0} today
                  </span>
                </div>

                {/* Occupancy bar */}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.mu, marginBottom: 6, fontWeight: 600 }}>
                  <span>Bed Occupancy</span>
                  <span style={{ fontWeight: 800, color: occColor }}>{occ}% ({dept.occupied}/{dept.beds})</span>
                </div>
                <PBar val={dept.occupied} max={dept.beds} color={occColor} />

                <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
                  <Btn ch="View Details" v="primary" sz="sm" onClick={e => { e.stopPropagation(); setSel(dept); }} style={{ flex: 1 }} />
                  <Btn ch="Edit" v="outline" sz="sm" onClick={e => { e.stopPropagation(); setEditDept(dept); setShowForm(true); }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {sel && !showForm && (
        <Modal title={`${DEPT_ICONS[sel.icon] || "🏥"} ${sel.name}`} sub={`Head: ${sel.head}`} onClose={() => setSel(null)} width={780}>
          <DeptDetail
            dept={sel} docs={docs} pats={pats} appts={appts}
            onClose={() => setSel(null)}
            onEdit={() => { setEditDept(sel); setShowForm(true); }}
          />
        </Modal>
      )}
      {showForm && (
        <Modal title={editDept ? "Edit Department" : "Add Department"} onClose={() => { setShowForm(false); setEditDept(null); }} width={680}>
          <DeptForm initial={editDept || {}} docs={docs} onSave={save} onClose={() => { setShowForm(false); setEditDept(null); }} />
        </Modal>
      )}
      {confirm?.type === "remove" && (
        <Confirm
          title="Remove Department"
          msg={`Remove "${confirm.name}"? All linked data will remain but the department entry will be deleted.`}
          onOk={() => removeDept(confirm.id)}
          onCancel={() => setConfirm(null)}
          v="danger"
        />
      )}
    </div>
  );
}
