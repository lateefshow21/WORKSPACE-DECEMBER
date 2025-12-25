import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, FIn, Srch, IF, Pager, TH, Confirm } from "../components/ui";

// ─── GRADE PILL ──────────────────────────────────────────────────────────────
const GradePill = ({ g }) => {
  const cfg = {
    "Charge Nurse": { c: C.bl, bg: C.bbg },
    "Senior RN": { c: C.gr, bg: C.gbg },
    "RN": { c: C.teal, bg: C.tb },
  };
  const s = cfg[g] || { c: C.sl, bg: C.tf };
  return <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: s.bg, color: s.c, whiteSpace: "nowrap" }}>{g}</span>;
};

// ─── TASK BADGE ───────────────────────────────────────────────────────────────
const TypeBadge = ({ t }) => {
  const cfg = {
    Medication: { c: C.bl, bg: C.bbg },
    "IV Therapy": { c: C.teal, bg: C.tb },
    Vitals: { c: C.gr, bg: C.gbg },
    Monitoring: { c: "#880e4f", bg: "#fce4ec" },
    "Wound Care": { c: C.or || "#e65100", bg: "#fff3e0" },
    Respiratory: { c: C.bl, bg: C.bbg },
    Lab: { c: C.am, bg: C.abg },
    Diagnostic: { c: C.pu, bg: C.pbg },
    Physiotherapy: { c: C.gr, bg: C.gbg },
    Discharge: { c: C.sl, bg: C.tf },
    "Pain Management": { c: "#b71c1c", bg: "#fde8e8" },
    Treatment: { c: C.teal, bg: C.tb },
    Neurological: { c: "#1e4068", bg: "#e3f0ff" },
    Triage: { c: "#b71c1c", bg: "#fde8e8" },
  };
  const s = cfg[t] || { c: C.sl, bg: C.tf };
  return <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 9px", borderRadius: 20, background: s.bg, color: s.c, whiteSpace: "nowrap" }}>{t}</span>;
};

// ─── TASK PROGRESS BAR ────────────────────────────────────────────────────────
const TaskProgress = ({ done, total }) => {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const col = pct >= 80 ? C.gr : pct >= 50 ? C.teal : C.am;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: C.mu }}>{done}/{total} tasks</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: col }}>{pct}%</span>
      </div>
      <div style={{ height: 6, background: C.bo, borderRadius: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: col, borderRadius: 6, transition: "width .5s" }} />
      </div>
    </div>
  );
};

