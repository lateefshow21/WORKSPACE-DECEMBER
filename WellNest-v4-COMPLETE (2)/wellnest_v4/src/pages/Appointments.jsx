import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn } from "../components/ui";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

// ─── PRIORITY PILL ───────────────────────────────────────────────────────────
const PriorityPill = ({ p }) => {
  const cfg = {
    Urgent: { bg: "#fde8e8", c: C.re, icon: "🚨" },
    High:   { bg: C.abg,    c: C.am, icon: "⚠️" },
    Normal: { bg: "#eceff1", c: C.sl, icon: "📋" },
  };
  const s = cfg[p] || cfg.Normal;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"3px 9px", borderRadius:20, fontSize:11, fontWeight:700, background:s.bg, color:s.c }}>
      {s.icon} {p}
    </span>
  );
};

// ─── TYPE PILL ───────────────────────────────────────────────────────────────
const TypePill = ({ t }) => {
  const cfg = {
    "Follow-Up":  { bg: C.pbg,  c: C.pu },
    "Ward Round": { bg: C.bbg,  c: C.bl },
    Treatment:    { bg: C.gbg,  c: C.gr },
    Routine:      { bg: "#eceff1", c: C.sl },
  };
  const s = cfg[t] || { bg: C.tb, c: C.teal };
  return (
    <span style={{ padding:"2px 8px", borderRadius:20, fontSize:10.5, fontWeight:700, background:s.bg, color:s.c }}>
      {t}
    </span>
  );
};

