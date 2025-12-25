import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH, StatCard } from "../components/ui";

const SPEC_COLORS = { "General Medicine": C.teal, Orthopedics: C.bl, Cardiology: C.re, Pediatrics: C.am, Dermatology: C.pu, Neurology: C.navy, Oncology: C.gr, Surgery: C.sl, Ophthalmology: C.cy, Psychiatry: C.pi, Anesthesiology: C.or, Obstetrics: C.pi, Nephrology: C.bl, Endocrinology: C.gr, "Internal Medicine": C.teal };

function DocDetail({ doc, onClose, onEdit, onDelete, pats, nurses, appts, toast, navigate }) {
  const [tab, setTab] = useState("profile");
  const docPats = pats.filter(p => p.doctorId === doc.id);
  const docNurses = nurses.filter(n => n.supervisorId === doc.id);
  const docAppts = appts.filter(a => a.doctorId === doc.id);
  const todayAppts = docAppts.filter(a => a.date === "2028-07-22");
  const specColor = SPEC_COLORS[doc.spec] || C.teal;
  const radarData = [
    { s: "Clinical", v: 88 }, { s: "Research", v: 72 }, { s: "Teaching", v: 65 },
    { s: "Patient Care", v: doc.rating * 20 }, { s: "Leadership", v: 78 },
  ];

  return (
    <Modal title={doc.name} sub={`${doc.spec} · ${doc.dept}`} onClose={onClose} width={860}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg,${specColor}10,${C.tb})`, borderRadius: 18, padding: "20px 24px", marginBottom: 20, border: `1px solid ${specColor}30`, display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <Av src={doc.img} name={doc.name} size={80} />
          <span style={{ position: "absolute", bottom: 2, right: 2, width: 14, height: 14, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>{doc.name}</span>
            <Badge s={doc.status} sz="md" />
            <span style={{ fontSize: 12, fontWeight: 700, color: C.am }}>{'⭐'.repeat(Math.round(doc.rating))} {doc.rating}</span>
          </div>
          <div style={{ fontSize: 14, color: specColor, fontWeight: 700, marginBottom: 8 }}>{doc.spec} · {doc.dept}</div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[
              { l: "Experience", v: `${doc.exp} yrs` },
              { l: "Total Patients", v: doc.pts },
              { l: "This Month", v: `${doc.patientsThisMonth} pts` },
              { l: "Surgeries", v: doc.surgeries },
              { l: "Consult Fee", v: `$${doc.consultFee}` },
              { l: "Avg Consult", v: `${doc.avgConsultTime} min` },
            ].map(f => (
              <div key={f.l}>
                <div style={{ fontSize: 10, color: C.mu, fontWeight: 700, textTransform: "uppercase" }}>{f.l}</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: C.navy }}>{f.v}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
          <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={() => { onClose(); onEdit(doc); }} />
          <Btn ch="🗑️ Remove" v="danger" sz="sm" onClick={() => onDelete(doc.id)} />
        </div>
      </div>

      <Tabs tabs={[
        { id: "profile", label: "Profile", icon: "👤" },
        { id: "patients", label: "Patients", icon: "👥", count: docPats.length },
        { id: "nursing", label: "Nursing Team", icon: "🩹", count: docNurses.length },
        { id: "schedule", label: "Schedule", icon: "📅", count: todayAppts.length },
        { id: "performance", label: "Performance", icon: "📊" },
      ]} active={tab} setActive={setTab} />

      {tab === "profile" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <IF label="Bio" value={doc.bio} />
            <IF label="Specialisation" value={doc.spec} />
            <IF label="Shift" value={doc.shift} />
            <IF label="Phone" value={doc.phone} />
            <IF label="Email" value={doc.email} />
            <IF label="Joined" value={doc.joinedDate} />
            <IF label="Languages" value={doc.languages?.join(", ")} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 10 }}>Qualifications</div>
            {(doc.qualifications || []).map((q, i) => (
              <div key={i} style={{ display: "flex", gap: 8, padding: "8px 12px", borderRadius: 10, background: C.tf, border: `1px solid ${C.bo}`, marginBottom: 7 }}>
                <span style={{ color: C.teal, fontWeight: 700, flexShrink: 0 }}>🎓</span>
                <span style={{ fontSize: 12.5, color: C.navy }}>{q}</span>
              </div>
            ))}
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginTop: 16, marginBottom: 10 }}>Weekly Schedule</div>
            <div style={{ display: "flex", gap: 4 }}>
              {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
                <div key={d} style={{ flex: 1, textAlign: "center", padding: "8px 4px", borderRadius: 9, background: doc.sch?.[d] ? C.teal : C.tf, color: doc.sch?.[d] ? "#fff" : C.gh, fontSize: 10, fontWeight: 700, border: `1px solid ${doc.sch?.[d] ? C.td : C.bo}` }}>
                  {d.slice(0,1)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "patients" && (
        <div>
          {docPats.length === 0 ? <Empty icon="👥" title="No patients assigned" sub="Patients will appear here when assigned to this doctor" /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {docPats.map(p => (
                <div key={p.id} onClick={() => { onClose(); navigate("/patients"); }} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = C.tb; e.currentTarget.style.borderColor = C.tl; }}
                  onMouseLeave={e => { e.currentTarget.style.background = C.tf; e.currentTarget.style.borderColor = C.bo; }}>
                  <Av src={p.img} name={p.name} size={40} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{p.age}y · {p.diagnosis} · {p.room}</div>
                  </div>
                  <Badge s={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "nursing" && (
        <div>
          {docNurses.length === 0 ? <Empty icon="🩹" title="No nurses under supervision" /> : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {docNurses.map(n => (
                <div key={n.id} onClick={() => { onClose(); navigate("/nurses"); }} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 13, background: n.status === "On Duty" ? "linear-gradient(135deg,#f0fdfb,#e0f7fa)" : C.tf, border: `1px solid ${n.status === "On Duty" ? C.tl : C.bo}`, cursor: "pointer", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = C.shm; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ position: "relative" }}>
                    <Av src={n.img} name={n.name} size={42} />
                    <span style={{ position: "absolute", bottom: 1, right: 1, width: 10, height: 10, borderRadius: "50%", background: n.status === "On Duty" ? C.gl : n.status === "On Leave" ? C.am : C.rl, border: "2px solid white" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{n.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{n.grade} · {n.ward}</div>
                    <div style={{ fontSize: 11, color: C.teal, marginTop: 2 }}>⭐ {n.rating} · {n.tasksCompleted}/{n.tasksToday} tasks</div>
                  </div>
                  <Badge s={n.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "schedule" && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 12 }}>Today's Appointments ({todayAppts.length})</div>
          {todayAppts.length === 0 ? <Empty icon="📅" title="No appointments today" /> : (
            todayAppts.map(a => (
              <div key={a.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}`, marginBottom: 8 }}>
                <div style={{ width: 48, textAlign: "center", flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: C.teal }}>{a.time}</div>
                  <div style={{ fontSize: 10, color: C.mu }}>{a.duration}min</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{a.treatment} · {a.room}</div>
                </div>
                <Badge s={a.status} />
              </div>
            ))
          )}
        </div>
      )}

      {tab === "performance" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 12 }}>Skill Assessment</div>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke={C.bo} />
                <PolarAngleAxis dataKey="s" tick={{ fontSize: 11, fill: C.mu }} />
                <Radar dataKey="v" stroke={specColor} fill={specColor} fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { l: "Patient Rating", v: doc.rating, max: 5, c: C.am, display: `${doc.rating}/5.0` },
                { l: "Success Rate", v: doc.successRate, max: 100, c: C.gr, display: `${doc.successRate}%` },
                { l: "Appointments Done", v: doc.totalAppointments, max: 2000, c: C.teal, display: doc.totalAppointments },
              ].map(m => (
                <div key={m.l} style={{ padding: "14px 16px", borderRadius: 14, background: C.tf, border: `1px solid ${C.bo}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.sl }}>{m.l}</span>
                    <span style={{ fontWeight: 800, fontSize: 16, color: m.c }}>{m.display}</span>
                  </div>
                  <div style={{ height: 6, background: C.bo, borderRadius: 6, overflow: "hidden" }}>
                    <div style={{ width: `${(m.v / m.max) * 100}%`, height: "100%", background: m.c, borderRadius: 6 }} />
                  </div>
                </div>
              ))}
              <div style={{ padding: "14px 16px", borderRadius: 14, background: C.tf, border: `1px solid ${C.bo}` }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.sl, marginBottom: 8 }}>Monthly Patients Seen</div>
                <div style={{ fontWeight: 900, fontSize: 28, color: C.navy }}>{doc.patientsThisMonth}</div>
                <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>Target: 40 patients/month</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function DocForm({ init, depts, onSave, onClose }) {
  const blank = { name: "", spec: "", dept: "", deptId: "", shift: "09:00–17:00", status: "Available", exp: 0, bio: "", phone: "", email: "", consultFee: 200, avgConsultTime: 30 };
  const [f, setF] = useState(init ? { ...blank, ...init } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <Modal title={init ? "Edit Doctor" : "Add Doctor"} onClose={onClose} width={640}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name" value={f.name} onChange={v => set("name", v)} req />
        <FIn label="Specialisation" value={f.spec} onChange={v => set("spec", v)} req />
        <FIn label="Department" value={f.deptId} onChange={v => { const d = depts.find(x => x.id === v); set("deptId", v); if (d) set("dept", d.name); }} opts={[{ v: "", l: "Select dept…" }, ...depts.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Status" value={f.status} onChange={v => set("status", v)} opts={["Available", "Unavailable", "On Leave"]} />
        <FIn label="Shift" value={f.shift} onChange={v => set("shift", v)} />
        <FIn label="Experience (years)" value={String(f.exp)} onChange={v => set("exp", parseInt(v) || 0)} type="number" />
        <FIn label="Consult Fee ($)" value={String(f.consultFee)} onChange={v => set("consultFee", parseInt(v) || 0)} type="number" />
        <FIn label="Avg Consult (min)" value={String(f.avgConsultTime)} onChange={v => set("avgConsultTime", parseInt(v) || 30)} type="number" />
        <FIn label="Phone" value={f.phone} onChange={v => set("phone", v)} />
        <FIn label="Email" value={f.email} onChange={v => set("email", v)} type="email" />
        <FIn label="Bio" value={f.bio} onChange={v => set("bio", v)} ta col="1 / -1" />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save" : "Add Doctor"} v="primary" onClick={() => { if (!f.name || !f.spec) return; onSave({ ...f, id: init?.id || "d" + Date.now(), img: init?.img || `https://i.pravatar.cc/80?img=${Math.floor(Math.random() * 70)}`, pts: init?.pts || 0, rating: init?.rating || 4.5, totalAppointments: init?.totalAppointments || 0, successRate: init?.successRate || 95, patientsThisMonth: init?.patientsThisMonth || 0, surgeries: init?.surgeries || 0, sch: init?.sch || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false }, qualifications: init?.qualifications || [], languages: init?.languages || ["English"], nurseIds: init?.nurseIds || [] }); }} />
      </div>
    </Modal>
  );
}

export default function Doctors() {
  const { docs, setDocs, pats, nurses, appts, depts, toast } = useC();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [dept, setDept] = useState("All");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editDoc, setEditDoc] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const PER = view === "grid" ? 6 : 8;

  const deptOpts = ["All", ...new Set(docs.map(d => d.dept))];
  const available = docs.filter(d => d.status === "Available").length;

  const filtered = useMemo(() => {
    let r = docs;
    if (status !== "All") r = r.filter(d => d.status === status);
    if (dept !== "All") r = r.filter(d => d.dept === dept);
    if (search) r = r.filter(d => [d.name, d.spec, d.dept].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    return [...r].sort((a, b) => b.rating - a.rating);
  }, [docs, status, dept, search]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  const save = (data) => {
    if (docs.find(d => d.id === data.id)) {
      setDocs(d => d.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Doctor record updated", "success");
    } else {
      setDocs(d => [data, ...d]);
      toast("Doctor added successfully", "success");
    }
    setShowForm(false); setEditDoc(null);
  };

  const del = (id) => {
    setDocs(d => d.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Doctor record removed", "warn");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Doctors <span style={{ fontWeight: 400, fontSize: 15, color: C.mu }}>({docs.length})</span></div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{available} available · {docs.length - available} unavailable today</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["grid", "table"].map(v => <Btn key={v} ch={v === "grid" ? "⊞ Grid" : "≡ Table"} v={view === v ? "primary" : "outline"} sz="sm" onClick={() => { setView(v); setPage(1); }} />)}
          <Btn ch="+ Add Doctor" v="primary" onClick={() => { setEditDoc(null); setShowForm(true); }} />
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { l: "Available", v: available, c: C.gr },
          { l: "Unavailable", v: docs.filter(d => d.status === "Unavailable").length, c: C.am },
          { l: "Specialties", v: new Set(docs.map(d => d.spec)).size, c: C.teal },
          { l: "Avg Rating", v: (docs.reduce((s, d) => s + d.rating, 0) / docs.length).toFixed(1), c: C.am },
          { l: "Total Patients", v: docs.reduce((s, d) => s + (d.patientsThisMonth || 0), 0), c: C.navy },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "12px 16px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search name, specialty…" w={260} />
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
          {["All","Available","Unavailable","On Leave"].map(o => <option key={o}>{o}</option>)}
        </select>
        <select value={dept} onChange={e => { setDept(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
          {deptOpts.map(o => <option key={o}>{o}</option>)}
        </select>
        <span style={{ marginLeft: "auto", fontSize: 12, color: C.mu, fontWeight: 600 }}>{filtered.length} doctors</span>
      </div>

      {/* Grid view */}
      {view === "grid" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {paginated.map(doc => {
              const sc = SPEC_COLORS[doc.spec] || C.teal;
              const docPats = pats.filter(p => p.doctorId === doc.id);
              const docNurses = nurses.filter(n => n.supervisorId === doc.id);
              return (
                <div key={doc.id} onClick={() => setSel(doc)} style={{ ...card, cursor: "pointer", transition: "all .2s", borderTop: `3px solid ${sc}` }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; }}>
                  <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
                    <div style={{ position: "relative" }}>
                      <Av src={doc.img} name={doc.name} size={58} />
                      <span style={{ position: "absolute", bottom: 2, right: 2, width: 12, height: 12, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: C.navy, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.name}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: sc, marginBottom: 4 }}>{doc.spec}</div>
                      <Badge s={doc.status} />
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: C.mu, marginBottom: 10 }}>{doc.dept} · {doc.shift}</div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    {[
                      { l: "Patients", v: docPats.length || doc.patientsThisMonth, ic: "👥" },
                      { l: "Nurses", v: docNurses.length, ic: "🩹" },
                      { l: "Exp", v: `${doc.exp}y`, ic: "🏥" },
                    ].map(s => (
                      <div key={s.l} style={{ flex: 1, textAlign: "center", padding: "8px 4px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}` }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: C.navy }}>{s.v}</div>
                        <div style={{ fontSize: 9.5, color: C.mu, fontWeight: 600 }}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: `1px solid ${C.bo}` }}>
                    <div style={{ fontSize: 12, color: C.am, fontWeight: 700 }}>⭐ {doc.rating} · {doc.successRate}%</div>
                    <span style={{ fontSize: 11, color: C.mu }}>{doc.avgConsultTime}min avg</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={card}><Pager page={page} total={filtered.length} per={PER} set={setPage} /></div>
        </>
      )}

      {/* Table view */}
      {view === "table" && (
        <div style={card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <TH cols={["", "Doctor", "Specialty / Dept", "Status", "Shift", "Patients", "Nurses", "Rating", "Fee", ""]} />
            <tbody>
              {paginated.map(doc => {
                const sc = SPEC_COLORS[doc.spec] || C.teal;
                const docNurses = nurses.filter(n => n.supervisorId === doc.id);
                return (
                  <tr key={doc.id} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .12s" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.tf}
                    onMouseLeave={e => e.currentTarget.style.background = ""}
                    onClick={() => setSel(doc)}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ position: "relative", display: "inline-block" }}>
                        <Av src={doc.img} name={doc.name} size={40} />
                        <span style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{doc.name}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{doc.exp} yrs exp · {doc.languages?.[0]}</div>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: sc }}>{doc.spec}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{doc.dept}</div>
                    </td>
                    <td style={{ padding: "12px 14px" }}><Badge s={doc.status} /></td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{doc.shift}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: C.navy }}>{doc.patientsThisMonth}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: C.teal }}>{docNurses.length}</td>
                    <td style={{ padding: "12px 14px", color: C.am, fontWeight: 700 }}>⭐ {doc.rating}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: C.gr }}>${doc.consultFee}</td>
                    <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 5 }}>
                        <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditDoc(doc); setShowForm(true); }} />
                        <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirm(doc.id)} />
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

      {sel && <DocDetail doc={sel} onClose={() => setSel(null)} onEdit={d => { setSel(null); setEditDoc(d); setShowForm(true); }} onDelete={id => { setSel(null); setConfirm(id); }} pats={pats} nurses={nurses} appts={appts} toast={toast} navigate={navigate} />}
      {showForm && <DocForm init={editDoc} depts={depts} onSave={save} onClose={() => { setShowForm(false); setEditDoc(null); }} />}
      {confirm && <Confirm title="Remove Doctor" msg="Are you sure? This will remove the doctor's record from the system." onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
