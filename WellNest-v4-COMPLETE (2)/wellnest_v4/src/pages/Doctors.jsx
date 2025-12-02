import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Srch, Modal, IF, Av, FIn, Confirm } from "../components/ui";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  CartesianGrid
} from "recharts";

// ─── STAR RATING ─────────────────────────────────────────────────────────────
const Stars = ({ rating, size = 13 }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{
          fontSize: size,
          color: i <= full ? "#f59e0b" : (i === full + 1 && half) ? "#f59e0b" : "#d1d5db"
        }}>
          {i <= full ? "★" : (i === full + 1 && half) ? "⯨" : "☆"}
        </span>
      ))}
      <span style={{ fontSize: size - 1, color: C.am, fontWeight: 800, marginLeft: 4 }}>{rating}</span>
    </span>
  );
};

// ─── STATUS DOT ──────────────────────────────────────────────────────────────
const StatusDot = ({ status, size = 11 }) => (
  <span style={{
    width: size, height: size, borderRadius: "50%",
    background: status === "Available" ? C.gl : C.rl,
    display: "inline-block",
    boxShadow: `0 0 0 3px ${status === "Available" ? C.gbg : C.rbg}`,
    flexShrink: 0
  }} />
);

// ─── METRIC CARD ────────────────────────────────────────────────────────────
const MetricCard = ({ icon, label, value, sub, color }) => (
  <div style={{ background: C.tf, borderRadius: 14, padding: "14px 16px", border: `1px solid ${C.bo}`, textAlign: "center" }}>
    <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
    <div style={{ fontWeight: 900, fontSize: 22, color: color || C.navy, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, marginTop: 3, textTransform: "uppercase", letterSpacing: .6 }}>{label}</div>
    {sub && <div style={{ fontSize: 10.5, color: C.mu, marginTop: 2 }}>{sub}</div>}
  </div>
);

// ─── SCHEDULE GRID ───────────────────────────────────────────────────────────
const ScheduleGrid = ({ doc }) => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const workDays = days.filter(d => doc.sch?.[d]).length;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7 }}>Weekly Schedule</div>
        <span style={{ fontSize: 11, color: C.teal, fontWeight: 700 }}>
          {workDays} day{workDays !== 1 ? "s" : ""}/week · {doc.shift}
        </span>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {days.map(d => {
          const on = doc.sch?.[d];
          return (
            <div key={d} style={{
              flex: 1, textAlign: "center", padding: "10px 4px", borderRadius: 12,
              background: on ? C.teal : C.tf,
              border: `1.5px solid ${on ? C.teal : C.bo}`,
              transition: "all .2s"
            }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: on ? "#fff" : C.mu, marginBottom: 3 }}>{d}</div>
              <div style={{ fontSize: 9, color: on ? "rgba(255,255,255,.85)" : C.gh }}>
                {on ? "✓" : "—"}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        <div style={{ flex: 1, background: C.tbg, borderRadius: 10, padding: "8px 12px", border: `1px solid ${C.bo}` }}>
          <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, marginBottom: 2 }}>SHIFT HOURS</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>🕐 {doc.shift}</div>
        </div>
        <div style={{ flex: 1, background: C.tf, borderRadius: 10, padding: "8px 12px", border: `1px solid ${C.bo}` }}>
          <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, marginBottom: 2 }}>DAYS ACTIVE</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>📅 {workDays} / 7 days</div>
        </div>
        <div style={{ flex: 1, background: C.tf, borderRadius: 10, padding: "8px 12px", border: `1px solid ${C.bo}` }}>
          <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, marginBottom: 2 }}>CURRENT STATUS</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
            <StatusDot status={doc.status} size={9} />
            <span style={{ fontSize: 12, fontWeight: 700, color: doc.status === "Available" ? C.gr : C.re }}>{doc.status}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── PERFORMANCE RADAR ───────────────────────────────────────────────────────