// ─── APPOINTMENT DETAIL MODAL ────────────────────────────────────────────────
function ApptDetail({ appt, onClose, onUpdateStatus, onDelete, onEdit }) {
  const { docs, pats } = useC();
  const doc = docs.find(d => d.id === appt.doctorId);
  const pat = pats.find(p => p.patientId === appt.patientId || p.name === appt.name);

  const STATUS_FLOW = ["Confirmed", "Pending", "Cancelled"];
  const statusColors = { Confirmed: C.teal, Pending: C.am, Cancelled: C.re };

  return (
    <div>
      {/* Priority banner for urgent */}
      {appt.priority === "Urgent" && (
        <div style={{ background:"#fde8e8", border:`1.5px solid #fca5a5`, borderRadius:12, padding:"10px 14px", marginBottom:16, display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:20 }}>🚨</span>
          <div>
            <div style={{ fontWeight:800, color:C.re, fontSize:13 }}>URGENT APPOINTMENT</div>
            <div style={{ fontSize:11, color:C.re }}>Requires immediate attention — prioritise scheduling</div>
          </div>
        </div>
      )}

      {/* Patient + Doctor side by side */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
        {/* Patient card */}
        <div style={{ background:C.tf, borderRadius:14, padding:"13px 14px", border:`1px solid ${C.bo}` }}>
          <div style={{ fontSize:10.5, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.7, marginBottom:8 }}>Patient</div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {pat && <Av src={pat.img} name={pat.name} size={38} />}
            <div>
              <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{appt.name}</div>
              {pat && (
                <>
                  <div style={{ fontSize:11, color:C.mu }}>{pat.age} yrs · {pat.gender} · 🩸 {pat.blood}</div>
                  <div style={{ fontSize:11, color:pat.status === "Critical" ? C.re : C.mu, fontWeight: pat.status === "Critical" ? 700 : 400 }}>
                    {pat.status === "Critical" ? "🚨 " : ""}{pat.status}
                    {(pat.allergies && pat.allergies !== "None") && <span style={{ color:C.re, marginLeft:6, fontWeight:700 }}>⚠️ {pat.allergies}</span>}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Doctor card */}
        <div style={{ background:C.tf, borderRadius:14, padding:"13px 14px", border:`1px solid ${C.bo}` }}>
          <div style={{ fontSize:10.5, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.7, marginBottom:8 }}>Attending Doctor</div>
          {doc ? (
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <Av src={doc.img} name={doc.name} size={38} />
              <div>
                <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{doc.name}</div>
                <div style={{ fontSize:11, color:C.teal, fontWeight:700 }}>{doc.spec}</div>
                <div style={{ fontSize:11, color:C.mu }}>⭐ {doc.rating} · {doc.shift}</div>
              </div>
              <div style={{ marginLeft:"auto" }}><Badge s={doc.status} /></div>
            </div>
          ) : (
            <div style={{ fontSize:12, color:C.mu }}>{appt.doctor}</div>
          )}
        </div>
      </div>

      {/* Appointment details grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px", marginBottom:16 }}>
        <IF label="Date" value={<strong style={{ color:C.navy }}>{appt.date}</strong>} />
        <IF label="Time" value={<strong style={{ color:C.navy }}>{appt.time}</strong>} />
        <IF label="Treatment / Reason" value={appt.treatment} />
        <IF label="Department" value={appt.dept || doc?.dept || "—"} />
        <IF label="Room / Location" value={appt.room || "—"} />
        <IF label="Duration" value={appt.duration ? `${appt.duration} minutes` : "—"} />
        <IF label="Type" value={appt.type ? <TypePill t={appt.type} /> : "—"} />
        <IF label="Priority" value={<PriorityPill p={appt.priority} />} />
      </div>

      {/* Clinical notes */}
      {appt.notes && (
        <div style={{ background:C.tf, borderRadius:12, padding:"12px 16px", marginBottom:16, border:`1px solid ${C.bo}` }}>
          <div style={{ fontSize:10.5, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:5 }}>Clinical Notes</div>
          <div style={{ fontSize:13, color:C.navy, lineHeight:1.65 }}>{appt.notes}</div>
        </div>
      )}

      {/* Status update */}
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.7, marginBottom:10 }}>Update Status</div>
        <div style={{ display:"flex", gap:8 }}>
          {STATUS_FLOW.map(s => (
            <button key={s} onClick={() => onUpdateStatus(appt.id, s)} style={{
              padding:"7px 16px", borderRadius:20, cursor:"pointer", fontFamily:"inherit",
              fontWeight:700, fontSize:12, transition:"all .15s",
              border:`2px solid ${appt.status === s ? statusColors[s] : C.bo}`,
              background: appt.status === s ? statusColors[s] : C.wh,
              color: appt.status === s ? "#fff" : C.sl,
            }}>
              {s === "Confirmed" ? "✅ " : s === "Pending" ? "⏳ " : "❌ "}{s}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Close" v="outline" onClick={onClose} />
        <Btn ch="✏️ Edit" v="ghost" onClick={onEdit} />
        <Btn ch="🗑 Delete" v="danger" onClick={() => onDelete(appt.id)} />
      </div>
    </div>
  );
}

// ─── APPOINTMENT FORM ────────────────────────────────────────────────────────
function ApptForm({ initial, onSave, onClose }) {
  const { docs, pats } = useC();
  const [f, setF] = useState({
    name:"", date:"", time:"09:00", doctorId:"", treatment:"",
    priority:"Normal", status:"Pending", notes:"", type:"Follow-Up",
    room:"", duration:30, dept:"",
    ...initial
  });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const doc = docs.find(d => d.id === f.doctorId);

  // Auto-fill patient info from selection
  const handlePatientSelect = (name) => {
    const pat = pats.find(p => p.name === name);
    upd("name", name);
    if (pat) {
      if (!f.doctorId && pat.doctorId) upd("doctorId", pat.doctorId);
    }
  };

  const submit = () => {
    if (!f.name || !f.date || !f.doctorId || !f.treatment) {
      alert("Please fill all required fields.");
      return;
    }
    const pat = pats.find(p => p.name === f.name);
    onSave({ ...f, doctor: doc?.name || "", dept: doc?.dept || "", patientId: pat?.id || "" });
  };

  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.7, marginBottom:12 }}>Appointment Details</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Patient" value={f.name} onChange={handlePatientSelect} req opts={["",...pats.map(p => p.name)]} />
        <FIn label="Date" value={f.date} onChange={v => upd("date", v)} type="date" req />
        <FIn label="Time" value={f.time} onChange={v => upd("time", v)} type="time" req />
        <FIn label="Doctor" value={f.doctorId} onChange={v => upd("doctorId", v)} req opts={[{v:"",l:"Select doctor…"}, ...docs.map(d => ({v:d.id, l:`${d.name} (${d.spec})`}))]} />
        <FIn label="Treatment / Reason" value={f.treatment} onChange={v => upd("treatment", v)} req opts={["","Routine Check-Up","Follow-Up Consultation","Lab Review","ECG & Echo","X-Ray Review","Pre-Op Evaluation","Post-Op Review","Physiotherapy","Medication Review","Ward Round","Other"]} />
        <FIn label="Appointment Type" value={f.type} onChange={v => upd("type", v)} opts={["Follow-Up","Ward Round","Treatment","Routine"]} />
        <FIn label="Priority" value={f.priority} onChange={v => upd("priority", v)} opts={["Normal","High","Urgent"]} />
        <FIn label="Status" value={f.status} onChange={v => upd("status", v)} opts={["Confirmed","Pending","Cancelled"]} />
        <FIn label="Room / Location" value={f.room} onChange={v => upd("room", v)} placeholder="e.g. Cardiology Clinic 1" />
        <FIn label="Duration (minutes)" value={String(f.duration)} onChange={v => upd("duration", Number(v))} type="number" />
      </div>

      {/* Doctor preview */}
      {doc && (
        <div style={{ padding:"12px 14px", background:C.tf, borderRadius:12, marginBottom:12, border:`1px solid ${C.bo}`, display:"flex", gap:12, alignItems:"center" }}>
          <Av src={doc.img} name={doc.name} size={36} />
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:C.navy }}>{doc.name}</div>
            <div style={{ fontSize:11, color:C.teal }}>{doc.spec} · {doc.shift}</div>
          </div>
          <div style={{ marginLeft:"auto" }}><Badge s={doc.status} /></div>
        </div>
      )}

      <FIn label="Clinical Notes" value={f.notes} onChange={v => upd("notes", v)} ta placeholder="Relevant clinical context, prep instructions, etc." />

      <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Create Appointment"} v="primary" onClick={submit} />
      </div>
    </div>
  );
}

