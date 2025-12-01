import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn } from "../components";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const PRIORITY_CFG = {
  Normal: { c: C.sl,   bg: "#eceff1" },
  High:   { c: C.am,   bg: C.abg    },
  Urgent: { c: C.re,   bg: C.rbg    },
};

const TREATMENTS = [
  "Routine Check-Up","Follow-Up","Consultation","Lab Review",
  "ECG & Echo","X-Ray Review","Pre-Op Evaluation","Post-Op Review",
  "Physiotherapy","Skin Consultation","Eye Pressure Test",
  "Neurology Follow-Up","Cardiology Review","Pediatric Check","Other",
];

// ── Appointment detail modal ───────────────────────────────────
function ApptDetail({ appt, onClose, onUpdateStatus, onDelete, goTo }) {
  const { docs, pats } = useC();
  const [tab, setTab] = useState("details");
  const doc = docs.find(d => d.id === appt.doctorId);
  const pat = pats.find(p => p.id === appt.patientId);
  const pc  = PRIORITY_CFG[appt.priority] || PRIORITY_CFG.Normal;

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", gap:16, alignItems:"flex-start",
        paddingBottom:18, borderBottom:`1px solid ${C.bo}`, marginBottom:18 }}>
        <div style={{ width:54, height:54, borderRadius:16,
          background: appt.priority==="Urgent"?C.rbg:appt.priority==="High"?C.abg:C.tb,
          display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, flexShrink:0 }}>
          📅
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:18, color:C.navy, marginBottom:4 }}>{appt.treatment}</div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:6 }}>
            <Badge s={appt.status} sz="md"/>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11,
              fontWeight:700, background:pc.bg, color:pc.c }}>
              {appt.priority} Priority
            </span>
          </div>
          <div style={{ fontSize:12, color:C.mu }}>
            🗓️ {appt.date} at {appt.time} · ID: {appt.id}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
          {pat && <Btn ch="👤 Patient →"  v="ghost"   sz="sm" onClick={()=>goTo("/patients")}/>}
          {doc && <Btn ch="🩺 Doctor →"   v="ghost"   sz="sm" onClick={()=>goTo("/doctors")}/>}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.bo}`, marginBottom:20 }}>
        {["details","patient","doctor"].map(t=>{
          const labels = { details:"📋 Details", patient:"👤 Patient", doctor:"🩺 Doctor" };
          return (
            <button key={t} onClick={()=>setTab(t)} style={{ padding:"9px 18px", border:"none",
              cursor:"pointer", fontWeight:700, fontSize:12.5, fontFamily:"inherit",
              background:"transparent", whiteSpace:"nowrap",
              color:tab===t?C.teal:C.mu,
              borderBottom:tab===t?`2.5px solid ${C.teal}`:"2.5px solid transparent",
              transition:"all .2s" }}>
              {labels[t]}
            </button>
          );
        })}
      </div>

      {/* Details tab */}
      {tab==="details" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px", marginBottom:16 }}>
            <IF label="Patient"    value={<span style={{ color:C.teal, fontWeight:700, cursor:"pointer" }} onClick={()=>goTo("/patients")}>{appt.name} ↗</span>}/>
            <IF label="Doctor"     value={<span style={{ color:C.teal, fontWeight:700, cursor:"pointer" }} onClick={()=>goTo("/doctors")}>{appt.doctor} ↗</span>}/>
            <IF label="Date"       value={appt.date}/>
            <IF label="Time"       value={appt.time}/>
            <IF label="Treatment"  value={appt.treatment}/>
            <IF label="Department" value={doc?.dept||"—"}/>
            <IF label="Priority"   value={<span style={{ fontWeight:700, color:pc.c }}>{appt.priority}</span>}/>
            <IF label="Status"     value={<Badge s={appt.status}/>}/>
          </div>
          {appt.notes && (
            <div style={{ background:C.tf, borderRadius:12, padding:"12px 16px",
              marginBottom:18, border:`1px solid ${C.bo}` }}>
              <div style={{ fontSize:10.5, fontWeight:700, color:C.mu,
                textTransform:"uppercase", letterSpacing:.8, marginBottom:6 }}>Clinical Notes</div>
              <div style={{ fontSize:13, color:C.navy, lineHeight:1.7 }}>{appt.notes}</div>
            </div>
          )}
          {/* Status updater */}
          <div style={{ background:C.tf, borderRadius:13, padding:"14px 16px",
            border:`1px solid ${C.bo}`, marginBottom:16 }}>
            <div style={{ fontSize:10.5, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Update Status</div>
            <div style={{ display:"flex", gap:8 }}>
              {["Confirmed","Pending","Cancelled"].map(s=>(
                <Btn key={s} ch={s} sz="sm"
                  v={appt.status===s?"primary":"outline"}
                  onClick={()=>onUpdateStatus(appt.id,s)}/>
              ))}
            </div>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
            paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
            <Btn ch="Close"     v="outline" onClick={onClose}/>
            <Btn ch="🗑️ Delete" v="danger"  onClick={()=>onDelete(appt.id)}/>
          </div>
        </div>
      )}

      {/* Patient tab */}
      {tab==="patient" && (
        <div>
          {pat ? (
            <div>
              <div style={{ display:"flex", gap:14, alignItems:"center",
                padding:"16px 18px", background:C.tf, borderRadius:14,
                border:`1px solid ${C.bo}`, marginBottom:16 }}>
                <img src={pat.img} alt={pat.name}
                  style={{ width:56, height:56, borderRadius:"50%", objectFit:"cover" }}/>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:800, fontSize:15, color:C.navy }}>{pat.name}</div>
                  <div style={{ fontSize:12, color:C.teal, fontWeight:600 }}>{pat.diagnosis}</div>
                  <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{pat.email} · {pat.phone}</div>
                </div>
                <Badge s={pat.status}/>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px" }}>
                <IF label="Age / DOB"    value={`${pat.age} yrs · ${pat.dob}`}/>
                <IF label="Blood Type"   value={<span style={{ fontWeight:700, color:C.teal }}>{pat.blood}</span>}/>
                <IF label="Ward / Room"  value={`${pat.ward} · ${pat.room}`}/>
                <IF label="Allergies"    value={<span style={{ color:pat.allergies&&pat.allergies!=="None"?C.re:C.gr, fontWeight:700 }}>{pat.allergies||"None"}</span>}/>
              </div>
              <div style={{ marginTop:16, display:"flex", justifyContent:"flex-end" }}>
                <Btn ch="Full Patient Record →" v="primary" sz="sm" onClick={()=>goTo("/patients")}/>
              </div>
            </div>
          ) : (
            <div style={{ textAlign:"center", padding:30, color:C.mu }}>Patient record not found.</div>
          )}
        </div>
      )}

      {/* Doctor tab */}
      {tab==="doctor" && (
        <div>
          {doc ? (
            <div>
              <div style={{ display:"flex", gap:14, alignItems:"center",
                padding:"16px 18px", background:C.tf, borderRadius:14,
                border:`1px solid ${C.bo}`, marginBottom:16 }}>
                <div style={{ position:"relative" }}>
                  <img src={doc.img} alt={doc.name}
                    style={{ width:56, height:56, borderRadius:"50%", objectFit:"cover" }}/>
                  <span style={{ position:"absolute", bottom:-2, right:-2, width:13, height:13,
                    borderRadius:"50%", border:"2px solid white",
                    background:doc.status==="Available"?C.gl:C.rl }}/>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:800, fontSize:15, color:C.navy }}>{doc.name}</div>
                  <div style={{ fontSize:12, color:C.teal, fontWeight:600 }}>{doc.spec}</div>
                  <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>⭐ {doc.rating}/5 · {doc.exp} yrs exp · {doc.shift}</div>
                </div>
                <Badge s={doc.status}/>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px" }}>
                <IF label="Department"   value={doc.dept}/>
                <IF label="Shift"        value={doc.shift}/>
                <IF label="Patients"     value={doc.pts}/>
                <IF label="Email"        value={doc.email}/>
              </div>
              <div style={{ marginTop:16, display:"flex", justifyContent:"flex-end" }}>
                <Btn ch="Full Doctor Profile →" v="primary" sz="sm" onClick={()=>goTo("/doctors")}/>
              </div>
            </div>
          ) : (
            <div style={{ textAlign:"center", padding:30, color:C.mu }}>Doctor record not found.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ── New / edit appointment form ────────────────────────────────
function ApptForm({ initial, onSave, onClose }) {
  const { docs, pats } = useC();
  const [f, setF] = useState({
    patientId:"", name:"", date:"", time:"09:00",
    doctorId:"", treatment:"", priority:"Normal",
    status:"Pending", notes:"",
    ...initial
  });
  const upd = (k,v) => setF(p=>({...p,[k]:v}));
  const doc = docs.find(d=>d.id===f.doctorId);
  const pat = pats.find(p=>p.id===f.patientId);

  const submit = () => {
    if(!f.name||!f.date||!f.doctorId||!f.treatment){alert("Fill all required fields."); return;}
    onSave({ ...f, doctor:doc?.name||"", patientId: pat?.id||"p_new" });
  };

  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Appointment Details</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Patient"   value={f.patientId} onChange={v=>{
          const p=pats.find(x=>x.id===v);
          upd("patientId",v); if(p) upd("name",p.name);
        }} opts={[{v:"",l:"Select patient…"},...pats.map(p=>({v:p.id,l:p.name}))]} req/>
        <FIn label="Date"      value={f.date}      onChange={v=>upd("date",v)}      type="date" req/>
        <FIn label="Time"      value={f.time}      onChange={v=>upd("time",v)}      type="time" req/>
        <FIn label="Doctor"    value={f.doctorId}  onChange={v=>upd("doctorId",v)}  opts={[{v:"",l:"Select doctor…"},...docs.map(d=>({v:d.id,l:`${d.name} (${d.spec})`}))]} req/>
        <FIn label="Treatment" value={f.treatment} onChange={v=>upd("treatment",v)} opts={["", ...TREATMENTS]} req/>
        <FIn label="Priority"  value={f.priority}  onChange={v=>upd("priority",v)}  opts={["Normal","High","Urgent"]}/>
        <FIn label="Status"    value={f.status}    onChange={v=>upd("status",v)}    opts={["Pending","Confirmed","Cancelled"]}/>
      </div>

      {/* Doctor + patient preview */}
      {(doc||pat) && (
        <div style={{ display:"grid", gridTemplateColumns:doc&&pat?"1fr 1fr":"1fr", gap:10, marginBottom:14 }}>
          {doc && (
            <div style={{ display:"flex", gap:10, alignItems:"center",
              padding:"11px 14px", background:C.tf, borderRadius:12, border:`1px solid ${C.bo}` }}>
              <img src={doc.img} alt={doc.name} style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover" }}/>
              <div>
                <div style={{ fontWeight:700, fontSize:12, color:C.navy }}>{doc.name}</div>
                <div style={{ fontSize:11, color:C.mu }}>{doc.spec} · {doc.shift}</div>
              </div>
              <Badge s={doc.status}/>
            </div>
          )}
          {pat && (
            <div style={{ display:"flex", gap:10, alignItems:"center",
              padding:"11px 14px", background:C.tf, borderRadius:12, border:`1px solid ${C.bo}` }}>
              <img src={pat.img} alt={pat.name} style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover" }}/>
              <div>
                <div style={{ fontWeight:700, fontSize:12, color:C.navy }}>{pat.name}</div>
                <div style={{ fontSize:11, color:C.mu }}>{pat.diagnosis} · <span style={{ fontWeight:700, color:C.teal }}>{pat.blood}</span></div>
              </div>
              <Badge s={pat.status}/>
            </div>
          )}
        </div>
      )}

      <FIn label="Clinical Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Relevant clinical notes or instructions…"/>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel"                   v="outline" onClick={onClose}/>
        <Btn ch={initial?.id?"💾 Update":"📅 Create Appointment"} v="primary" onClick={submit}/>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────
export default function Appointments() {
  const { appts, setAppts, toast } = useC();
  const navigate = useNavigate();

  const [search, setSrch]       = useState("");
  const [statusTab, setStatusTab] = useState("All");
  const [priorityFilter, setPrioFilter] = useState("All");
  const [sel, setSel]           = useState(null);
  const [showAdd, setShowAdd]   = useState(false);
  const [editAppt, setEditAppt] = useState(null);
  const [confirm, setConfirm]   = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [page, setPg]           = useState(1);
  const PER = 8;

  const STATUS_TABS = ["All","Confirmed","Pending","Cancelled"];
  const PRIORITIES  = ["All","Normal","High","Urgent"];

  const counts = useMemo(()=>Object.fromEntries(
    STATUS_TABS.map(t=>[t, t==="All"?appts.length:appts.filter(a=>a.status===t).length])
  ),[appts]);

  const filtered = useMemo(()=> appts.filter(a=>
    (statusTab==="All" || a.status===statusTab) &&
    (priorityFilter==="All" || a.priority===priorityFilter) &&
    [a.name, a.doctor, a.treatment, a.id].join(" ").toLowerCase().includes(search.toLowerCase())
  ),[appts,statusTab,priorityFilter,search]);

  const paged = filtered.slice((page-1)*PER, page*PER);

  const del = id => { setAppts(p=>p.filter(a=>a.id!==id)); toast("Appointment removed.","success"); setConfirm(null); setSel(null); };
  const updateStatus = (id,status) => {
    setAppts(p=>p.map(a=>a.id===id?{...a,status}:a));
    toast(`Status updated to ${status}.`,"success");
    setSel(prev=>prev?{...prev,status}:null);
  };
  const save = data => {
    if(data.id){ setAppts(p=>p.map(a=>a.id===data.id?data:a)); toast("Appointment updated.","success"); }
    else { setAppts(p=>[{...data, id:"a"+Date.now()},...p]); toast("Appointment created.","success"); }
    setShowAdd(false); setEditAppt(null);
  };

  const exportCSV = () => {
    const hdr = ["ID","Patient","Date","Time","Doctor","Treatment","Priority","Status"];
    const rows = appts.map(a=>[a.id,a.name,a.date,a.time,a.doctor,a.treatment,a.priority,a.status]);
    const csv  = [hdr,...rows].map(r=>r.join(",")).join("\n");
    const el = document.createElement("a");
    el.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv);
    el.download = "wellnest-appointments.csv"; el.click();
  };

  // Chart: appts per doctor
  const byDoc = useMemo(()=>{
    const map = {};
    appts.forEach(a=>{ map[a.doctor]=(map[a.doctor]||0)+1; });
    return Object.entries(map)
      .map(([name,count])=>({ name:name.replace("Dr. ","").split(" ")[0], count }))
      .sort((a,b)=>b.count-a.count).slice(0,6);
  },[appts]);

  // Chart: appts per day
  const byDate = useMemo(()=>{
    const map = {};
    appts.forEach(a=>{ map[a.date]=(map[a.date]||0)+1; });
    return Object.entries(map).sort().map(([d,v])=>({ d:d.slice(5),v }));
  },[appts]);

  const urgentAppts = appts.filter(a=>a.priority==="Urgent"&&a.status!=="Cancelled");

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Appointments</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {appts.length} total · {counts.Confirmed} confirmed · {counts.Pending} pending · {urgentAppts.length} urgent
          </p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn ch="📤 Export CSV"      v="outline" onClick={exportCSV}/>
          <Btn ch="📅 New Appointment" v="primary"  onClick={()=>{setEditAppt(null);setShowAdd(true);}}/>
        </div>
      </div>

      {/* ── Urgent banner ── */}
      {urgentAppts.length>0 && (
        <div style={{ background:C.rbg, border:`1.5px solid #f5b8b8`,
          borderRadius:14, padding:"12px 20px",
          display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:22 }}>🚨</span>
          <div>
            <div style={{ fontWeight:700, fontSize:13, color:C.re }}>Urgent Appointments Pending</div>
            <div style={{ fontSize:12, color:C.re, opacity:.8 }}>
              {urgentAppts.map(a=>`${a.name} — ${a.treatment} (${a.date})`).join(" · ")}
            </div>
          </div>
          <Btn ch="View Urgent →" v="danger" sz="sm" style={{ marginLeft:"auto" }}
            onClick={()=>{setPrioFilter("Urgent");setPg(1);}}/>
        </div>
      )}

      {/* ── Summary cards ── */}
      <div style={{ display:"flex", gap:12 }}>
        {[
          ["✅","Confirmed", counts.Confirmed, C.gr,   C.gbg],
          ["⏳","Pending",   counts.Pending,   C.am,   C.abg],
          ["❌","Cancelled", counts.Cancelled, C.re,   C.rbg],
          ["📊","Total",     counts.All,       C.teal, C.tb],
        ].map(([ic,l,v,c,bg])=>(
          <div key={l} onClick={()=>{setStatusTab(l==="Total"?"All":l);setPg(1);}}
            style={{ ...card, flex:1, padding:"14px 16px", cursor:"pointer",
              border:`1.5px solid ${statusTab===(l==="Total"?"All":l)?c:C.bo}`,
              transition:"all .2s" }}
            onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
            onMouseLeave={e=>e.currentTarget.style.boxShadow=C.sh}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{ic}</div>
              <div>
                <div style={{ fontWeight:800, fontSize:22, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts row ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Appointments by Doctor</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={byDoc} margin={{ top:5,right:5,bottom:5,left:-20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
              <XAxis dataKey="name" tick={{ fontSize:10, fill:C.mu }}/>
              <YAxis tick={{ fontSize:10, fill:C.mu }}/>
              <Tooltip contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
              <Bar dataKey="count" fill={C.teal} radius={[6,6,0,0]} name="Appointments"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Appointments by Date</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={byDate} margin={{ top:5,right:5,bottom:5,left:-20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
              <XAxis dataKey="d" tick={{ fontSize:10, fill:C.mu }}/>
              <YAxis tick={{ fontSize:10, fill:C.mu }}/>
              <Tooltip contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
              <Bar dataKey="v" fill={C.navy} radius={[6,6,0,0]} name="Count"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Table ── */}
      <div style={card}>
        {/* Toolbar */}
        <div style={{ display:"flex", gap:12, marginBottom:18, flexWrap:"wrap", alignItems:"center" }}>
          <Srch val={search} set={v=>{setSrch(v);setPg(1);}} ph="Search patient, doctor, treatment…" w={280}/>
          {/* Status pills */}
          <div style={{ display:"flex", background:C.tf, borderRadius:12, padding:4, gap:2, border:`1px solid ${C.bo}` }}>
            {STATUS_TABS.map(t=>(
              <button key={t} onClick={()=>{setStatusTab(t);setPg(1);}}
                style={{ padding:"6px 14px", borderRadius:9, border:"none",
                  cursor:"pointer", fontWeight:700, fontSize:12, fontFamily:"inherit",
                  background:statusTab===t?C.wh:"transparent",
                  color:statusTab===t?C.teal:C.mu,
                  boxShadow:statusTab===t?C.sh:"none", transition:"all .2s" }}>
                {t} <span style={{ fontSize:11, marginLeft:3, background:statusTab===t?C.tb:C.bo,
                  color:statusTab===t?C.teal:C.mu, borderRadius:20, padding:"1px 6px" }}>
                  {counts[t]}
                </span>
              </button>
            ))}
          </div>
          {/* Priority filter */}
          <div style={{ display:"flex", gap:5 }}>
            {PRIORITIES.map(p=>{
              const pc = PRIORITY_CFG[p]||{ c:C.teal, bg:C.tb };
              return (
                <button key={p} onClick={()=>{setPrioFilter(p);setPg(1);}}
                  style={{ padding:"6px 12px", borderRadius:20, fontSize:12,
                    border:`1.5px solid ${priorityFilter===p?pc.c:C.bo}`,
                    background:priorityFilter===p?pc.bg:C.wh,
                    color:priorityFilter===p?pc.c:C.sl,
                    fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
                  {p}
                </button>
              );
            })}
          </div>
          <Btn ch="📤 Export" v="outline" sz="sm" style={{ marginLeft:"auto" }} onClick={exportCSV}/>
        </div>

        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <TH cols={["Patient","Date","Time","Doctor","Treatment","Priority","Status","Actions"]}/>
            <tbody>
              {paged.map(a=>{
                const pc = PRIORITY_CFG[a.priority]||PRIORITY_CFG.Normal;
                return (
                  <tr key={a.id} onClick={()=>setSel(a)}
                    style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer", transition:"background .14s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=C.ow}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ fontWeight:700, color:C.navy }}>{a.name}</div>
                      <div style={{ fontSize:11, color:C.mu }}>ID: {a.id}</div>
                    </td>
                    <td style={{ padding:"12px 14px", color:C.sl }}>{a.date}</td>
                    <td style={{ padding:"12px 14px", color:C.navy, fontWeight:700 }}>{a.time}</td>
                    <td style={{ padding:"12px 14px", color:C.teal, fontWeight:600, fontSize:12 }}>{a.doctor}</td>
                    <td style={{ padding:"12px 14px", color:C.sl }}>{a.treatment}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <span style={{ fontSize:11, fontWeight:700, color:pc.c,
                        background:pc.bg, padding:"3px 9px", borderRadius:20 }}>
                        {a.priority==="Urgent"?"🚨 ":a.priority==="High"?"⚠️ ":""}{a.priority}
                      </span>
                    </td>
                    <td style={{ padding:"12px 14px" }}><Badge s={a.status}/></td>
                    <td style={{ padding:"12px 14px" }} onClick={e=>e.stopPropagation()}>
                      <div style={{ display:"flex", gap:5 }}>
                        <Btn ch="View"  v="ghost"  sz="sm" onClick={()=>setSel(a)}/>
                        <Btn ch="✕"     v="danger" sz="sm" onClick={()=>setConfirm({id:a.id,name:a.name})}/>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0 && (
                <tr><td colSpan={8} style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                  <div style={{ fontSize:34, marginBottom:8 }}>📅</div>
                  <div style={{ fontWeight:700 }}>No appointments found</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg}/>
      </div>

      {/* ── Modals ── */}
      {sel && (
        <Modal title="Appointment Details"
          sub={`${sel.id} · ${sel.treatment}`}
          onClose={()=>setSel(null)} width={680}>
          <ApptDetail
            appt={sel}
            onClose={()=>setSel(null)}
            onUpdateStatus={updateStatus}
            onDelete={id=>setConfirm({id,name:sel.name})}
            goTo={path=>{setSel(null);navigate(path);}}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal title={editAppt?"Edit Appointment":"New Appointment"}
          sub={editAppt?`Editing: ${editAppt.treatment}`:"Fill in the appointment details"}
          onClose={()=>{setShowAdd(false);setEditAppt(null);}} width={640}>
          <ApptForm initial={editAppt||{}} onSave={save} onClose={()=>{setShowAdd(false);setEditAppt(null);}}/>
        </Modal>
      )}
      {confirm && (
        <Confirm title="Delete Appointment"
          msg={`Remove appointment for ${confirm.name}? This cannot be undone.`}
          onOk={()=>del(confirm.id)} onCancel={()=>setConfirm(null)}/>
      )}
    </div>
  );
}