// ─── STAR RATING ─────────────────────────────────────────────────────────────
const Stars = ({ val }) => (
  <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
    {[1, 2, 3, 4, 5].map(s => (
      <svg key={s} width={12} height={12} viewBox="0 0 24 24" fill={s <= Math.round(val) ? C.am : C.bo} stroke={s <= Math.round(val) ? C.am : C.gh} strokeWidth={1.5}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
    <span style={{ fontSize: 11, fontWeight: 700, color: C.am, marginLeft: 3 }}>{val}</span>
  </div>
);

// ─── NURSE DETAIL MODAL ───────────────────────────────────────────────────────
function NurseDetail({ nurse, onClose, tasks, patients, docs, onUpdate, onDelete, toast, navigate }) {
  const [tab, setTab] = useState("overview");
  const myTasks = tasks.filter(t => t.nurseId === nurse.id);
  const myPats = patients.filter(p => nurse.patientsAssigned.includes(p.id));
  const supervisor = docs.find(d => d.id === nurse.supervisorId);
  const pendingTasks = myTasks.filter(t => t.status === "Pending");
  const completedTasks = myTasks.filter(t => t.status === "Completed");

  const radarData = [
    { skill: "Patient Care", val: nurse.rating * 18 },
    { skill: "Communication", val: nurse.rating * 17 + 2 },
    { skill: "Clinical Skills", val: nurse.rating * 17 },
    { skill: "Teamwork", val: nurse.rating * 18 - 1 },
    { skill: "Documentation", val: nurse.rating * 17 + 3 },
  ];

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const statusColor = { "On Duty": C.gl, "Off Duty": C.mu, "On Leave": C.am };

  return (
    <Modal title={`${nurse.name}`} sub={`${nurse.grade} · ${nurse.dept}`} onClose={onClose} width={720}>
      {/* Header banner */}
      <div style={{ background: `linear-gradient(135deg,${C.navy},${C.nl})`, borderRadius: 14, padding: "20px 22px", marginBottom: 20, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <Av src={nurse.img} name={nurse.name} size={70} />
          <span style={{ position: "absolute", bottom: 2, right: 2, width: 16, height: 16, borderRadius: "50%", background: statusColor[nurse.status] || C.mu, border: "3px solid white", boxShadow: `0 0 6px ${statusColor[nurse.status] || C.mu}` }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 20, color: "#fff" }}>{nurse.name}</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.7)", margin: "4px 0" }}>{nurse.dept} · {nurse.ward}</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            <GradePill g={nurse.grade} />
            <Badge s={nurse.status} />
            <span style={{ fontSize: 11, color: "rgba(255,255,255,.6)", display: "flex", alignItems: "center", gap: 4 }}>🕐 {nurse.shift}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexDirection: "column", alignItems: "flex-end" }}>
          <Stars val={nurse.rating} />
          <TaskProgress done={nurse.tasksCompleted} total={nurse.tasksToday} />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, background: C.tf, borderRadius: 12, padding: 4, marginBottom: 20, border: `1px solid ${C.bo}` }}>
        {["overview", "patients", "tasks", "schedule"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "8px 0", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "inherit", background: tab === t ? C.wh : "transparent", color: tab === t ? C.teal : C.mu, boxShadow: tab === t ? C.sh : "none", transition: "all .2s", textTransform: "capitalize" }}>{t}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div style={{ background: C.tf, borderRadius: 13, padding: 16, border: `1px solid ${C.bo}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Personal Info</div>
              <IF label="Email" value={nurse.email} />
              <IF label="Phone" value={nurse.phone} />
              <IF label="Experience" value={`${nurse.exp} years`} />
              <IF label="Joined" value={new Date(nurse.joinedDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} />
              <IF label="Languages" value={nurse.languages.join(", ")} />
            </div>
            <div style={{ background: C.tf, borderRadius: 13, padding: 16, border: `1px solid ${C.bo}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 12 }}>Performance</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { l: "Rating", v: `${nurse.rating}/5.0`, c: C.am },
                  { l: "Tasks Today", v: `${nurse.tasksCompleted}/${nurse.tasksToday}`, c: C.teal },
                  { l: "Patients", v: nurse.patientsAssigned.length, c: C.bl },
                  { l: "Pending", v: pendingTasks.length, c: pendingTasks.length > 0 ? C.am : C.gr },
                ].map(m => (
                  <div key={m.l} style={{ background: C.wh, borderRadius: 10, padding: 12, border: `1px solid ${C.bo}`, textAlign: "center" }}>
                    <div style={{ fontWeight: 900, fontSize: 20, color: m.c }}>{m.v}</div>
                    <div style={{ fontSize: 10, color: C.mu, marginTop: 2, fontWeight: 600 }}>{m.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ background: C.tf, borderRadius: 13, padding: 16, border: `1px solid ${C.bo}`, marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Bio</div>
            <p style={{ fontSize: 13, color: C.sl, lineHeight: 1.7 }}>{nurse.bio}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: C.tf, borderRadius: 13, padding: 16, border: `1px solid ${C.bo}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Qualifications</div>
              {nurse.qualifications.map((q, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.teal, flexShrink: 0 }} />
                  <span style={{ fontSize: 12.5, color: C.sl }}>{q}</span>
                </div>
              ))}
            </div>
            <div style={{ background: C.tf, borderRadius: 13, padding: 16, border: `1px solid ${C.bo}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Specialties</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {nurse.specialties.map(s => (
                  <span key={s} style={{ fontSize: 11.5, fontWeight: 600, padding: "4px 12px", borderRadius: 20, background: C.tb, color: C.teal, border: `1px solid ${C.tl}` }}>{s}</span>
                ))}
              </div>
              {supervisor && (
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.bo}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 8 }}>Supervising Doctor</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => { onClose(); navigate("/doctors"); }}>
                    <Av src={supervisor.img} name={supervisor.name} size={34} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 12.5, color: C.navy }}>{supervisor.name}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{supervisor.spec}</div>
                    </div>
                    <Badge s={supervisor.status} />
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* Skill radar */}
          <div style={{ marginTop: 16, background: C.tf, borderRadius: 13, padding: 16, border: `1px solid ${C.bo}` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Skill Assessment</div>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData}>
                <PolarGrid stroke={C.bo} />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: C.mu }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar dataKey="val" stroke={C.teal} fill={C.teal} fillOpacity={0.18} strokeWidth={2} />
                <Tooltip formatter={v => `${v}%`} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === "patients" && (
        <div>
          <div style={{ fontSize: 13, color: C.mu, marginBottom: 14, fontWeight: 600 }}>
            {myPats.length} patient{myPats.length !== 1 ? "s" : ""} currently assigned
          </div>
          {myPats.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: C.mu }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🛏️</div>
              <div style={{ fontWeight: 700 }}>No patients currently assigned</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {myPats.map(p => {
                const statColors = { Critical: C.re, Admitted: C.bl, Recovering: C.gr, Surgery: C.pu, Outpatient: C.teal, Discharged: C.sl };
                const col = statColors[p.status] || C.sl;
                return (
                  <div key={p.id} onClick={() => { onClose(); navigate("/patients"); }} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .18s", borderLeft: `4px solid ${col}` }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#f0fbfa"; e.currentTarget.style.transform = "translateX(3px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = C.tf; e.currentTarget.style.transform = ""; }}>
                    <Av src={p.img} name={p.name} size={44} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: C.navy }}>{p.name}</div>
                      <div style={{ fontSize: 11.5, color: C.mu, marginTop: 2 }}>{p.room} · {p.diagnosis} · {p.dept}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <Badge s={p.status} />
                      <div style={{ fontSize: 10, color: C.mu, marginTop: 4 }}>Blood: {p.blood}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "tasks" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 13, color: C.mu, fontWeight: 600 }}>{myTasks.length} tasks today · {completedTasks.length} completed · {pendingTasks.length} pending</div>
            <div style={{ display: "flex", gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.gbg, color: C.gr }}>{completedTasks.length} done</span>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.abg, color: C.am }}>{pendingTasks.length} pending</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {myTasks.map(t => (
              <div key={t.id} style={{ padding: "13px 16px", borderRadius: 12, background: t.status === "Completed" ? "#f8fffe" : t.priority === "Urgent" ? "#fff8f8" : C.tf, border: `1px solid ${t.status === "Completed" ? C.tl : t.priority === "Urgent" ? "#fca5a5" : C.bo}`, display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: t.status === "Completed" ? C.gbg : C.bo, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                  {t.status === "Completed" ? <span style={{ fontSize: 12, color: C.gr }}>✓</span> : <span style={{ fontSize: 12, color: C.mu }}>○</span>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: t.status === "Completed" ? C.sl : C.navy, textDecoration: t.status === "Completed" ? "line-through" : "none" }}>{t.task}</span>
                    <TypeBadge t={t.type} />
                    {t.priority === "Urgent" && <span style={{ fontSize: 10, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 7px", borderRadius: 20 }}>URGENT</span>}
                  </div>
                  <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.mu }}>
                    <span>👤 {t.patientName}</span>
                    <span>🕐 {t.dueTime}</span>
                    {t.notes && <span style={{ color: t.status === "Completed" ? C.gr : C.sl }}>📝 {t.notes}</span>}
                  </div>
                </div>
              </div>
            ))}
            {myTasks.length === 0 && <div style={{ textAlign: "center", padding: "30px 0", color: C.mu }}><div style={{ fontSize: 32, marginBottom: 8 }}>✅</div><div>No tasks assigned today</div></div>}
          </div>
        </div>
      )}

      {tab === "schedule" && (
        <div>
          <div style={{ fontSize: 13, color: C.mu, marginBottom: 14, fontWeight: 600 }}>Weekly shift schedule</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 8 }}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => {
              const on = nurse.sch[d];
              return (
                <div key={d} style={{ textAlign: "center", padding: "14px 8px", borderRadius: 12, background: on ? C.tb : C.tf, border: `1px solid ${on ? C.tl : C.bo}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: on ? C.teal : C.mu, marginBottom: 6 }}>{d}</div>
                  <div style={{ fontSize: 18 }}>{on ? "🟢" : "⚫"}</div>
                  <div style={{ fontSize: 10, color: on ? C.teal : C.gh, marginTop: 4, fontWeight: 600 }}>{on ? "ON" : "OFF"}</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 16, padding: 14, background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 6 }}>Shift Hours</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: C.teal }}>{nurse.shift}</div>
            <div style={{ fontSize: 12, color: C.mu, marginTop: 4 }}>
              {Object.values(nurse.sch).filter(Boolean).length} days/week · {nurse.ward}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20, paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Close" v="outline" onClick={onClose} />
        <Btn ch="✉️ Message" v="ghost" onClick={() => { onClose(); navigate("/messages"); }} />
        <Btn ch="Edit Nurse" v="primary" onClick={() => { onUpdate(nurse); onClose(); }} />
      </div>
    </Modal>
  );
}

// ─── NURSE FORM ───────────────────────────────────────────────────────────────
function NurseForm({ init, docs, depts, onSave, onClose }) {
  const blank = { name: "", grade: "RN", dept: "", deptId: "", supervisorId: "", shift: "07:00–15:00", status: "On Duty", ward: "", exp: "", phone: "", email: "", bio: "", specialties: "", qualifications: "" };
  const [f, setF] = useState(init ? { ...init, specialties: init.specialties.join(", "), qualifications: init.qualifications.join(", ") } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const selDoc = docs.find(d => d.id === f.supervisorId);
  const selDept = depts.find(d => d.id === f.deptId);

  return (
    <Modal title={init ? "Edit Nurse" : "Add New Nurse"} sub="Complete all required fields" onClose={onClose} width={640}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name" value={f.name} onChange={v => set("name", v)} req placeholder="e.g. Sarah Mitchell" />
        <FIn label="Grade" value={f.grade} onChange={v => set("grade", v)} opts={["RN", "Senior RN", "Charge Nurse"]} req />
        <FIn label="Department" value={f.deptId} onChange={v => {
          const d = depts.find(d => d.id === v);
          set("deptId", v); if (d) set("dept", d.name);
        }} opts={[{ v: "", l: "Select department…" }, ...depts.map(d => ({ v: d.id, l: d.name }))]} req />
        <FIn label="Ward / Area" value={f.ward} onChange={v => set("ward", v)} placeholder="e.g. Ward A, ICU, OPD" req />
        <FIn label="Shift" value={f.shift} onChange={v => set("shift", v)} opts={["07:00–15:00", "08:00–16:00", "09:00–17:00", "10:00–18:00", "14:00–22:00", "15:00–23:00", "06:00–14:00", "Night 22:00–06:00"]} req />
        <FIn label="Status" value={f.status} onChange={v => set("status", v)} opts={["On Duty", "Off Duty", "On Leave"]} req />
        <FIn label="Years of Experience" value={f.exp} onChange={v => set("exp", v)} type="number" placeholder="e.g. 5" req />
        <FIn label="Supervising Doctor" value={f.supervisorId} onChange={v => set("supervisorId", v)} opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Phone" value={f.phone} onChange={v => set("phone", v)} placeholder="+1 555-3001" col="span 1" />
        <FIn label="Email" value={f.email} onChange={v => set("email", v)} placeholder="nurse@wellnest.com" col="span 1" />
        <FIn label="Specialties (comma-separated)" value={f.specialties} onChange={v => set("specialties", v)} placeholder="IV Therapy, Wound Care, Patient Education" col="1/-1" />
        <FIn label="Qualifications (comma-separated)" value={f.qualifications} onChange={v => set("qualifications", v)} placeholder="BSN – Boston University, CCRN Certification" col="1/-1" />
        <FIn label="Bio / Notes" value={f.bio} onChange={v => set("bio", v)} ta placeholder="Brief professional bio…" col="1/-1" />
      </div>
      {selDoc && (
        <div style={{ padding: "12px 16px", background: C.tb, borderRadius: 12, border: `1px solid ${C.tl}`, marginBottom: 14, display: "flex", alignItems: "center", gap: 12 }}>
          <Av src={selDoc.img} name={selDoc.name} size={36} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{selDoc.name}</div>
            <div style={{ fontSize: 11, color: C.mu }}>{selDoc.spec} · <Badge s={selDoc.status} /></div>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save Changes" : "Add Nurse"} v="primary" onClick={() => {
          if (!f.name || !f.deptId) return;
          onSave({
            ...f,
            exp: Number(f.exp) || 0,
            specialties: f.specialties.split(",").map(s => s.trim()).filter(Boolean),
            qualifications: f.qualifications.split(",").map(s => s.trim()).filter(Boolean),
            patientsAssigned: init?.patientsAssigned || [],
            sch: init?.sch || { Mon: true, Tue: true, Wed: true, Thu: false, Fri: true, Sat: false, Sun: false },
            rating: init?.rating || 4.5,
            tasksToday: init?.tasksToday || 0,
            tasksCompleted: init?.tasksCompleted || 0,
            img: init?.img || "",
            languages: init?.languages || ["English"],
            joinedDate: init?.joinedDate || new Date().toISOString().slice(0, 10),
          });
        }} />
      </div>
    </Modal>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Nurses() {
  const navigate = useNavigate();
  const { nurses, setNurses, nurseTasks, setNurseTasks, pats, docs, depts, toast } = useC();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [sort, setSort] = useState("Name");
  const [view, setView] = useState("grid"); // grid or table
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [page, setPage] = useState(1);
  const PER = view === "grid" ? 9 : 8;

  const deptOptions = ["All", ...Array.from(new Set(nurses.map(n => n.dept)))];
  const gradeOptions = ["All", "Charge Nurse", "Senior RN", "RN"];

  const filtered = useMemo(() => {
    let r = nurses;
    if (search) r = r.filter(n =>
      n.name.toLowerCase().includes(search.toLowerCase()) ||
      n.dept.toLowerCase().includes(search.toLowerCase()) ||
      n.specialties.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
      n.grade.toLowerCase().includes(search.toLowerCase())
    );
    if (filter !== "All") r = r.filter(n => n.status === filter);
    if (deptFilter !== "All") r = r.filter(n => n.dept === deptFilter);
    if (gradeFilter !== "All") r = r.filter(n => n.grade === gradeFilter);
    if (sort === "Name") r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "Rating") r = [...r].sort((a, b) => b.rating - a.rating);
    else if (sort === "Tasks") r = [...r].sort((a, b) => b.tasksCompleted - a.tasksCompleted);
    else if (sort === "Experience") r = [...r].sort((a, b) => b.exp - a.exp);
    else if (sort === "Patients") r = [...r].sort((a, b) => b.patientsAssigned.length - a.patientsAssigned.length);
    return r;
  }, [nurses, search, filter, deptFilter, gradeFilter, sort]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  // Stats
  const onDuty = nurses.filter(n => n.status === "On Duty").length;
  const offDuty = nurses.filter(n => n.status === "Off Duty").length;
  const totalTasks = nurseTasks.length;
  const completedTasks = nurseTasks.filter(t => t.status === "Completed").length;
  const pendingTasks = nurseTasks.filter(t => t.status === "Pending").length;
  const urgentTasks = nurseTasks.filter(t => t.priority === "Urgent" && t.status === "Pending").length;

  // Dept distribution for chart
  const deptChart = deptOptions.filter(d => d !== "All").map(d => ({
    dept: d.replace("General ", "Gen. "),
    nurses: nurses.filter(n => n.dept === d).length,
    onDuty: nurses.filter(n => n.dept === d && n.status === "On Duty").length,
  }));

  const handleSave = (data) => {
    if (editing) {
      setNurses(p => p.map(n => n.id === editing.id ? { ...n, ...data } : n));
      toast(`${data.name} updated successfully`);
    } else {
      const newN = { ...data, id: "n" + Date.now() };
      setNurses(p => [...p, newN]);
      toast(`${data.name} added to nursing staff`);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = (id) => {
    const n = nurses.find(x => x.id === id);
    setNurses(p => p.filter(x => x.id !== id));
    toast(`${n?.name} removed from staff`, "warn");
    setDelTarget(null);
  };

  const completeTask = (taskId) => {
    setNurseTasks(p => p.map(t => t.id === taskId ? { ...t, status: "Completed" } : t));
    setNurses(p => p.map(n => {
      const task = nurseTasks.find(t => t.id === taskId);
      if (task && n.id === task.nurseId) return { ...n, tasksCompleted: n.tasksCompleted + 1 };
      return n;
    }));
    toast("Task marked as completed ✅");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

      {/* Urgent tasks banner */}
      {urgentTasks > 0 && (
        <div style={{ background: "#fff5f5", border: `1.5px solid #fca5a5`, borderRadius: 14, padding: "12px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20 }}>🚨</span>
          <span style={{ fontWeight: 700, fontSize: 13, color: C.re, flex: 1 }}>{urgentTasks} urgent nursing task{urgentTasks > 1 ? "s" : ""} pending — immediate action required</span>
          <Btn ch="View Tasks →" v="danger" sz="sm" onClick={() => setView("table")} />
        </div>
      )}

      {/* KPI row */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "Total Nurses", value: nurses.length, icon: "👩‍⚕️", color: C.teal, sub: `${nurses.filter(n => n.sch?.["Thu"]).length} scheduled today` },
          { label: "On Duty Now", value: onDuty, icon: "🟢", color: C.gr, sub: `${offDuty} off duty` },
          { label: "Tasks Today", value: totalTasks, icon: "📋", color: C.bl, sub: `${completedTasks} completed` },
          { label: "Pending Tasks", value: pendingTasks, icon: "⏳", color: pendingTasks > 5 ? C.am : C.gr, sub: `${urgentTasks} urgent` },
          { label: "Patients Covered", value: nurses.reduce((s, n) => s + n.patientsAssigned.length, 0), icon: "🛏️", color: C.navy, sub: `Across ${deptOptions.length - 1} depts` },
          { label: "Avg. Rating", value: (nurses.reduce((s, n) => s + n.rating, 0) / nurses.length).toFixed(1), icon: "⭐", color: C.am, sub: "Staff satisfaction" },
        ].map(s => (
          <div key={s.label} style={{ ...card, flex: 1, padding: "16px 18px", minWidth: 0, borderTop: `3px solid ${s.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 22 }}>{s.icon}</span>
              <div style={{ fontWeight: 900, fontSize: 26, color: s.color, lineHeight: 1 }}>{s.value}</div>
            </div>
            <div style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>{s.label}</div>
            <div style={{ fontSize: 10.5, color: C.mu, marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        {/* Dept distribution chart */}
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 4 }}>Nurses by Department</div>
          <div style={{ fontSize: 11, color: C.mu, marginBottom: 14 }}>Total vs On Duty today</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={deptChart} barSize={14} barGap={3} margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
              <XAxis dataKey="dept" tick={{ fontSize: 9.5, fill: C.mu }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: C.mu }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${C.bo}`, fontSize: 12 }} />
              <Bar dataKey="nurses" fill={C.teal} radius={[4, 4, 0, 0]} name="Total" />
              <Bar dataKey="onDuty" fill={C.gr} radius={[4, 4, 0, 0]} name="On Duty" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Task completion overview */}
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 4 }}>Task Completion Today</div>
          <div style={{ fontSize: 11, color: C.mu, marginBottom: 14 }}>All nursing tasks across shifts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {nurses.filter(n => n.tasksToday > 0).slice(0, 5).map(n => {
              const myTasks = nurseTasks.filter(t => t.nurseId === n.id);
              const done = myTasks.filter(t => t.status === "Completed").length;
              return (
                <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Av src={n.img} name={n.name} size={28} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: C.navy, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.name.split(" ")[0]} {n.name.split(" ")[1]}</div>
                    <TaskProgress done={done} total={n.tasksToday} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ ...card, padding: "16px 20px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <Srch val={search} set={setSearch} ph="Search nurses, specialties…" w={260} />

          {/* Status filter */}
          <div style={{ display: "flex", gap: 6 }}>
            {["All", "On Duty", "Off Duty", "On Leave"].map(s => {
              const count = s === "All" ? nurses.length : nurses.filter(n => n.status === s).length;
              return (
                <button key={s} onClick={() => { setFilter(s); setPage(1); }} style={{ padding: "7px 14px", borderRadius: 10, border: `1.5px solid ${filter === s ? C.teal : C.bo}`, cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "inherit", background: filter === s ? C.teal : C.tf, color: filter === s ? "#fff" : C.sl, transition: "all .18s" }}>
                  {s} <span style={{ opacity: .75, fontWeight: 600, marginLeft: 2 }}>({count})</span>
                </button>
              );
            })}
          </div>

          <select value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }} style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${C.bo}`, fontSize: 12, background: C.tf, color: C.sl, fontFamily: "inherit", outline: "none", cursor: "pointer" }}>
            {deptOptions.map(d => <option key={d}>{d}</option>)}
          </select>

          <select value={gradeFilter} onChange={e => { setGradeFilter(e.target.value); setPage(1); }} style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${C.bo}`, fontSize: 12, background: C.tf, color: C.sl, fontFamily: "inherit", outline: "none", cursor: "pointer" }}>
            <option value="All">All Grades</option>
            <option>Charge Nurse</option>
            <option>Senior RN</option>
            <option>RN</option>
          </select>

          <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${C.bo}`, fontSize: 12, background: C.tf, color: C.sl, fontFamily: "inherit", outline: "none", cursor: "pointer" }}>
            {["Name", "Rating", "Tasks", "Experience", "Patients"].map(s => <option key={s}>Sort: {s}</option>)}
          </select>

          {/* View toggle */}
          <div style={{ display: "flex", background: C.tf, borderRadius: 10, padding: 3, border: `1.5px solid ${C.bo}`, gap: 2, marginLeft: "auto" }}>
            {[["grid", "⊞"], ["table", "☰"]].map(([v, ic]) => (
              <button key={v} onClick={() => setView(v)} style={{ padding: "5px 12px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 14, background: view === v ? C.wh : "transparent", color: view === v ? C.teal : C.mu, boxShadow: view === v ? C.sh : "none", fontFamily: "inherit" }}>{ic}</button>
            ))}
          </div>

          <Btn ch="+ Add Nurse" v="primary" onClick={() => { setEditing(null); setShowForm(true); }} />
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: C.mu }}>{filtered.length} nurse{filtered.length !== 1 ? "s" : ""} found</div>
      </div>

      {/* Grid view */}
      {view === "grid" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
          {paginated.map(nurse => {
            const myTasks = nurseTasks.filter(t => t.nurseId === nurse.id);
            const done = myTasks.filter(t => t.status === "Completed").length;
            const pending = myTasks.filter(t => t.status === "Pending" && t.priority === "Urgent").length;
            const statusDot = { "On Duty": C.gl, "Off Duty": C.mu, "On Leave": C.am };
            return (
              <div key={nurse.id} onClick={() => setSelected(nurse)} style={{ ...card, cursor: "pointer", transition: "all .22s", position: "relative", overflow: "hidden" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = C.shm; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; }}>
                {/* Urgent task indicator */}
                {pending > 0 && <div style={{ position: "absolute", top: 12, right: 12, width: 20, height: 20, borderRadius: "50%", background: C.rl, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1 }}>{pending}</div>}

                {/* Card header bg */}
                <div style={{ background: `linear-gradient(135deg,${C.navy}08,${C.teal}12)`, margin: "-22px -22px 16px", padding: "20px 22px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <Av src={nurse.img} name={nurse.name} size={52} />
                      <span style={{ position: "absolute", bottom: 1, right: 1, width: 13, height: 13, borderRadius: "50%", background: statusDot[nurse.status] || C.mu, border: "2.5px solid white" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nurse.name}</div>
                      <div style={{ fontSize: 11, color: C.mu, margin: "2px 0" }}>{nurse.dept}</div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <GradePill g={nurse.grade} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                  {[
                    { l: "Ward", v: nurse.ward },
                    { l: "Shift", v: nurse.shift },
                    { l: "Experience", v: `${nurse.exp}y` },
                    { l: "Patients", v: nurse.patientsAssigned.length },
                  ].map(m => (
                    <div key={m.l} style={{ background: C.tf, borderRadius: 9, padding: "8px 10px", border: `1px solid ${C.bo}` }}>
                      <div style={{ fontSize: 9.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .5 }}>{m.l}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, marginTop: 2 }}>{m.v}</div>
                    </div>
                  ))}
                </div>

                {/* Specialties */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
                  {nurse.specialties.slice(0, 2).map(s => (
                    <span key={s} style={{ fontSize: 10, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: C.tb, color: C.teal }}>{s}</span>
                  ))}
                  {nurse.specialties.length > 2 && <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: C.tf, color: C.mu }}>+{nurse.specialties.length - 2}</span>}
                </div>

                {/* Progress + rating */}
                <div style={{ marginBottom: 12 }}>
                  <TaskProgress done={done} total={nurse.tasksToday} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Stars val={nurse.rating} />
                  <Badge s={nurse.status} />
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 7, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.bo}` }} onClick={e => e.stopPropagation()}>
                  <Btn ch="View" v="ghost" sz="sm" onClick={() => setSelected(nurse)} />
                  <Btn ch="Edit" v="outline" sz="sm" onClick={() => { setEditing(nurse); setShowForm(true); }} />
                  <Btn ch="🗑" v="danger" sz="sm" onClick={() => setDelTarget(nurse.id)} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table view */}
      {view === "table" && (
        <div style={card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <TH cols={["Nurse", "Grade", "Dept / Ward", "Shift", "Status", "Patients", "Tasks Today", "Rating", "Actions"]} />
            <tbody>
              {paginated.map(nurse => {
                const myTasks = nurseTasks.filter(t => t.nurseId === nurse.id);
                const done = myTasks.filter(t => t.status === "Completed").length;
                const statusDot = { "On Duty": C.gl, "Off Duty": C.mu, "On Leave": C.am };
                return (
                  <tr key={nurse.id} onClick={() => setSelected(nurse)} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.tf}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ position: "relative" }}>
                          <Av src={nurse.img} name={nurse.name} size={36} />
                          <span style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: statusDot[nurse.status] || C.mu, border: "2px solid white" }} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{nurse.name}</div>
                          <div style={{ fontSize: 10.5, color: C.mu }}>{nurse.exp}y exp · {nurse.languages[0]}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px" }}><GradePill g={nurse.grade} /></td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5, color: C.navy }}>{nurse.dept}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{nurse.ward}</div>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl, fontWeight: 600 }}>{nurse.shift}</td>
                    <td style={{ padding: "12px 14px" }}><Badge s={nurse.status} /></td>
                    <td style={{ padding: "12px 14px", textAlign: "center" }}>
                      <span style={{ fontWeight: 800, fontSize: 16, color: nurse.patientsAssigned.length > 0 ? C.teal : C.gh }}>{nurse.patientsAssigned.length}</span>
                    </td>
                    <td style={{ padding: "12px 14px", minWidth: 140 }}>
                      <TaskProgress done={done} total={nurse.tasksToday} />
                    </td>
                    <td style={{ padding: "12px 14px" }}><Stars val={nurse.rating} /></td>
                    <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={() => setSelected(nurse)} />
                        <Btn ch="Edit" v="outline" sz="sm" onClick={() => { setEditing(nurse); setShowForm(true); }} />
                        <Btn ch="🗑" v="danger" sz="sm" onClick={() => setDelTarget(nurse.id)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pager page={page} total={filtered.length} per={PER} set={setPage} />
        </div>
      )}

      {view === "grid" && filtered.length > PER && (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Pager page={page} total={filtered.length} per={PER} set={setPage} />
        </div>
      )}

      {/* Today's Task Board */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.navy }}>Today's Nursing Task Board</div>
            <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>{completedTasks} completed · {pendingTasks} pending · {urgentTasks} urgent</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 20, background: C.gbg, color: C.gr }}>✅ {completedTasks}</span>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 20, background: C.abg, color: C.am }}>⏳ {pendingTasks}</span>
            {urgentTasks > 0 && <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 20, background: C.rbg, color: C.re }}>🚨 {urgentTasks}</span>}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {nurseTasks.slice(0, 8).map(t => {
            const nurse = nurses.find(n => n.id === t.nurseId);
            return (
              <div key={t.id} style={{ padding: "13px 15px", borderRadius: 12, background: t.status === "Completed" ? "#f8fffe" : t.priority === "Urgent" ? "#fff8f8" : C.tf, border: `1px solid ${t.status === "Completed" ? C.tl : t.priority === "Urgent" ? "#fca5a5" : C.bo}`, display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: t.status === "Completed" ? C.gbg : t.priority === "Urgent" ? C.rbg : C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, flexShrink: 0, marginTop: 1 }}>
                  {t.status === "Completed" ? <span style={{ color: C.gr }}>✓</span> : t.priority === "Urgent" ? <span style={{ color: C.re }}>!</span> : <span style={{ color: C.teal }}>○</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, color: t.status === "Completed" ? C.sl : C.navy, textDecoration: t.status === "Completed" ? "line-through" : "none", marginBottom: 3 }}>{t.task}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <TypeBadge t={t.type} />
                    <span style={{ fontSize: 10, color: C.mu }}>🕐 {t.dueTime}</span>
                    <span style={{ fontSize: 10, color: C.mu }}>👤 {t.patientName.split(" ").slice(0, 2).join(" ")}</span>
                    {nurse && <span style={{ fontSize: 10, color: C.teal, fontWeight: 600 }}>🩺 {nurse.name.split(" ")[0]}</span>}
                  </div>
                </div>
                {t.status === "Pending" && (
                  <button onClick={() => completeTask(t.id)} style={{ flexShrink: 0, fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 8, background: C.gbg, color: C.gr, border: `1px solid #a7dfc0`, cursor: "pointer", fontFamily: "inherit" }}>Done</button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      {selected && (
        <NurseDetail
          nurse={selected}
          onClose={() => setSelected(null)}
          tasks={nurseTasks}
          patients={pats}
          docs={docs}
          onUpdate={(n) => { setEditing(n); setShowForm(true); }}
          onDelete={handleDelete}
          toast={toast}
          navigate={navigate}
        />
      )}
      {showForm && (
        <NurseForm
          init={editing}
          docs={docs}
          depts={depts || []}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}
      {delTarget && (
        <Confirm
          title="Remove Nurse"
          msg={`Are you sure you want to remove ${nurses.find(n => n.id === delTarget)?.name} from the nursing staff? This action cannot be undone.`}
          onOk={() => handleDelete(delTarget)}
          onCancel={() => setDelTarget(null)}
        />
      )}
    </div>
  );
}