// ─── TIMELINE / CALENDAR VIEW ────────────────────────────────────────────────
function DayTimeline({ appts, docs, pats }) {
  const hours = Array.from({ length:14 }, (_, i) => `${(i+7).toString().padStart(2,"0")}:00`);
  const today = "2028-07-22";
  const todayAppts = appts.filter(a => a.date === today && a.status !== "Cancelled");
  const priorityColors = { Urgent:"#fde8e8", High:C.abg, Normal:C.tb };
  const priorityBorder = { Urgent:C.re, High:C.am, Normal:C.teal };

  return (
    <div style={{ ...card, padding:0, overflow:"hidden" }}>
      <div style={{ padding:"16px 20px 12px", borderBottom:`1px solid ${C.bo}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontWeight:700, fontSize:14, color:C.navy }}>Today's Schedule</div>
          <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>Monday 22 July 2028 · {todayAppts.length} appointments</div>
        </div>
        <span style={{ padding:"4px 12px", borderRadius:20, fontSize:11, fontWeight:700, background:C.tb, color:C.teal }}>Live View</span>
      </div>
      <div style={{ padding:"12px 20px", maxHeight:340, overflowY:"auto" }}>
        {todayAppts.length === 0 ? (
          <div style={{ textAlign:"center", padding:30, color:C.mu }}>
            <div style={{ fontSize:28, marginBottom:6 }}>📅</div>
            <div style={{ fontWeight:700 }}>No appointments today</div>
          </div>
        ) : (
          <div style={{ position:"relative" }}>
            {todayAppts
              .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
              .map((a, i) => {
                const doc = docs.find(d => d.id === a.doctorId);
                const pat = pats.find(p => p.name === a.name);
                return (
                  <div key={a.id} style={{ display:"flex", gap:12, marginBottom:10, alignItems:"flex-start" }}>
                    <div style={{ width:48, textAlign:"right", flexShrink:0, paddingTop:10 }}>
                      <div style={{ fontSize:12, fontWeight:800, color:C.navy }}>{a.time}</div>
                    </div>
                    <div style={{ width:2, alignSelf:"stretch", background:`linear-gradient(${C.teal},${C.tb})`, borderRadius:2, flexShrink:0, minHeight:60 }} />
                    <div style={{
                      flex:1, padding:"10px 14px", borderRadius:12,
                      background: priorityColors[a.priority] || C.tb,
                      border:`1.5px solid ${priorityBorder[a.priority] || C.teal}`,
                    }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:4 }}>
                        <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{a.treatment}</div>
                        <div style={{ display:"flex", gap:5 }}>
                          {a.type && <TypePill t={a.type} />}
                          <Badge s={a.status} />
                        </div>
                      </div>
                      <div style={{ display:"flex", gap:12, fontSize:11, color:C.sl, flexWrap:"wrap" }}>
                        <span style={{ display:"flex", alignItems:"center", gap:4 }}>
                          {pat ? <Av src={pat.img} name={a.name} size={16} /> : "👤"}
                          {a.name}
                        </span>
                        <span>
                          {doc ? <><Av src={doc.img} name={doc.name} size={16} style={{ display:"inline-block", verticalAlign:"middle" }} /> {doc.name}</> : a.doctor}
                        </span>
                        {a.room && <span>📍 {a.room}</span>}
                        {a.duration && <span>⏱ {a.duration}min</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Appointments() {
  const { appts, setAppts, docs, pats, toast } = useC();
  const [search, setSrch] = useState("");
  const [statusFilter, setStatus] = useState("All");
  const [priorityFilter, setPriority] = useState("All");
  const [typeFilter, setType] = useState("All");
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editAppt, setEditAppt] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [page, setPg] = useState(1);
  const [listView, setListView] = useState("table"); // table | timeline
  const PER = 8;

  const statuses = ["All","Confirmed","Pending","Cancelled"];
  const priorities = ["All","Urgent","High","Normal"];
  const types = ["All","Follow-Up","Ward Round","Treatment","Routine"];

  const counts = useMemo(() => ({
    All: appts.length,
    Confirmed: appts.filter(a => a.status === "Confirmed").length,
    Pending: appts.filter(a => a.status === "Pending").length,
    Cancelled: appts.filter(a => a.status === "Cancelled").length,
    Urgent: appts.filter(a => a.priority === "Urgent").length,
  }), [appts]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return appts.filter(a => {
      const matchSearch = [a.name, a.doctor, a.treatment, a.room, a.id].join(" ").toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || a.status === statusFilter;
      const matchPriority = priorityFilter === "All" || a.priority === priorityFilter;
      const matchType = typeFilter === "All" || a.type === typeFilter;
      return matchSearch && matchStatus && matchPriority && matchType;
    });
  }, [appts, search, statusFilter, priorityFilter, typeFilter]);

  const paged = filtered.slice((page-1)*PER, page*PER);

  const del = (id) => {
    setAppts(p => p.filter(a => a.id !== id));
    toast("Appointment deleted.", "success");
    setConfirm(null); setSel(null);
  };

  const updateStatus = (id, status) => {
    setAppts(p => p.map(a => a.id === id ? { ...a, status } : a));
    toast(`Status updated to ${status}.`, "success");
    setSel(prev => prev ? { ...prev, status } : null);
  };

  const save = (data) => {
    if (data.id) {
      setAppts(p => p.map(a => a.id === data.id ? { ...a, ...data } : a));
      toast("Appointment updated.", "success");
    } else {
      setAppts(p => [{ ...data, id: "a" + Date.now() }, ...p]);
      toast("Appointment created.", "success");
    }
    setShowAdd(false); setEditAppt(null);
  };

  // Chart: appts by dept
  const deptChart = useMemo(() => {
    const acc = {};
    appts.forEach(a => { acc[a.dept || "Other"] = (acc[a.dept || "Other"] || 0) + 1; });
    return Object.entries(acc).map(([name, value]) => ({ name: name.split(" ")[0], value })).sort((a,b) => b.value - a.value).slice(0, 7);
  }, [appts]);

  const totalRevenue = 0;
  const urgentCount = counts.Urgent;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:900, fontSize:22, color:C.navy, margin:0 }}>Appointments</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {appts.length} total · {counts.Confirmed} confirmed · {counts.Pending} pending
            {urgentCount > 0 && <span style={{ color:C.re, fontWeight:800, marginLeft:8 }}>🚨 {urgentCount} urgent</span>}
          </p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn ch="⬇ Export" v="outline" sz="sm" onClick={() => toast("CSV export ready.", "success")} />
          <Btn ch="+ New Appointment" v="primary" onClick={() => { setEditAppt(null); setShowAdd(true); }} />
        </div>
      </div>

      {/* Stats cards */}
      <div style={{ display:"flex", gap:14 }}>
        {[
          { label:"Confirmed", value:counts.Confirmed, icon:"✅", color:C.gr, bg:C.gbg, filter:"Confirmed" },
          { label:"Pending",   value:counts.Pending,   icon:"⏳", color:C.am, bg:C.abg, filter:"Pending" },
          { label:"Cancelled", value:counts.Cancelled, icon:"❌", color:C.re, bg:"#fde8e8", filter:"Cancelled" },
          { label:"Urgent",    value:urgentCount,      icon:"🚨", color:C.re, bg:"#fde8e8", filter:null },
          { label:"Total",     value:counts.All,       icon:"📊", color:C.navy, bg:C.tb, filter:"All" },
        ].map(s => (
          <div key={s.label}
            onClick={() => s.filter && setStatus(s.filter)}
            style={{ ...card, flex:1, padding:"14px 16px", cursor:s.filter?"pointer":"default",
              borderTop:`4px solid ${s.color}`,
              boxShadow: statusFilter === s.filter ? C.shm : C.sh,
              border: statusFilter === s.filter ? `1.5px solid ${s.color}` : `1px solid ${C.bo}`,
              borderTopWidth: 4,
              transition:"all .18s" }}
            onMouseEnter={e => { if(s.filter) e.currentTarget.style.boxShadow = C.shm; }}
            onMouseLeave={e => { if(s.filter) e.currentTarget.style.boxShadow = C.sh; }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{s.icon}</div>
              <div>
                <div style={{ fontWeight:900, fontSize:24, color:s.color, lineHeight:1 }}>{s.value}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2, fontWeight:600 }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's timeline */}
      <DayTimeline appts={appts} docs={docs} pats={pats} />

      {/* Dept distribution chart */}
      <div style={card}>
        <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:14 }}>Appointments by Department</div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={deptChart} margin={{ top:0, right:0, left:-20, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize:10, fill:C.mu }} />
            <YAxis tick={{ fontSize:10, fill:C.mu }} />
            <Tooltip contentStyle={{ fontSize:12, borderRadius:8, border:`1px solid ${C.bo}` }} />
            <Bar dataKey="value" fill={C.teal} radius={[4,4,0,0]} name="Appointments" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table card */}
      <div style={card}>
        {/* Filters row */}
        <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search patient, doctor, treatment…" w={280} />

          {/* Status tabs */}
          <div style={{ display:"flex", background:C.tf, borderRadius:12, padding:4, gap:2, border:`1px solid ${C.bo}` }}>
            {statuses.map(t => (
              <button key={t} onClick={() => { setStatus(t); setPg(1); }} style={{
                padding:"5px 13px", borderRadius:9, border:"none", cursor:"pointer",
                fontWeight:700, fontSize:12, fontFamily:"inherit",
                background: statusFilter === t ? C.wh : "transparent",
                color: statusFilter === t ? C.teal : C.mu,
                boxShadow: statusFilter === t ? C.sh : "none",
                transition:"all .2s"
              }}>
                {t}
                <span style={{ fontSize:10.5, marginLeft:4, background: statusFilter===t?C.tb:C.bo, color: statusFilter===t?C.teal:C.mu, borderRadius:20, padding:"1px 6px" }}>
                  {counts[t] ?? filtered.filter(a => a.status===t).length}
                </span>
              </button>
            ))}
          </div>

          {/* Priority filter */}
          <div style={{ display:"flex", gap:5 }}>
            {priorities.map(p => (
              <button key={p} onClick={() => { setPriority(p); setPg(1); }} style={{
                padding:"5px 10px", borderRadius:20, cursor:"pointer", fontFamily:"inherit",
                border:`1.5px solid ${priorityFilter===p?(p==="Urgent"?C.re:p==="High"?C.am:C.teal):C.bo}`,
                background: priorityFilter===p?(p==="Urgent"?"#fde8e8":p==="High"?C.abg:C.tb):C.wh,
                color: priorityFilter===p?(p==="Urgent"?C.re:p==="High"?C.am:C.teal):C.sl,
                fontWeight:600, fontSize:11, transition:"all .15s"
              }}>{p}</button>
            ))}
          </div>

          {/* Type filter */}
          <select value={typeFilter} onChange={e => { setType(e.target.value); setPg(1); }} style={{ padding:"6px 12px", borderRadius:10, border:`1.5px solid ${C.bo}`, fontSize:12, color:C.navy, background:C.tf, cursor:"pointer", fontFamily:"inherit" }}>
            {types.map(t => <option key={t}>{t}</option>)}
          </select>

          <button onClick={() => setListView(v => v === "table" ? "timeline" : "table")} style={{ marginLeft:"auto", padding:"6px 14px", borderRadius:10, border:`1.5px solid ${C.bo}`, background:C.wh, cursor:"pointer", fontSize:12, color:C.sl, fontWeight:600, fontFamily:"inherit" }}>
            {listView === "table" ? "📅 Timeline" : "☰ Table"}
          </button>
        </div>

        {/* Active filter indicators */}
        {(priorityFilter !== "All" || typeFilter !== "All") && (
          <div style={{ display:"flex", gap:6, marginBottom:12 }}>
            {priorityFilter !== "All" && <span style={{ padding:"3px 10px", borderRadius:20, background:C.tb, color:C.teal, fontSize:11, fontWeight:700 }}>Priority: {priorityFilter}</span>}
            {typeFilter !== "All" && <span style={{ padding:"3px 10px", borderRadius:20, background:C.pb, color:C.pu, fontSize:11, fontWeight:700 }}>Type: {typeFilter}</span>}
            <button onClick={() => { setPriority("All"); setType("All"); }} style={{ padding:"3px 10px", borderRadius:20, background:"transparent", border:`1px solid ${C.bo}`, color:C.mu, fontSize:11, fontWeight:600, cursor:"pointer" }}>
              × Clear
            </button>
          </div>
        )}

        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <TH cols={["Patient","Date & Time","Doctor","Nurse","Treatment","Type","Priority","Status","Actions"]} />
            <tbody>
              {paged.map(a => {
                const doc = docs.find(d => d.id === a.doctorId);
                const pat = pats.find(p => p.name === a.name);
                const isUrgent = a.priority === "Urgent";
                return (
                  <tr key={a.id}
                    onClick={() => setSel(a)}
                    style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer", transition:"background .14s", background: isUrgent ? "#fff9f9" : "transparent" }}
                    onMouseEnter={e => e.currentTarget.style.background = isUrgent ? "#fde8e8" : C.ow}
                    onMouseLeave={e => e.currentTarget.style.background = isUrgent ? "#fff9f9" : "transparent"}>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                        {pat && <Av src={pat.img} name={a.name} size={30} />}
                        <div>
                          <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{a.name}</div>
                          {pat && <div style={{ fontSize:10.5, color:C.mu }}>{pat.age}y · {pat.blood}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{a.date}</div>
                      <div style={{ fontSize:11, color:C.teal, fontWeight:700 }}>{a.time}{a.duration ? ` · ${a.duration}min` : ""}</div>
                    </td>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                        {doc && <Av src={doc.img} name={doc.name} size={26} />}
                        <div style={{ fontSize:12, color:C.sl, fontWeight:600 }}>{a.doctor?.replace("Dr. ","")}</div>
                      </div>
                    </td>
                    <td style={{ padding:"12px 14px", fontSize:12, color:a.nurse?C.teal:C.gh, fontWeight:600, maxWidth:120, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{a.nurse||"—"}</td>
                    <td style={{ padding:"12px 14px", color:C.sl, fontSize:12, maxWidth:150, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{a.treatment}</td>
                    <td style={{ padding:"12px 14px" }}>{a.type ? <TypePill t={a.type} /> : "—"}</td>
                    <td style={{ padding:"12px 14px" }}><PriorityPill p={a.priority} /></td>
                    <td style={{ padding:"12px 14px" }}><Badge s={a.status} /></td>
                    <td style={{ padding:"12px 14px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display:"flex", gap:5 }}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={() => setSel(a)} />
                        <Btn ch="Edit" v="outline" sz="sm" onClick={() => { setEditAppt(a); setShowAdd(true); }} />
                        <Btn ch="✕" v="danger" sz="sm" onClick={() => setConfirm({ id:a.id, name:a.name })} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr><td colSpan={9} style={{ textAlign:"center", padding:48, color:C.mu }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>🔍</div>
                  <div style={{ fontWeight:700, color:C.sl }}>No appointments match your filters</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>

      {/* Modals */}
      {sel && !showAdd && (
        <Modal title="Appointment Details" sub={`ID: ${sel.id} · ${sel.date} at ${sel.time}`} onClose={() => setSel(null)} width={700}>
          <ApptDetail
            appt={sel}
            onClose={() => setSel(null)}
            onUpdateStatus={updateStatus}
            onDelete={id => setConfirm({ id, name:sel.name })}
            onEdit={() => { setEditAppt(sel); setShowAdd(true); setSel(null); }}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal title={editAppt ? "Edit Appointment" : "New Appointment"} onClose={() => { setShowAdd(false); setEditAppt(null); }} width={660}>
          <ApptForm initial={editAppt || {}} onSave={save} onClose={() => { setShowAdd(false); setEditAppt(null); }} />
        </Modal>
      )}
      {confirm && (
        <Confirm
          title="Delete Appointment"
          msg={`Remove the appointment for ${confirm.name}? This action cannot be undone.`}
          onOk={() => del(confirm.id)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