const PerformanceRadar = ({ doc }) => {
  const data = [
    { metric: "Patient Load", value: Math.min(100, Math.round((doc.pts / 250) * 100)) },
    { metric: "Rating", value: Math.round((doc.rating / 5) * 100) },
    { metric: "Experience", value: Math.min(100, Math.round((doc.exp / 20) * 100)) },
    { metric: "Success Rate", value: doc.successRate || 95 },
    { metric: "Availability", value: Object.values(doc.sch || {}).filter(Boolean).length * 14 },
    { metric: "Appt. Count", value: Math.min(100, Math.round((doc.totalAppointments || 500) / 22)) },
  ];
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>
        Performance Overview
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <RadarChart data={data} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
          <PolarGrid stroke={C.bo} />
          <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: C.mu, fontWeight: 700 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar dataKey="value" stroke={C.teal} fill={C.teal} fillOpacity={0.25} strokeWidth={2} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

// ─── APPOINTMENT HISTORY CHART ────────────────────────────────────────────────
const AppointmentChart = ({ appts }) => {
  const byDay = appts.reduce((acc, a) => {
    const d = a.date?.slice(5) || "—";
    acc[d] = (acc[d] || 0) + 1;
    return acc;
  }, {});
  const data = Object.entries(byDay).slice(-7).map(([d, count]) => ({ d, count }));
  if (data.length === 0) return <div style={{ textAlign: "center", padding: 20, color: C.mu, fontSize: 12 }}>No appointment data.</div>;
  return (
    <ResponsiveContainer width="100%" height={100}>
      <BarChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
        <XAxis dataKey="d" tick={{ fontSize: 9, fill: C.mu }} />
        <YAxis tick={{ fontSize: 9, fill: C.mu }} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${C.bo}` }} />
        <Bar dataKey="count" fill={C.teal} radius={[4, 4, 0, 0]} name="Appointments" />
      </BarChart>
    </ResponsiveContainer>
  );
};

// ─── DOCTOR DETAIL MODAL ─────────────────────────────────────────────────────
function DocDetail({ doc, onEdit, onToggle, onClose }) {
  const { appts, pats, nurses } = useC();
  const [tab, setTab] = useState("profile");
  const docAppts = appts.filter(a => a.doctorId === doc.id);
  const docPats = pats.filter(p => p.doctorId === doc.id);
  const docNurses = nurses ? nurses.filter(n => n.supervisorId === doc.id) : [];
  const upcoming = docAppts.filter(a => a.status !== "Cancelled").slice(0, 6);

  const TABS = [
    { id: "profile", label: "Profile", icon: "👤" },
    { id: "schedule", label: "Schedule & Stats", icon: "📅" },
    { id: "patients", label: "My Patients", icon: "👥" },
    { id: "appointments", label: "Appointments", icon: "🗓️" },
  ];

  const priorityColors = { Urgent: C.re, High: C.am, Normal: C.gr };

  return (
    <div>
      {/* ─ Header ─ */}
      <div style={{ display: "flex", gap: 20, alignItems: "flex-start", paddingBottom: 18, borderBottom: `1px solid ${C.bo}`, marginBottom: 0 }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <Av src={doc.img} name={doc.name} size={84} />
          <StatusDot status={doc.status} size={14} />
          <span style={{
            position: "absolute", bottom: 2, right: 2, width: 14, height: 14, borderRadius: "50%",
            background: doc.status === "Available" ? C.gl : C.rl,
            border: "2.5px solid white", display: "block"
          }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 900, fontSize: 19, color: C.navy, marginBottom: 4 }}>{doc.name}</div>
          <div style={{ color: C.teal, fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{doc.spec} · {doc.dept}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <Badge s={doc.status} sz="md" />
            <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.tb, color: C.teal }}>
              🏅 {doc.exp} yrs experience
            </span>
            <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#fff8e6", color: C.am }}>
              <Stars rating={doc.rating} size={11} />
            </span>
          </div>
          <div style={{ fontSize: 12, color: C.mu }}>📧 {doc.email} · 📞 {doc.phone}</div>
          {doc.joinedDate && <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>🗓️ Joined: {doc.joinedDate}</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
          <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={onEdit} />
          <Btn
            ch={doc.status === "Available" ? "🔴 Set Unavailable" : "🟢 Set Available"}
            v={doc.status === "Available" ? "danger" : "green"} sz="sm"
            onClick={onToggle}
          />
        </div>
      </div>

      {/* ─ Quick metrics row ─ */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, margin: "14px 0", paddingBottom: 14, borderBottom: `1px solid ${C.bo}` }}>
        <MetricCard icon="👥" label="Total Patients" value={doc.pts} color={C.bl} />
        <MetricCard icon="🗓️" label="Total Appointments" value={(doc.totalAppointments || 0).toLocaleString()} color={C.teal} />
        <MetricCard icon="✅" label="Success Rate" value={`${doc.successRate || 95}%`} color={C.gr} />
        <MetricCard icon="🌐" label="Languages" value={doc.languages?.length || 1} sub={doc.languages?.join(", ")} color={C.pu} />
      </div>

      {/* ─ Tabs ─ */}
      <div style={{ display: "flex", gap: 0, marginBottom: 18, borderBottom: `1px solid ${C.bo}` }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            display: "flex", alignItems: "center", gap: 5, padding: "9px 14px", border: "none", cursor: "pointer",
            fontWeight: 700, fontSize: 12, fontFamily: "inherit", background: "transparent", whiteSpace: "nowrap",
            color: tab === t.id ? C.teal : C.mu,
            borderBottom: tab === t.id ? `2.5px solid ${C.teal}` : "2.5px solid transparent",
            transition: "all .2s"
          }}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* ─ Profile Tab ─ */}
      {tab === "profile" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Contact & Info</div>
              <IF label="Phone" value={doc.phone} />
              <IF label="Email" value={doc.email} />
              <IF label="Department" value={doc.dept} />
              <IF label="Specialty" value={doc.spec} />
              <IF label="Joined WellNest" value={doc.joinedDate} />
              <IF label="Languages" value={doc.languages?.join(", ") || "English"} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Qualifications</div>
              {(doc.qualifications || []).map((q, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 10, padding: "9px 12px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}` }}>
                  <span style={{ color: C.teal, fontWeight: 800, fontSize: 14, flexShrink: 0, marginTop: 1 }}>🎓</span>
                  <span style={{ fontSize: 12.5, color: C.navy, fontWeight: 600, lineHeight: 1.4 }}>{q}</span>
                </div>
              ))}
              {(!doc.qualifications || doc.qualifications.length === 0) && (
                <div style={{ fontSize: 12, color: C.mu }}>No qualifications listed.</div>
              )}
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 8 }}>Professional Biography</div>
            <div style={{ background: C.tf, borderRadius: 12, padding: "13px 16px", border: `1px solid ${C.bo}`, fontSize: 13, color: C.navy, lineHeight: 1.75 }}>
              {doc.bio || "No biography on file."}
            </div>
          </div>
          {docNurses.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Nursing Team ({docNurses.length})</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {docNurses.map(n => (
                  <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}` }}>
                    <Av src={n.img} name={n.name} size={36} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{n.name}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{n.grade} · {n.ward} · {n.shift}</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: n.status === "On Duty" ? C.gbg : C.tf, color: n.status === "On Duty" ? C.gr : C.mu }}>{n.status}</span>
                    <span style={{ fontSize: 11, color: C.am, fontWeight: 700 }}>★ {n.rating}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─ Schedule & Stats Tab ─ */}
      {tab === "schedule" && (
        <div>
          <ScheduleGrid doc={doc} />
          <div style={{ marginTop: 24 }}>
            <PerformanceRadar doc={doc} />
          </div>
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Appointment Volume (by Date)</div>
            <AppointmentChart appts={docAppts} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 16 }}>
            <div style={{ background: C.tf, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.bo}` }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .6, marginBottom: 8 }}>Appointments by Priority</div>
              {["Urgent", "High", "Normal"].map(p => {
                const cnt = docAppts.filter(a => a.priority === p).length;
                const pct = docAppts.length > 0 ? Math.round((cnt / docAppts.length) * 100) : 0;
                return (
                  <div key={p} style={{ marginBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, color: priorityColors[p] }}>{p}</span>
                      <span style={{ color: C.mu }}>{cnt} ({pct}%)</span>
                    </div>
                    <div style={{ height: 6, background: C.bo, borderRadius: 6, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: priorityColors[p], borderRadius: 6, transition: "width .5s" }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ background: C.tf, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.bo}` }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .6, marginBottom: 8 }}>Appointment Statuses</div>
              {["Confirmed", "Pending", "Cancelled"].map(s => {
                const cnt = docAppts.filter(a => a.status === s).length;
                const colors = { Confirmed: C.teal, Pending: C.am, Cancelled: C.re };
                return (
                  <div key={s} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, padding: "5px 8px", borderRadius: 8, background: C.wh, border: `1px solid ${C.bo}` }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: colors[s] }}>{s}</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: C.navy }}>{cnt}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─ Patients Tab ─ */}
      {tab === "patients" && (
        <div>
          {docPats.length === 0
            ? <div style={{ textAlign: "center", padding: 36, color: C.mu }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🩺</div>
              <div style={{ fontWeight: 700 }}>No patients currently assigned</div>
            </div>
            : docPats.map(p => (
              <div key={p.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.bo}`, marginBottom: 10, alignItems: "center", background: p.status === "Critical" ? "#fff8f8" : C.tf, transition: "all .2s" }}>
                <Av src={p.img} name={p.name} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{p.name}</div>
                    {p.status === "Critical" && <span style={{ fontSize: 12 }}>🚨</span>}
                  </div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>{p.diagnosis} · {p.ward}, {p.room}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>
                    {p.age} yrs · {p.gender} · 🩸 {p.blood}
                    {(p.allergies && p.allergies !== "None") && <span style={{ color: C.re, fontWeight: 700, marginLeft: 6 }}>⚠️ {p.allergies}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5 }}>
                  <Badge s={p.status} />
                  <div style={{ fontSize: 10, color: C.mu }}>Admitted {p.admitted}</div>
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* ─ Appointments Tab ─ */}
      {tab === "appointments" && (
        <div>
          {upcoming.length === 0
            ? <div style={{ textAlign: "center", padding: 36, color: C.mu }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
              <div style={{ fontWeight: 700 }}>No appointments scheduled</div>
            </div>
            : upcoming.map(a => (
              <div key={a.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, border: `1px solid ${a.priority === "Urgent" ? C.re : C.bo}`, marginBottom: 10, alignItems: "flex-start", background: a.priority === "Urgent" ? "#fff8f8" : C.tf }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: a.priority === "Urgent" ? "#fde8e8" : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                  {a.priority === "Urgent" ? "🚨" : a.type === "Ward Round" ? "🏥" : "📅"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{a.treatment}</div>
                    <Badge s={a.status} />
                  </div>
                  <div style={{ fontSize: 12, color: C.sl, marginTop: 2 }}>👤 {a.name}</div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>
                    📅 {a.date} at {a.time}
                    {a.duration && <span> · ⏱ {a.duration} min</span>}
                    {a.room && <span> · 📍 {a.room}</span>}
                  </div>
                  {a.notes && <div style={{ fontSize: 11, color: C.mu, marginTop: 4, fontStyle: "italic" }}>"{a.notes}"</div>}
                  <div style={{ marginTop: 6, display: "flex", gap: 5 }}>
                    <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10.5, fontWeight: 700, background: a.priority === "Urgent" ? "#fde8e8" : a.priority === "High" ? C.abg : "#eceff1", color: a.priority === "Urgent" ? C.re : a.priority === "High" ? C.am : C.sl }}>
                      {a.priority} Priority
                    </span>
                    {a.type && <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10.5, fontWeight: 600, background: C.bbg, color: C.bl }}>{a.type}</span>}
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

// ─── DOCTOR FORM ─────────────────────────────────────────────────────────────
function DocForm({ initial, onSave, onClose }) {
  const SPECS = ["General Medicine", "Orthopedics", "Cardiology", "Pediatrics", "Dermatology", "Neurology", "Ophthalmology", "Oncology", "Emergency", "Surgery", "Psychiatry"];
  const [f, setF] = useState({
    name: "", spec: "General Medicine", dept: "General Medicine",
    shift: "09:00–17:00", status: "Available",
    phone: "", email: "", exp: 0, rating: 4.5,
    bio: "", img: "", joinedDate: "", successRate: 95,
    languages: "English", ...initial,
    languages: Array.isArray(initial?.languages) ? initial.languages.join(", ") : (initial?.languages || "English")
  });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [sch, setSch] = useState(initial?.sch || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false });
  const toggleDay = d => setSch(s => ({ ...s, [d]: !s[d] }));

  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Personal & Contact</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name" value={f.name} onChange={v => upd("name", v)} req />
        <FIn label="Specialty" value={f.spec} onChange={v => upd("spec", v)} opts={SPECS} />
        <FIn label="Department" value={f.dept} onChange={v => upd("dept", v)} />
        <FIn label="Shift Hours" value={f.shift} onChange={v => upd("shift", v)} placeholder="e.g. 09:00–17:00" />
        <FIn label="Phone" value={f.phone} onChange={v => upd("phone", v)} />
        <FIn label="Email" value={f.email} onChange={v => upd("email", v)} type="email" />
        <FIn label="Years of Experience" value={String(f.exp)} onChange={v => upd("exp", Number(v))} type="number" />
        <FIn label="Rating (out of 5.0)" value={String(f.rating)} onChange={v => upd("rating", Number(v))} type="number" />
        <FIn label="Status" value={f.status} onChange={v => upd("status", v)} opts={["Available", "Unavailable"]} />
        <FIn label="Joined Date" value={f.joinedDate || ""} onChange={v => upd("joinedDate", v)} type="date" />
        <FIn label="Success Rate (%)" value={String(f.successRate || 95)} onChange={v => upd("successRate", Number(v))} type="number" />
        <FIn label="Languages (comma-separated)" value={f.languages} onChange={v => upd("languages", v)} placeholder="e.g. English, Spanish" />
      </div>
      <FIn label="Photo URL" value={f.img || ""} onChange={v => upd("img", v)} placeholder="https://…" />

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 8 }}>Working Days</label>
        <div style={{ display: "flex", gap: 6 }}>
          {days.map(d => (
            <button key={d} onClick={() => toggleDay(d)} style={{
              flex: 1, padding: "8px 4px", borderRadius: 10, cursor: "pointer",
              border: `1.5px solid ${sch[d] ? C.teal : C.bo}`,
              background: sch[d] ? C.teal : C.tf,
              color: sch[d] ? "#fff" : C.sl,
              fontWeight: 700, fontSize: 11, fontFamily: "inherit"
            }}>{d}</button>
          ))}
        </div>
      </div>

      <FIn label="Professional Biography" value={f.bio || ""} onChange={v => upd("bio", v)} ta placeholder="Professional background, expertise, achievements…" />

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Add Doctor"} v="primary" onClick={() => onSave({
          ...f,
          sch,
          languages: f.languages.split(",").map(l => l.trim()).filter(Boolean)
        })} />
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Doctors() {
  const { docs, setDocs, appts, toast } = useC();
  const [search, setSrch] = useState("");
  const [specFilter, setSpec] = useState("All");
  const [statusFilter, setStatus] = useState("All");
  const [sel, setSel] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editDoc, setEditDoc] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [view, setView] = useState("grid");

  const specs = ["All", ...Array.from(new Set(docs.map(d => d.spec)))];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return docs.filter(d => {
      const matchSearch = [d.name, d.spec, d.dept, d.email].join(" ").toLowerCase().includes(q);
      const matchSpec = specFilter === "All" || d.spec === specFilter;
      const matchStatus = statusFilter === "All" || d.status === statusFilter;
      return matchSearch && matchSpec && matchStatus;
    });
  }, [docs, search, specFilter, statusFilter]);

  const save = (data) => {
    if (data.id) { setDocs(p => p.map(d => d.id === data.id ? { ...d, ...data } : d)); toast("Doctor profile updated.", "success"); }
    else { setDocs(p => [{ ...data, id: "d" + Date.now(), pts: 0, totalAppointments: 0 }, ...p]); toast("Doctor added to registry.", "success"); }
    setShowForm(false); setEditDoc(null);
  };

  const toggleStatus = (id) => {
    setDocs(p => p.map(d => d.id === id ? { ...d, status: d.status === "Available" ? "Unavailable" : "Available" } : d));
    setSel(prev => prev?.id === id ? { ...prev, status: prev.status === "Available" ? "Unavailable" : "Available" } : prev);
    toast("Availability status updated.", "success");
  };

  const removeDoc = (id) => {
    setDocs(p => p.filter(d => d.id !== id));
    toast("Doctor removed from registry.", "success");
    setConfirm(null); setSel(null);
  };

  // Summary stats
  const available = docs.filter(d => d.status === "Available").length;
  const avgRating = (docs.reduce((s, d) => s + d.rating, 0) / docs.length).toFixed(1);
  const totalPts = docs.reduce((s, d) => s + (d.pts || 0), 0);
  const totalAppts = appts.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ─ Header ─ */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: C.navy, margin: 0 }}>Medical Staff</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{available} of {docs.length} doctors available · {docs.reduce((s, d) => s + Object.values(d.sch || {}).filter(Boolean).length, 0)} working slots this week</p>
        </div>
        <Btn ch="+ Add Doctor" v="primary" onClick={() => { setEditDoc(null); setShowForm(true); }} />
      </div>

      {/* ─ Stats Row ─ */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "Total Doctors", value: docs.length, icon: "🩺", color: C.navy },
          { label: "Available Now", value: available, icon: "🟢", color: C.gr },
          { label: "Avg. Rating", value: avgRating, icon: "⭐", color: C.am },
          { label: "Total Patients", value: totalPts, icon: "👥", color: C.bl },
        ].map(s => (
          <div key={s.label} style={{ ...card, flex: 1, padding: "17px 18px", borderTop: `4px solid ${s.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 26, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase", letterSpacing: .6, marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─ Filters ─ */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Srch val={search} set={setSrch} ph="Search by name, specialty, dept…" w={280} />

        {/* Specialty filter */}
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
          {specs.map(s => (
            <button key={s} onClick={() => setSpec(s)} style={{
              padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
              border: `1.5px solid ${specFilter === s ? C.teal : C.bo}`,
              background: specFilter === s ? C.teal : C.wh,
              color: specFilter === s ? "#fff" : C.sl,
              fontWeight: 600, fontSize: 11.5, transition: "all .15s"
            }}>{s}</button>
          ))}
        </div>

        {/* Status + View toggles */}
        <div style={{ display: "flex", gap: 6, marginLeft: "auto" }}>
          {["All", "Available", "Unavailable"].map(s => (
            <button key={s} onClick={() => setStatus(s)} style={{
              padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
              border: `1.5px solid ${statusFilter === s ? (s === "Available" ? C.gr : s === "Unavailable" ? C.re : C.teal) : C.bo}`,
              background: statusFilter === s ? (s === "Available" ? C.gbg : s === "Unavailable" ? "#fde8e8" : C.tb) : C.wh,
              color: statusFilter === s ? (s === "Available" ? C.gr : s === "Unavailable" ? C.re : C.teal) : C.sl,
              fontWeight: 600, fontSize: 11.5, transition: "all .15s"
            }}>
              {s === "Available" ? "🟢 " : s === "Unavailable" ? "🔴 " : ""}{s}
            </button>
          ))}
          <div style={{ width: 1, background: C.bo, margin: "0 4px" }} />
          {[["grid", "⊞ Grid"], ["list", "☰ List"]].map(([v, ic]) => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
              border: `1.5px solid ${view === v ? C.teal : C.bo}`,
              background: view === v ? C.teal : C.wh,
              color: view === v ? "#fff" : C.sl,
              fontWeight: 600, fontSize: 11.5
            }}>{ic}</button>
          ))}
        </div>
      </div>

      {/* ─ Results count ─ */}
      {filtered.length !== docs.length && (
        <div style={{ fontSize: 12, color: C.mu }}>
          Showing <strong style={{ color: C.navy }}>{filtered.length}</strong> of {docs.length} doctors
        </div>
      )}

      {/* ─ Grid View ─ */}
      {view === "grid" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 16 }}>
          {filtered.map(doc => {
            const docApptCount = appts.filter(a => a.doctorId === doc.id).length;
            return (
              <div key={doc.id}
                onClick={() => setSel(doc)}
                style={{ ...card, cursor: "pointer", transition: "all .22s", position: "relative", overflow: "hidden" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; }}>

                {/* Status indicator strip */}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: doc.status === "Available" ? C.teal : "#e0e0e0" }} />

                {/* Status dot */}
                <div style={{ position: "absolute", top: 14, right: 14, display: "flex", alignItems: "center", gap: 5 }}>
                  <StatusDot status={doc.status} size={10} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: doc.status === "Available" ? C.gr : C.re }}>{doc.status}</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: 16 }}>
                  <Av src={doc.img} name={doc.name} size={72} />
                  <div style={{ fontWeight: 800, fontSize: 15, color: C.navy, marginBottom: 2, marginTop: 12 }}>{doc.name}</div>
                  <div style={{ fontSize: 12, color: C.teal, fontWeight: 700, marginBottom: 4 }}>{doc.spec}</div>
                  <div style={{ fontSize: 11, color: C.mu, marginBottom: 10 }}>{doc.dept}</div>

                  <Stars rating={doc.rating} size={12} />

                  <div style={{ display: "flex", gap: 0, width: "100%", margin: "12px 0", borderTop: `1px solid ${C.bo}`, borderBottom: `1px solid ${C.bo}`, padding: "10px 0" }}>
                    {[
                      { label: "Patients", value: doc.pts },
                      { label: "Exp.", value: `${doc.exp}y` },
                      { label: "Appts", value: docApptCount },
                    ].map((m, i) => (
                      <div key={m.label} style={{ flex: 1, textAlign: "center", borderRight: i < 2 ? `1px solid ${C.bo}` : "none" }}>
                        <div style={{ fontWeight: 800, fontSize: 15, color: C.navy }}>{m.value}</div>
                        <div style={{ fontSize: 10, color: C.mu }}>{m.label}</div>
                      </div>
                    ))}
                  </div>

                  {doc.languages && (
                    <div style={{ fontSize: 10.5, color: C.mu, marginBottom: 10 }}>
                      🌐 {Array.isArray(doc.languages) ? doc.languages.slice(0, 2).join(", ") : doc.languages}
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 6, width: "100%" }}>
                    <Btn ch="View Profile" v="primary" sz="sm" onClick={e => { e.stopPropagation(); setSel(doc); }} style={{ flex: 1 }} />
                    <Btn ch={doc.status === "Available" ? "Off" : "On"} v={doc.status === "Available" ? "danger" : "green"} sz="sm" onClick={e => { e.stopPropagation(); toggleStatus(doc.id); }} />
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 48, color: C.mu }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🩺</div>
              <div style={{ fontWeight: 700, color: C.sl }}>No doctors match your search</div>
            </div>
          )}
        </div>
      )}

      {/* ─ List View ─ */}
      {view === "list" && (
        <div style={card}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ background: C.tf }}>
                {["Doctor", "Specialty", "Department", "Shift", "Patients", "Appts", "Exp.", "Rating", "Status", "Actions"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: C.mu, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: .6, borderBottom: `1.5px solid ${C.bo}`, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map(doc => {
                  const docApptCount = appts.filter(a => a.doctorId === doc.id).length;
                  return (
                    <tr key={doc.id}
                      onClick={() => setSel(doc)}
                      style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .14s" }}
                      onMouseEnter={e => e.currentTarget.style.background = C.ow}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Av src={doc.img} name={doc.name} size={36} />
                          <div>
                            <div style={{ fontWeight: 700, color: C.navy }}>{doc.name}</div>
                            <div style={{ fontSize: 11, color: C.mu }}>{doc.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px", color: C.teal, fontWeight: 700, fontSize: 12 }}>{doc.spec}</td>
                      <td style={{ padding: "11px 14px", color: C.sl, fontSize: 12 }}>{doc.dept}</td>
                      <td style={{ padding: "11px 14px", color: C.sl, fontSize: 12, whiteSpace: "nowrap" }}>{doc.shift}</td>
                      <td style={{ padding: "11px 14px", color: C.navy, fontWeight: 700 }}>{doc.pts}</td>
                      <td style={{ padding: "11px 14px", color: C.sl }}>{docApptCount}</td>
                      <td style={{ padding: "11px 14px", color: C.sl }}>{doc.exp}y</td>
                      <td style={{ padding: "11px 14px" }}><Stars rating={doc.rating} size={11} /></td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <StatusDot status={doc.status} size={9} />
                          <span style={{ fontSize: 12, fontWeight: 700, color: doc.status === "Available" ? C.gr : C.re }}>{doc.status}</span>
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px" }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: "flex", gap: 5 }}>
                          <Btn ch="View" v="ghost" sz="sm" onClick={() => setSel(doc)} />
                          <Btn ch="Edit" v="outline" sz="sm" onClick={() => { setEditDoc(doc); setShowForm(true); }} />
                          <Btn ch={doc.status === "Available" ? "Off" : "On"} v={doc.status === "Available" ? "danger" : "green"} sz="sm" onClick={() => toggleStatus(doc.id)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: C.mu }}>No doctors found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─ Modals ─ */}
      {sel && !showForm && (
        <Modal title="Doctor Profile" sub={`${sel.spec} · ${sel.dept}`} onClose={() => setSel(null)} width={800}>
          <DocDetail
            doc={sel}
            onEdit={() => { setEditDoc(sel); setShowForm(true); }}
            onToggle={() => toggleStatus(sel.id)}
            onClose={() => setSel(null)}
          />
        </Modal>
      )}
      {showForm && (
        <Modal title={editDoc ? "Edit Doctor Profile" : "Add New Doctor"} onClose={() => { setShowForm(false); setEditDoc(null); }} width={700}>
          <DocForm initial={editDoc || {}} onSave={save} onClose={() => { setShowForm(false); setEditDoc(null); }} />
        </Modal>
      )}
      {confirm?.type === "remove" && (
        <Confirm
          title="Remove Doctor"
          msg={`Remove ${confirm.name} from the registry? This action cannot be undone.`}
          onOk={() => removeDoc(confirm.id)}
          onCancel={() => setConfirm(null)}
          v="danger"
        />
      )}
    </div>
  );
}
