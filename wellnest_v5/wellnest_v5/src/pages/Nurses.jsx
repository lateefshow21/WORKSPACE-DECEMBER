import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH, PBar } from "../components/ui";

const GRADE_COLORS = { "Charge Nurse": C.re, "Senior RN": C.pu, RN: C.teal, "Junior RN": C.bl };
const PRIORITY_COLORS = { Urgent: C.re, High: C.am, Normal: C.teal };
const TASK_TYPE_ICONS = { Medication: "💊", "IV Therapy": "💉", Vitals: "❤️", Monitoring: "📊", Lab: "🧪", Diagnostic: "🔬", "Wound Care": "🩹", "Pain Management": "😔", Respiratory: "💨", "Pre-Op": "🔪", "Post-Op": "🏥", Neurological: "🧠", Psychiatric: "🧘", Prophylaxis: "🛡️", Discharge: "🚪" };

function NurseDetail({ nurse, onClose, onEdit, onDelete, pats, docs, nurseTasks, toast, navigate }) {
  const [tab, setTab] = useState("overview");
  const myPats = pats.filter(p => p.nurseId === nurse.id);
  const myTasks = nurseTasks.filter(t => t.nurseId === nurse.id);
  const completedTasks = myTasks.filter(t => t.status === "Completed");
  const pendingTasks = myTasks.filter(t => t.status === "Pending");
  const urgentTasks = myTasks.filter(t => t.priority === "Urgent" && t.status === "Pending");
  const supervisor = docs?.find(d => d.id === nurse.supervisorId);
  const gradeColor = GRADE_COLORS[nurse.grade] || C.teal;

  const certExpired = nurse.certExpiry && new Date(nurse.certExpiry) < new Date("2028-07-22");

  const radarData = [
    { s: "Patient Care", v: Math.round(nurse.rating * 20) },
    { s: "Documentation", v: 82 },
    { s: "Communication", v: 88 },
    { s: "Clinical Skills", v: Math.round((nurse.tasksCompleted / Math.max(nurse.tasksToday, 1)) * 100) },
    { s: "Leadership", v: nurse.grade === "Charge Nurse" ? 92 : 70 },
  ];

  const TABS = [
    { id: "overview", label: "Overview", icon: "👤" },
    { id: "patients", label: "Patients", icon: "👥", count: myPats.length },
    { id: "tasks", label: "Task Board", icon: "📋", count: myTasks.length },
    { id: "performance", label: "Performance", icon: "📊" },
  ];

  return (
    <Modal title={nurse.name} sub={`${nurse.grade} · ${nurse.dept} · ${nurse.ward}`} onClose={onClose} width={860}>
      {/* Banner */}
      <div style={{ background: `linear-gradient(135deg,${gradeColor}10,${C.tb})`, borderRadius: 18, padding: "18px 22px", marginBottom: 20, border: `1px solid ${gradeColor}25`, display: "flex", gap: 18, alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <Av src={nurse.img} name={nurse.name} size={72} />
          <span style={{ position: "absolute", bottom: 2, right: 2, width: 14, height: 14, borderRadius: "50%", background: nurse.status === "On Duty" ? C.gl : nurse.status === "On Leave" ? C.am : C.rl, border: "2px solid white" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontWeight: 900, fontSize: 18, color: C.navy }}>{nurse.name}</span>
            <Badge s={nurse.status} sz="md" />
            <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 10, background: `${gradeColor}18`, color: gradeColor }}>{nurse.grade}</span>
            {urgentTasks.length > 0 && <span style={{ fontSize: 11, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 8px", borderRadius: 10 }}>⚡ {urgentTasks.length} urgent task{urgentTasks.length > 1 ? "s" : ""}</span>}
            {certExpired && <span style={{ fontSize: 11, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 8px", borderRadius: 10 }}>⚠️ Cert Expired</span>}
          </div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[
              { l: "Department", v: nurse.dept },
              { l: "Ward", v: nurse.ward },
              { l: "Shift", v: nurse.shift },
              { l: "Experience", v: `${nurse.exp} yrs` },
              { l: "Tasks Today", v: `${nurse.tasksCompleted}/${nurse.tasksToday}` },
              { l: "Patients This Month", v: nurse.patientsThisMonth },
            ].map(f => (
              <div key={f.l}>
                <div style={{ fontSize: 10, color: C.mu, fontWeight: 700, textTransform: "uppercase" }}>{f.l}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: C.navy }}>{f.v}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
          <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={() => { onClose(); onEdit(nurse); }} />
          <Btn ch="🗑️ Remove" v="danger" sz="sm" onClick={() => onDelete(nurse.id)} />
        </div>
      </div>

      {/* Quick stats */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {[
          { l: "Rating", v: `⭐ ${nurse.rating}`, c: C.am },
          { l: "Completed", v: completedTasks.length, c: C.gr },
          { l: "Pending", v: pendingTasks.length, c: C.bl },
          { l: "Urgent", v: urgentTasks.length, c: urgentTasks.length > 0 ? C.re : C.gr },
          { l: "Assigned Pts", v: myPats.length, c: C.teal },
          { l: "Incidents", v: nurse.incidentsReported || 0, c: nurse.incidentsReported > 0 ? C.am : C.gr },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}`, textAlign: "center" }}>
            <div style={{ fontWeight: 900, fontSize: 20, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, textTransform: "uppercase", marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {/* Overview */}
      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <IF label="Bio" value={nurse.bio} />
            <IF label="Phone" value={nurse.phone} />
            <IF label="Email" value={nurse.email} />
            <IF label="Joined" value={nurse.joinedDate} />
            <IF label="Languages" value={nurse.languages?.join(", ")} />
            <IF label="Certifications" value={nurse.certifications?.join(", ")} />
            <IF label="Certification Expiry" value={nurse.certExpiry} />
            <IF label="Specialisations" value={nurse.specialisations?.join(", ")} />
          </div>
          <div>
            {/* Supervisor */}
            {supervisor && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Supervising Doctor</div>
                <div onClick={() => { onClose(); navigate("/doctors"); }} style={{ display: "flex", gap: 10, padding: "12px 14px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                  onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                  <Av src={supervisor.img} name={supervisor.name} size={40} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{supervisor.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{supervisor.spec}</div>
                  </div>
                  <Badge s={supervisor.status} />
                </div>
              </div>
            )}
            {/* Task completion today */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 8 }}>Today's Completion</div>
              <div style={{ height: 10, background: C.bo, borderRadius: 8, overflow: "hidden", marginBottom: 6 }}>
                <div style={{ width: `${nurse.tasksToday > 0 ? Math.round((nurse.tasksCompleted / nurse.tasksToday) * 100) : 0}%`, height: "100%", background: nurse.tasksCompleted === nurse.tasksToday ? C.gr : C.teal, borderRadius: 8 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ fontWeight: 700, color: C.teal }}>{nurse.tasksCompleted} completed</span>
                <span style={{ color: C.mu }}>{nurse.tasksToday - nurse.tasksCompleted} remaining</span>
              </div>
            </div>
            {/* Weekly schedule */}
            <div>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 8 }}>Weekly Schedule</div>
              <div style={{ display: "flex", gap: 4 }}>
                {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
                  <div key={d} style={{ flex: 1, textAlign: "center", padding: "7px 3px", borderRadius: 9, background: nurse.sch?.[d] ? C.teal : C.tf, color: nurse.sch?.[d] ? "#fff" : C.gh, fontSize: 10, fontWeight: 700, border: `1px solid ${nurse.sch?.[d] ? C.td : C.bo}` }}>
                    {d.slice(0,1)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Patients */}
      {tab === "patients" && (
        <div>
          {myPats.length === 0 ? <Empty icon="👥" title="No patients assigned" /> : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {myPats.map(p => {
                const latestV = p.vitals?.[p.vitals.length - 1];
                return (
                  <div key={p.id} onClick={() => { onClose(); navigate("/patients"); }} style={{ padding: "12px 14px", borderRadius: 13, background: p.status === "Critical" ? "#fff8f8" : C.tf, border: `1.5px solid ${p.status === "Critical" ? "#fca5a5" : C.bo}`, cursor: "pointer", transition: "all .15s" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = C.shm; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "none"; }}>
                    <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                      <Av src={p.img} name={p.name} size={38} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: C.mu }}>{p.diagnosis} · {p.room}</div>
                      </div>
                      <Badge s={p.status} />
                    </div>
                    {latestV && (
                      <div style={{ display: "flex", gap: 8 }}>
                        {[{ l: "HR", v: `${latestV.hr}bpm`, c: latestV.hr > 100 ? C.re : C.gr }, { l: "SpO₂", v: `${latestV.o2}%`, c: latestV.o2 < 95 ? C.re : C.gr }].map(vt => (
                          <span key={vt.l} style={{ fontSize: 10.5, fontWeight: 700, color: vt.c, background: `${vt.c}10`, padding: "2px 7px", borderRadius: 8 }}>{vt.l}: {vt.v}</span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tasks */}
      {tab === "tasks" && (
        <div>
          {/* Urgent first */}
          {urgentTasks.length > 0 && (
            <div style={{ padding: "10px 14px", borderRadius: 12, background: C.abg, border: `1px solid ${C.al}50`, marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 12, color: C.am, marginBottom: 8 }}>⚡ Urgent Tasks ({urgentTasks.length})</div>
              {urgentTasks.map(t => (
                <div key={t.id} style={{ display: "flex", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.bo}` }}>
                  <span>{TASK_TYPE_ICONS[t.type] || "🩹"}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>{t.task}</div>
                    <div style={{ fontSize: 10.5, color: C.mu }}>{t.type} · {t.dueTime} · {t.patientName}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {myTasks.map(t => {
              const pat = pats.find(p => p.id === t.patientId);
              return (
                <div key={t.id} style={{ display: "flex", gap: 12, padding: "11px 14px", borderRadius: 12, background: t.status === "Completed" ? C.gbg : C.tf, border: `1px solid ${t.status === "Completed" ? C.tl : C.bo}`, borderLeft: `4px solid ${t.priority === "Urgent" ? C.re : t.priority === "High" ? C.am : C.teal}` }}>
                  <span style={{ fontSize: 18 }}>{TASK_TYPE_ICONS[t.type] || "🩹"}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{t.task}</div>
                    <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{t.type} · Due {t.dueTime}</div>
                    {pat && <div style={{ fontSize: 11, color: C.teal, marginTop: 2, fontWeight: 600 }}>👤 {pat.name} · {pat.room}</div>}
                    {t.notes && <div style={{ fontSize: 11, color: C.sl, marginTop: 4, fontStyle: "italic" }}>{t.notes}</div>}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexDirection: "column", alignItems: "flex-end" }}>
                    <Badge s={t.status} />
                    {t.priority !== "Normal" && <Badge s={t.priority === "Urgent" ? "Urgent" : "High"} />}
                  </div>
                </div>
              );
            })}
            {myTasks.length === 0 && <Empty icon="📋" title="No tasks assigned" />}
          </div>
        </div>
      )}

      {/* Performance */}
      {tab === "performance" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 12 }}>Skill Assessment</div>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke={C.bo} />
                <PolarAngleAxis dataKey="s" tick={{ fontSize: 11, fill: C.mu }} />
                <Radar dataKey="v" stroke={gradeColor} fill={gradeColor} fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { l: "Patient Rating", v: nurse.rating, max: 5, c: C.am, display: `${nurse.rating}/5.0`, icon: "⭐" },
              { l: "Performance Score", v: nurse.performanceScore, max: 100, c: C.teal, display: `${nurse.performanceScore}%`, icon: "📈" },
              { l: "Task Completion", v: nurse.tasksCompleted, max: nurse.tasksToday, c: C.gr, display: `${nurse.tasksCompleted}/${nurse.tasksToday}`, icon: "✅" },
              { l: "Patients This Month", v: nurse.patientsThisMonth, max: 60, c: C.bl, display: nurse.patientsThisMonth, icon: "👥" },
            ].map(m => (
              <div key={m.l} style={{ padding: "12px 14px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.sl }}>{m.icon} {m.l}</span>
                  <span style={{ fontWeight: 800, fontSize: 16, color: m.c }}>{m.display}</span>
                </div>
                <div style={{ height: 6, background: C.bo, borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${m.max > 0 ? Math.min(100, (m.v / m.max) * 100) : 0}%`, height: "100%", background: m.c, borderRadius: 6 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

function NurseForm({ init, docs, depts, onSave, onClose }) {
  const blank = { name: "", grade: "RN", dept: "", ward: "", status: "On Duty", shift: "Morning", exp: 0, phone: "", email: "", bio: "", supervisorId: "", certExpiry: "" };
  const [f, setF] = useState(init ? { ...blank, ...init } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const selSup = docs.find(d => d.id === f.supervisorId);
  return (
    <Modal title={init ? "Edit Nurse" : "Add Nurse"} onClose={onClose} width={640}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name" value={f.name} onChange={v => set("name", v)} req />
        <FIn label="Grade" value={f.grade} onChange={v => set("grade", v)} opts={["Charge Nurse","Senior RN","RN","Junior RN"]} />
        <FIn label="Department" value={f.dept} onChange={v => set("dept", v)} opts={[{ v: "", l: "Select dept…" }, ...depts.map(d => ({ v: d.name, l: d.name }))]} />
        <FIn label="Ward" value={f.ward} onChange={v => set("ward", v)} placeholder="e.g. Ward A" />
        <FIn label="Status" value={f.status} onChange={v => set("status", v)} opts={["On Duty","Off Duty","On Leave"]} />
        <FIn label="Shift" value={f.shift} onChange={v => set("shift", v)} opts={["Morning","Afternoon","Night","Rotating"]} />
        <FIn label="Experience (years)" value={String(f.exp)} onChange={v => set("exp", parseInt(v) || 0)} type="number" />
        <FIn label="Supervisor (Doctor)" value={f.supervisorId} onChange={v => set("supervisorId", v)} opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Cert. Expiry Date" value={f.certExpiry} onChange={v => set("certExpiry", v)} type="date" />
        <FIn label="Phone" value={f.phone} onChange={v => set("phone", v)} />
        <FIn label="Email" value={f.email} onChange={v => set("email", v)} type="email" />
        <FIn label="Bio" value={f.bio} onChange={v => set("bio", v)} ta col="1 / -1" />
      </div>
      {selSup && (
        <div style={{ display: "flex", gap: 10, padding: "10px 14px", background: C.tf, borderRadius: 12, marginBottom: 14, alignItems: "center", border: `1px solid ${C.bo}` }}>
          <Av src={selSup.img} name={selSup.name} size={32} />
          <div><div style={{ fontWeight: 700, fontSize: 13 }}>{selSup.name}</div><div style={{ fontSize: 11, color: C.mu }}>{selSup.spec}</div></div>
          <Badge s={selSup.status} />
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save" : "Add Nurse"} v="primary" onClick={() => { if (!f.name || !f.dept) return; onSave({ ...f, id: init?.id || "n" + Date.now(), img: init?.img || `https://i.pravatar.cc/80?img=${Math.floor(Math.random() * 70)}`, rating: init?.rating || 4.5, tasksToday: init?.tasksToday || 0, tasksCompleted: init?.tasksCompleted || 0, patientsThisMonth: init?.patientsThisMonth || 0, performanceScore: init?.performanceScore || 90, incidentsReported: init?.incidentsReported || 0, sch: init?.sch || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false }, certifications: init?.certifications || [], languages: init?.languages || ["English"], specialisations: init?.specialisations || [], patientsAssigned: init?.patientsAssigned || [] }); }} />
      </div>
    </Modal>
  );
}

export default function Nurses() {
  const { nurses, setNurses, nurseTasks, setNurseTasks, pats, docs, depts, toast } = useC();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [dept, setDept] = useState("All");
  const [grade, setGrade] = useState("All");
  const [view, setView] = useState("grid");
  const [activeTab, setActiveTab] = useState("roster");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editNurse, setEditNurse] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const PER = view === "grid" ? 8 : 8;

  const deptOpts = ["All", ...new Set(nurses.map(n => n.dept))];
  const gradeOpts = ["All", "Charge Nurse", "Senior RN", "RN", "Junior RN"];
  const onDuty = nurses.filter(n => n.status === "On Duty").length;
  const totalTasks = nurseTasks.length;
  const doneTasks = nurseTasks.filter(t => t.status === "Completed").length;
  const urgentPending = nurseTasks.filter(t => t.priority === "Urgent" && t.status === "Pending").length;
  const certExpiring = nurses.filter(n => n.certExpiry && new Date(n.certExpiry) <= new Date("2028-09-22")).length;

  const filtered = useMemo(() => {
    let r = nurses;
    if (status !== "All") r = r.filter(n => n.status === status);
    if (dept !== "All") r = r.filter(n => n.dept === dept);
    if (grade !== "All") r = r.filter(n => n.grade === grade);
    if (search) r = r.filter(n => [n.name, n.dept, n.ward, n.grade].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    return [...r].sort((a, b) => {
      const gradeOrder = { "Charge Nurse": 0, "Senior RN": 1, RN: 2, "Junior RN": 3 };
      return (gradeOrder[a.grade] || 99) - (gradeOrder[b.grade] || 99);
    });
  }, [nurses, status, dept, grade, search]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  const save = (data) => {
    if (nurses.find(n => n.id === data.id)) {
      setNurses(n => n.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Nurse record updated", "success");
    } else {
      setNurses(n => [data, ...n]);
      toast("Nurse added", "success");
    }
    setShowForm(false); setEditNurse(null);
  };

  const del = (id) => {
    setNurses(n => n.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Nurse record removed", "warn");
  };

  const toggleTask = (taskId) => {
    setNurseTasks(t => t.map(x => x.id === taskId ? { ...x, status: x.status === "Completed" ? "Pending" : "Completed" } : x));
  };

  // Group tasks by nurse for task board
  const tasksByNurse = useMemo(() => {
    return nurses.filter(n => n.status === "On Duty").map(n => ({
      nurse: n,
      tasks: nurseTasks.filter(t => t.nurseId === n.id),
    })).filter(x => x.tasks.length > 0);
  }, [nurses, nurseTasks]);

  const TABS = [
    { id: "roster", label: "Nurse Roster", icon: "👥", count: nurses.length },
    { id: "tasks", label: "Task Board", icon: "📋", count: nurseTasks.filter(t => t.status === "Pending").length },
    { id: "overview", label: "Dept Overview", icon: "📊" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Nursing Team <span style={{ fontWeight: 400, fontSize: 15, color: C.mu }}>({nurses.length})</span></div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            {onDuty} on duty · {doneTasks}/{totalTasks} tasks done · {urgentPending} urgent pending
            {certExpiring > 0 && <span style={{ color: C.am, fontWeight: 700 }}> · ⚠️ {certExpiring} cert{certExpiring > 1 ? "s" : ""} expiring soon</span>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn ch={view === "grid" ? "≡ Table" : "⊞ Grid"} v="outline" sz="sm" onClick={() => { setView(v => v === "grid" ? "table" : "grid"); setPage(1); }} />
          <Btn ch="+ Add Nurse" v="primary" onClick={() => { setEditNurse(null); setShowForm(true); }} />
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { l: "On Duty", v: onDuty, c: C.gr },
          { l: "Off Duty", v: nurses.filter(n => n.status === "Off Duty").length, c: C.sl },
          { l: "On Leave", v: nurses.filter(n => n.status === "On Leave").length, c: C.am },
          { l: "Tasks Done", v: `${doneTasks}/${totalTasks}`, c: C.teal },
          { l: "Urgent Pending", v: urgentPending, c: urgentPending > 0 ? C.re : C.gr },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "12px 16px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {urgentPending > 0 && (
        <div style={{ padding: "12px 18px", borderRadius: 14, background: C.rbg, border: `1px solid #fca5a5`, display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}>⚡</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.re }}>{urgentPending} urgent task{urgentPending > 1 ? "s" : ""} require immediate action</div>
            <div style={{ fontSize: 11, color: C.re, opacity: .8 }}>{nurseTasks.filter(t => t.priority === "Urgent" && t.status === "Pending").slice(0, 3).map(t => t.task).join(" · ")}</div>
          </div>
          <Btn ch="View Tasks" v="danger" sz="sm" onClick={() => setActiveTab("tasks")} />
        </div>
      )}

      <Tabs tabs={TABS} active={activeTab} setActive={setActiveTab} />

      {/* Roster */}
      {activeTab === "roster" && (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search name, department, ward…" w={260} />
            <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
              {["All","On Duty","Off Duty","On Leave"].map(o => <option key={o}>{o}</option>)}
            </select>
            <select value={dept} onChange={e => { setDept(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
              {deptOpts.map(o => <option key={o}>{o}</option>)}
            </select>
            <select value={grade} onChange={e => { setGrade(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
              {gradeOpts.map(o => <option key={o}>{o}</option>)}
            </select>
            {(status !== "All" || dept !== "All" || grade !== "All" || search) && <Btn ch="✕ Clear" v="outline" sz="sm" onClick={() => { setStatus("All"); setDept("All"); setGrade("All"); setSearch(""); setPage(1); }} />}
            <span style={{ marginLeft: "auto", fontSize: 12, color: C.mu, fontWeight: 600 }}>{filtered.length} nurses</span>
          </div>

          {view === "grid" ? (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
                {paginated.map(n => {
                  const gradeColor = GRADE_COLORS[n.grade] || C.teal;
                  const myTasks = nurseTasks.filter(t => t.nurseId === n.id);
                  const donePct = myTasks.length > 0 ? Math.round((myTasks.filter(t => t.status === "Completed").length / myTasks.length) * 100) : 100;
                  const myPats = pats.filter(p => p.nurseId === n.id);
                  const certExp = n.certExpiry && new Date(n.certExpiry) <= new Date("2028-09-22");
                  return (
                    <div key={n.id} onClick={() => setSel(n)} style={{ ...card, cursor: "pointer", transition: "all .2s", borderTop: `3px solid ${gradeColor}` }}
                      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; }}>
                      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                        <div style={{ position: "relative" }}>
                          <Av src={n.img} name={n.name} size={48} />
                          <span style={{ position: "absolute", bottom: 1, right: 1, width: 11, height: 11, borderRadius: "50%", background: n.status === "On Duty" ? C.gl : n.status === "On Leave" ? C.am : C.rl, border: "2px solid white" }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: 13, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.name}</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: gradeColor, marginTop: 1 }}>{n.grade}</div>
                          {certExp && <div style={{ fontSize: 9.5, color: C.am, fontWeight: 700 }}>⚠️ Cert expiring</div>}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                        <Badge s={n.status} />
                        <span style={{ fontSize: 10, color: C.mu, padding: "3px 8px", background: C.tf, borderRadius: 8, border: `1px solid ${C.bo}`, fontWeight: 600 }}>{n.shift}</span>
                      </div>
                      <div style={{ fontSize: 11, color: C.mu, marginBottom: 8 }}>{n.dept} · {n.ward}</div>
                      {/* Task progress */}
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, marginBottom: 4 }}>
                          <span style={{ color: C.mu }}>Tasks today</span>
                          <span style={{ fontWeight: 700, color: donePct === 100 ? C.gr : C.teal }}>{n.tasksCompleted}/{n.tasksToday}</span>
                        </div>
                        <div style={{ height: 5, background: C.bo, borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ width: `${donePct}%`, height: "100%", background: donePct === 100 ? C.gr : C.teal, borderRadius: 4 }} />
                        </div>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.mu }}>
                        <span>⭐ {n.rating}</span>
                        <span>👥 {myPats.length} pts</span>
                        <span>{n.exp}y exp</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={card}><Pager page={page} total={filtered.length} per={PER} set={setPage} /></div>
            </>
          ) : (
            <div style={card}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <TH cols={["", "Nurse", "Grade", "Dept / Ward", "Status", "Shift", "Supervisor", "Tasks", "Rating", ""]} />
                <tbody>
                  {paginated.map(n => {
                    const gradeColor = GRADE_COLORS[n.grade] || C.teal;
                    const sup = docs.find(d => d.id === n.supervisorId);
                    return (
                      <tr key={n.id} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .12s" }}
                        onMouseEnter={e => e.currentTarget.style.background = C.tf}
                        onMouseLeave={e => e.currentTarget.style.background = ""}
                        onClick={() => setSel(n)}>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ position: "relative", display: "inline-block" }}>
                            <Av src={n.img} name={n.name} size={38} />
                            <span style={{ position: "absolute", bottom: 0, right: 0, width: 9, height: 9, borderRadius: "50%", background: n.status === "On Duty" ? C.gl : C.rl, border: "2px solid white" }} />
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{n.name}</div>
                          <div style={{ fontSize: 11, color: C.mu }}>{n.exp}y exp · {n.languages?.[0]}</div>
                        </td>
                        <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 10, background: `${gradeColor}18`, color: gradeColor }}>{n.grade}</span></td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: C.navy }}>{n.dept}</div>
                          <div style={{ fontSize: 11, color: C.mu }}>{n.ward}</div>
                        </td>
                        <td style={{ padding: "12px 14px" }}><Badge s={n.status} /></td>
                        <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{n.shift}</td>
                        <td style={{ padding: "12px 14px" }}>
                          {sup ? (
                            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                              <Av src={sup.img} name={sup.name} size={24} />
                              <span style={{ fontSize: 11, color: C.sl }}>{sup.name.replace("Dr. ", "")}</span>
                            </div>
                          ) : <span style={{ color: C.gh, fontSize: 12 }}>—</span>}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ fontWeight: 700, fontSize: 12, color: n.tasksCompleted === n.tasksToday && n.tasksToday > 0 ? C.gr : C.teal }}>{n.tasksCompleted}/{n.tasksToday}</span>
                        </td>
                        <td style={{ padding: "12px 14px", fontWeight: 700, color: C.am }}>⭐ {n.rating}</td>
                        <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                          <div style={{ display: "flex", gap: 5 }}>
                            <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditNurse(n); setShowForm(true); }} />
                            <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirm(n.id)} />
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
        </>
      )}

      {/* Task Board */}
      {activeTab === "tasks" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Task summary */}
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { l: "Total Tasks", v: totalTasks, c: C.navy },
              { l: "Completed", v: doneTasks, c: C.gr },
              { l: "Pending", v: totalTasks - doneTasks, c: C.am },
              { l: "Urgent Pending", v: urgentPending, c: C.re },
            ].map(s => (
              <div key={s.l} style={{ flex: 1, padding: "12px 16px", borderRadius: 12, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}` }}>
                <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
              </div>
            ))}
          </div>
          {/* Tasks grouped by nurse */}
          {tasksByNurse.map(({ nurse: n, tasks }) => {
            const done = tasks.filter(t => t.status === "Completed").length;
            const urgent = tasks.filter(t => t.priority === "Urgent" && t.status === "Pending").length;
            return (
              <div key={n.id} style={card}>
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
                  <Av src={n.img} name={n.name} size={42} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>{n.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{n.grade} · {n.ward}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {urgent > 0 && <span style={{ fontSize: 11, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 8px", borderRadius: 10 }}>⚡ {urgent} urgent</span>}
                    <span style={{ fontWeight: 700, color: done === tasks.length ? C.gr : C.teal, fontSize: 13 }}>{done}/{tasks.length}</span>
                    <div style={{ width: 80, height: 6, background: C.bo, borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ width: `${tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0}%`, height: "100%", background: done === tasks.length ? C.gr : C.teal, borderRadius: 4 }} />
                    </div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                  {tasks.map(t => {
                    const pat = pats.find(p => p.id === t.patientId);
                    const isDone = t.status === "Completed";
                    return (
                      <div key={t.id} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 11, background: isDone ? C.gbg : t.priority === "Urgent" ? "#fff9f5" : C.tf, border: `1px solid ${isDone ? C.tl : t.priority === "Urgent" ? C.al + "50" : C.bo}`, borderLeft: `3px solid ${PRIORITY_COLORS[t.priority] || C.teal}`, opacity: isDone ? .75 : 1 }}>
                        <span style={{ fontSize: 16 }}>{TASK_TYPE_ICONS[t.type] || "🩹"}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 12, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textDecoration: isDone ? "line-through" : "none" }}>{t.task}</div>
                          <div style={{ fontSize: 10.5, color: C.mu }}>{pat?.name || t.patientName} · {t.dueTime}</div>
                        </div>
                        <button onClick={() => toggleTask(t.id)} style={{ width: 22, height: 22, borderRadius: 6, border: `1.5px solid ${isDone ? C.gr : C.bo}`, background: isDone ? C.gr : "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, flexShrink: 0, transition: "all .15s" }}>
                          {isDone ? "✓" : ""}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {tasksByNurse.length === 0 && <Empty icon="📋" title="No active tasks" sub="Tasks will appear here when assigned to on-duty nurses" />}
        </div>
      )}

      {/* Dept Overview */}
      {activeTab === "overview" && (
        <div style={card}>
          <SH title="Nursing by Department" sub="Staff distribution and task load" />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["Department", "Total Nurses", "On Duty", "On Leave", "Tasks Today", "Done", "Completion", "Avg Rating"]} />
              <tbody>
                {[...new Set(nurses.map(n => n.dept))].map(d => {
                  const dNurses = nurses.filter(n => n.dept === d);
                  const dOnDuty = dNurses.filter(n => n.status === "On Duty").length;
                  const dLeave = dNurses.filter(n => n.status === "On Leave").length;
                  const dTasks = nurseTasks.filter(t => dNurses.some(n => n.id === t.nurseId));
                  const dDone = dTasks.filter(t => t.status === "Completed").length;
                  const pct = dTasks.length > 0 ? Math.round((dDone / dTasks.length) * 100) : 100;
                  const avgRating = dNurses.length > 0 ? (dNurses.reduce((s, n) => s + n.rating, 0) / dNurses.length).toFixed(1) : "—";
                  return (
                    <tr key={d} style={{ borderBottom: `1px solid ${C.tf}` }}>
                      <td style={{ padding: "11px 14px", fontWeight: 700, fontSize: 13, color: C.navy }}>{d}</td>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: C.navy }}>{dNurses.length}</td>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: C.gr }}>{dOnDuty}</td>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: dLeave > 0 ? C.am : C.gh }}>{dLeave}</td>
                      <td style={{ padding: "11px 14px", color: C.sl }}>{dTasks.length}</td>
                      <td style={{ padding: "11px 14px", color: C.teal, fontWeight: 700 }}>{dDone}</td>
                      <td style={{ padding: "11px 14px", minWidth: 120 }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <div style={{ flex: 1, height: 6, background: C.bo, borderRadius: 4 }}>
                            <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? C.gr : pct >= 70 ? C.teal : C.am, borderRadius: 4 }} />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, color: pct === 100 ? C.gr : pct >= 70 ? C.teal : C.am }}>{pct}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px", color: C.am, fontWeight: 700 }}>⭐ {avgRating}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sel && <NurseDetail nurse={sel} onClose={() => setSel(null)} onEdit={n => { setSel(null); setEditNurse(n); setShowForm(true); }} onDelete={id => { setSel(null); setConfirm(id); }} pats={pats} docs={docs} nurseTasks={nurseTasks} toast={toast} navigate={navigate} />}
      {showForm && <NurseForm init={editNurse} docs={docs} depts={depts} onSave={save} onClose={() => { setShowForm(false); setEditNurse(null); }} />}
      {confirm && <Confirm title="Remove Nurse" msg="Are you sure you want to remove this nurse from the system?" onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
