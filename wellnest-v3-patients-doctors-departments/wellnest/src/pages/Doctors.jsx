import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, TH, Av, FIn, PBar } from "../components";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

// ── Per-doctor review timeline ─────────────────────────────────
const DOC_TIMELINE = {
  d1: [
    { t:"2028-07-20 11:00", icon:"🩺", ev:"Routine check-up with Caren G. Simpson",   tag:"Consultation" },
    { t:"2028-07-20 09:00", icon:"💊", ev:"Updated medication for Lea Rousseau",        tag:"Prescription" },
    { t:"2028-07-18 10:00", icon:"📋", ev:"Updated patient notes — hypertension ward",  tag:"Notes"        },
    { t:"2028-07-17 08:30", icon:"🏥", ev:"On-call shift completed — 12 hrs",          tag:"Shift"        },
  ],
  d2: [
    { t:"2028-07-20 10:30", icon:"🦴", ev:"Edgar Warrow X-ray review",                 tag:"Consultation" },
    { t:"2028-07-19 14:00", icon:"⚕️",  ev:"Knee reconstruction consultation",          tag:"Surgery"      },
    { t:"2028-07-18 09:00", icon:"📋", ev:"Physiotherapy plan updated for patient p2",  tag:"Notes"        },
  ],
  d3: [
    { t:"2028-07-20 12:00", icon:"❤️",  ev:"Ocean Lupre cardiac monitoring reviewed",   tag:"Critical"     },
    { t:"2028-07-20 10:00", icon:"🩺", ev:"ECG analysis — Omar Ali post-stent",        tag:"Consultation" },
    { t:"2028-07-19 11:00", icon:"📋", ev:"Added cardiology notes for p8",             tag:"Notes"        },
  ],
  d4: [
    { t:"2028-07-20 11:00", icon:"👶", ev:"Shane Riddick nebuliser therapy reviewed",  tag:"Consultation" },
    { t:"2028-07-21 08:00", icon:"⚕️",  ev:"Pre-op eval — Camila Alvarez",             tag:"Surgery"      },
    { t:"2028-07-19 15:00", icon:"📋", ev:"Pediatric ward rounds completed",           tag:"Rounds"       },
  ],
  d5: [
    { t:"2028-07-20 14:00", icon:"🔬", ev:"Eczema flare-up treated — Queen Lawnston",  tag:"Consultation" },
    { t:"2028-07-19 10:00", icon:"💊", ev:"Prescribed Betamethasone cream",            tag:"Prescription" },
  ],
  d6: [
    { t:"2028-07-21 09:30", icon:"🧠", ev:"Felix Mueller post-discharge follow-up",    tag:"Consultation" },
    { t:"2028-07-20 16:00", icon:"📋", ev:"New referral evaluated — Mikhail Morozov",  tag:"Notes"        },
  ],
  d7: [
    { t:"2028-07-20 15:00", icon:"👁️", ev:"IOP test completed — Thabo van Rooyen",    tag:"Consultation" },
    { t:"2028-07-19 14:00", icon:"💊", ev:"Timolol drops dose adjusted",              tag:"Prescription" },
  ],
  d8: [
    { t:"2028-07-19 11:00", icon:"🎗️", ev:"Oncology treatment plan reviewed",          tag:"Consultation" },
    { t:"2028-07-18 09:00", icon:"📋", ev:"Chemo schedule updated for patient",        tag:"Notes"        },
  ],
};

// ── Per-doctor performance metrics (radar) ─────────────────────
const DOC_RADAR = {
  d1: [{ s:"Patients",70},{ s:"Rating",98},{ s:"Attendance",90},{ s:"Reviews",85},{ s:"Procedures",60}],
  d2: [{ s:"Patients",49},{ s:"Rating",94},{ s:"Attendance",85},{ s:"Reviews",80},{ s:"Procedures",70}],
  d3: [{ s:"Patients",100},{ s:"Rating",96},{ s:"Attendance",95},{ s:"Reviews",90},{ s:"Procedures",88}],
  d4: [{ s:"Patients",84},{ s:"Rating",92},{ s:"Attendance",88},{ s:"Reviews",78},{ s:"Procedures",65}],
  d5: [{ s:"Patients",42},{ s:"Rating",90},{ s:"Attendance",80},{ s:"Reviews",75},{ s:"Procedures",50}],
  d6: [{ s:"Patients",64},{ s:"Rating",98},{ s:"Attendance",92},{ s:"Reviews",88},{ s:"Procedures",75}],
  d7: [{ s:"Patients",32},{ s:"Rating",88},{ s:"Attendance",85},{ s:"Reviews",70},{ s:"Procedures",45}],
  d8: [{ s:"Patients",28},{ s:"Rating",96},{ s:"Attendance",90},{ s:"Reviews",82},{ s:"Procedures",58}],
};

// ── Monthly patient volume per doctor ──────────────────────────
const DOC_VOLUME = {
  d1: [{ m:"Mar",v:18},{ m:"Apr",v:22},{ m:"May",v:20},{ m:"Jun",v:25},{ m:"Jul",v:19}],
  d2: [{ m:"Mar",v:12},{ m:"Apr",v:15},{ m:"May",v:14},{ m:"Jun",v:18},{ m:"Jul",v:10}],
  d3: [{ m:"Mar",v:24},{ m:"Apr",v:28},{ m:"May",v:30},{ m:"Jun",v:26},{ m:"Jul",v:22}],
  d4: [{ m:"Mar",v:20},{ m:"Apr",v:22},{ m:"May",v:24},{ m:"Jun",v:28},{ m:"Jul",v:18}],
  d5: [{ m:"Mar",v:10},{ m:"Apr",v:12},{ m:"May",v:11},{ m:"Jun",v:14},{ m:"Jul",v:9}],
  d6: [{ m:"Mar",v:16},{ m:"Apr",v:18},{ m:"May",v:20},{ m:"Jun",v:22},{ m:"Jul",v:14}],
  d7: [{ m:"Mar",v:8}, { m:"Apr",v:10},{ m:"May",v:9}, { m:"Jun",v:12},{ m:"Jul",v:7}],
  d8: [{ m:"Mar",v:7}, { m:"Apr",v:9}, { m:"May",v:8}, { m:"Jun",v:11},{ m:"Jul",v:6}],
};

const TAG_C = {
  Consultation:{ bg:C.tb,       c:C.teal },
  Prescription:{ bg:"#ede9fe",  c:"#5b21b6" },
  Notes:       { bg:C.abg,      c:C.am   },
  Shift:       { bg:"#eceff1",  c:C.sl   },
  Surgery:     { bg:C.bbg,      c:C.bl   },
  Critical:    { bg:C.rbg,      c:C.re   },
  Rounds:      { bg:C.gbg,      c:C.gr   },
};

const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const SPECS = ["General Medicine","Orthopedics","Cardiology","Pediatrics","Dermatology","Neurology","Ophthalmology","Oncology","Emergency"];

// ── Star rating visual ─────────────────────────────────────────
function Stars({ v }) {
  return (
    <span style={{ fontSize: 12, color: "#f59e0b", letterSpacing: -1 }}>
      {"★".repeat(Math.floor(v))}{"☆".repeat(5 - Math.floor(v))}
      <span style={{ color: C.mu, fontSize: 11, marginLeft: 4 }}>{v}</span>
    </span>
  );
}

// ── Doctor detail modal ────────────────────────────────────────
function DocDetail({ doc, onEdit, onToggle, onClose, goTo }) {
  const { appts, pats } = useC();
  const [tab, setTab] = useState("overview");

  const docAppts  = appts.filter(a => a.doctorId === doc.id);
  const docPats   = pats.filter(p => p.doctorId === doc.id);
  const radar     = DOC_RADAR[doc.id]   || DOC_RADAR.d1;
  const volume    = DOC_VOLUME[doc.id]  || DOC_VOLUME.d1;
  const timeline  = DOC_TIMELINE[doc.id]|| [];

  const TABS = ["overview","patients","appointments","analytics","timeline"];

  const upcomingAppts  = docAppts.filter(a => a.status !== "Cancelled").slice(0, 5);
  const confirmedCount = docAppts.filter(a => a.status === "Confirmed").length;
  const pendingCount   = docAppts.filter(a => a.status === "Pending").length;

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display:"flex", gap:20, alignItems:"flex-start",
        paddingBottom:20, borderBottom:`1px solid ${C.bo}`, marginBottom:20 }}>
        <div style={{ position:"relative" }}>
          <Av src={doc.img} name={doc.name} size={92}/>
          <span style={{ position:"absolute", bottom:4, right:4, width:16, height:16,
            borderRadius:"50%", border:"3px solid white",
            background: doc.status==="Available"?C.gl:C.rl }}/>
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:21, color:C.navy, marginBottom:3 }}>{doc.name}</div>
          <div style={{ color:C.teal, fontWeight:700, fontSize:14, marginBottom:8 }}>{doc.spec} · {doc.dept}</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:8 }}>
            <Badge s={doc.status} sz="md"/>
            <span style={{ padding:"4px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:C.tb, color:C.teal }}>🏅 {doc.exp} yrs exp</span>
            <span style={{ padding:"4px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:"#fff8e6", color:C.am }}>⭐ {doc.rating}/5</span>
            <span style={{ padding:"4px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:C.gbg, color:C.gr }}>👥 {doc.pts} patients</span>
          </div>
          <div style={{ fontSize:12, color:C.mu }}>{doc.email} · {doc.phone}</div>
          <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>🕐 Shift: {doc.shift}</div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
          <Btn ch="✏️ Edit"  v="outline" sz="sm" onClick={onEdit}/>
          <Btn ch={doc.status==="Available"?"🔴 Mark Off":"🟢 Mark On"} v="ghost" sz="sm" onClick={onToggle}/>
          <Btn ch="📅 Schedule" v="primary" sz="sm" onClick={()=>goTo("/schedule")}/>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.bo}`, marginBottom:20 }}>
        {TABS.map(t => {
          const labels = { overview:"👤 Overview", patients:"🧑‍⚕️ Patients",
                           appointments:"📅 Appointments", analytics:"📊 Analytics", timeline:"📋 Timeline" };
          return (
            <button key={t} onClick={()=>setTab(t)} style={{ padding:"9px 16px", border:"none",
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

      {/* ── OVERVIEW ── */}
      {tab==="overview" && (
        <div>
          {/* Bio */}
          <div style={{ background:C.tf, borderRadius:14, padding:"14px 18px",
            marginBottom:18, border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:10.5, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:8 }}>Professional Bio</div>
            <div style={{ fontSize:13, color:C.navy, lineHeight:1.8 }}>{doc.bio}</div>
          </div>
          {/* Key metrics */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:18 }}>
            {[["Total Patients", doc.pts,           "👥", C.teal, C.tb],
              ["Experience",     doc.exp+" years",  "🏅", C.navy, C.bbg],
              ["Rating",         `${doc.rating}/5`, "⭐", C.am,   C.abg],
              ["Dept Appts",     docAppts.length,   "📅", C.gr,   C.gbg],
              ["Confirmed",      confirmedCount,    "✅", C.gr,   C.gbg],
              ["Pending",        pendingCount,      "⏳", C.am,   C.abg],
            ].map(([l,v,ic,c,bg])=>(
              <div key={l} style={{ background:bg, borderRadius:12, padding:"12px 14px",
                border:`1px solid ${c}22`, textAlign:"center" }}>
                <div style={{ fontSize:22, marginBottom:4 }}>{ic}</div>
                <div style={{ fontWeight:800, fontSize:18, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
          {/* Weekly schedule */}
          <div>
            <div style={{ fontSize:10.5, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Weekly Schedule</div>
            <div style={{ display:"flex", gap:6 }}>
              {DAYS.map(d=>{
                const on = doc.sch?.[d];
                return (
                  <div key={d} style={{ flex:1, textAlign:"center", padding:"10px 4px",
                    borderRadius:12, background:on?C.teal:C.tf,
                    border:`1.5px solid ${on?C.teal:C.bo}`, transition:"all .2s" }}>
                    <div style={{ fontSize:10, fontWeight:700, color:on?"#fff":C.mu, marginBottom:3 }}>{d}</div>
                    <div style={{ fontSize:9, color:on?"rgba(255,255,255,.8)":C.gh }}>
                      {on?doc.shift.split("–")[0]:"Off"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── PATIENTS ── */}
      {tab==="patients" && (
        <div>
          {docPats.length===0
            ? (<div style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                <div style={{ fontSize:36, marginBottom:10 }}>👥</div>
                <div style={{ fontWeight:700 }}>No patients assigned</div>
              </div>)
            : docPats.map(p=>(
              <div key={p.id}
                onClick={()=>goTo("/patients")}
                style={{ display:"flex", gap:12, padding:"13px 16px",
                  borderRadius:13, border:`1px solid ${C.bo}`, marginBottom:10,
                  alignItems:"center", background:C.ow, cursor:"pointer",
                  transition:"box-shadow .2s" }}
                onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
                onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                <Av src={p.img} name={p.name} size={44}/>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{p.name}</div>
                  <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>
                    {p.diagnosis} · {p.ward!=="—"?`${p.ward} · ${p.room}`:"Outpatient"}
                  </div>
                </div>
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <span style={{ background:C.tb, color:C.teal, padding:"2px 8px",
                    borderRadius:8, fontWeight:700, fontSize:11 }}>{p.blood}</span>
                  <Badge s={p.status}/>
                </div>
              </div>
            ))
          }
          {docPats.length > 0 && (
            <div style={{ marginTop:10, display:"flex", justifyContent:"flex-end" }}>
              <Btn ch="All Patients →" v="ghost" sz="sm" onClick={()=>goTo("/patients")}/>
            </div>
          )}
        </div>
      )}

      {/* ── APPOINTMENTS ── */}
      {tab==="appointments" && (
        <div>
          {/* Summary row */}
          <div style={{ display:"flex", gap:10, marginBottom:16 }}>
            {[["Total",docAppts.length,C.navy,C.tb],
              ["Confirmed",confirmedCount,C.gr,C.gbg],
              ["Pending",pendingCount,C.am,C.abg],
              ["Cancelled",docAppts.filter(a=>a.status==="Cancelled").length,C.sl,"#eceff1"]
            ].map(([l,v,c,bg])=>(
              <div key={l} style={{ flex:1, background:bg, borderRadius:12,
                padding:"10px 12px", border:`1px solid ${c}22` }}>
                <div style={{ fontWeight:800, fontSize:18, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
          {upcomingAppts.length===0
            ? <div style={{ textAlign:"center", padding:30, color:C.mu }}>No upcoming appointments.</div>
            : upcomingAppts.map(a=>(
              <div key={a.id} style={{ display:"flex", gap:12, padding:"12px 14px",
                borderRadius:13, border:`1px solid ${C.bo}`, marginBottom:9,
                alignItems:"center", background:C.ow }}>
                <div style={{ width:42, height:42, borderRadius:12, flexShrink:0,
                  background:a.status==="Confirmed"?C.gbg:C.abg,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📅</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{a.name}</div>
                  <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>{a.date} · {a.time} · {a.treatment}</div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <Badge s={a.priority}/>
                  <Badge s={a.status}/>
                </div>
              </div>
            ))
          }
          <div style={{ marginTop:12, display:"flex", justifyContent:"flex-end" }}>
            <Btn ch="All Appointments →" v="ghost" sz="sm" onClick={()=>goTo("/appointments")}/>
          </div>
        </div>
      )}

      {/* ── ANALYTICS ── */}
      {tab==="analytics" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            {/* Radar */}
            <div style={{ background:C.tf, borderRadius:14, padding:"14px 16px", border:`1px solid ${C.bo}` }}>
              <div style={{ fontSize:11, fontWeight:700, color:C.mu,
                textTransform:"uppercase", letterSpacing:.8, marginBottom:12 }}>Performance Radar</div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radar} margin={{ top:5,right:20,bottom:5,left:20 }}>
                  <PolarGrid stroke={C.bo}/>
                  <PolarAngleAxis dataKey="s" tick={{ fontSize:10, fill:C.mu }}/>
                  <Radar name={doc.name} dataKey="v" stroke={C.teal} fill={C.teal} fillOpacity={0.25}/>
                </RadarChart>
              </ResponsiveContainer>
            </div>
            {/* Volume bar */}
            <div style={{ background:C.tf, borderRadius:14, padding:"14px 16px", border:`1px solid ${C.bo}` }}>
              <div style={{ fontSize:11, fontWeight:700, color:C.mu,
                textTransform:"uppercase", letterSpacing:.8, marginBottom:12 }}>Monthly Patient Volume</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={volume} margin={{ top:5,right:5,bottom:5,left:-20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
                  <XAxis dataKey="m" tick={{ fontSize:10, fill:C.mu }}/>
                  <YAxis tick={{ fontSize:10, fill:C.mu }}/>
                  <Tooltip contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
                  <Bar dataKey="v" fill={C.teal} radius={[6,6,0,0]} name="Patients"/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Skill bars */}
          <div style={{ background:C.tf, borderRadius:14, padding:"16px 18px",
            marginTop:14, border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:14 }}>Competency Overview</div>
            {[
              ["Patient Load",       Math.round((doc.pts/210)*100)],
              ["Experience Level",   Math.round((doc.exp/15)*100)],
              ["Rating Score",       Math.round((doc.rating/5)*100)],
              ["Appointment Confirm Rate", docAppts.length>0?Math.round((confirmedCount/docAppts.length)*100):0],
            ].map(([l,pct])=>(
              <div key={l} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12,
                  fontWeight:600, color:C.navy, marginBottom:5 }}>
                  <span>{l}</span><span style={{ color:C.teal }}>{pct}%</span>
                </div>
                <div style={{ height:8, borderRadius:4, background:C.bo, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${pct}%`, borderRadius:4,
                    background:`linear-gradient(90deg,${C.teal},${C.td})`, transition:"width 1s" }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TIMELINE ── */}
      {tab==="timeline" && (
        <div style={{ position:"relative", paddingLeft:28 }}>
          <div style={{ position:"absolute", left:11, top:0, bottom:0, width:2, background:C.bo }}/>
          {timeline.length===0
            ? <div style={{ textAlign:"center", padding:30, color:C.mu }}>No recent activity.</div>
            : timeline.map((ev,i)=>{
              const tc = TAG_C[ev.tag]||{ bg:C.tb, c:C.teal };
              return (
                <div key={i} style={{ position:"relative", marginBottom:16 }}>
                  <div style={{ position:"absolute", left:-17, top:10, width:12, height:12,
                    borderRadius:"50%", background:tc.c, border:"2px solid white",
                    boxShadow:`0 0 0 2px ${tc.c}40` }}/>
                  <div style={{ background:C.ow, borderRadius:13, padding:"12px 16px",
                    border:`1px solid ${C.bo}`, transition:"box-shadow .2s" }}
                    onMouseEnter={e=>e.currentTarget.style.boxShadow=C.sh}
                    onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:3 }}>
                      <span style={{ fontSize:18 }}>{ev.icon}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:C.navy, flex:1 }}>{ev.ev}</span>
                      <span style={{ fontSize:10, fontWeight:700, padding:"2px 8px",
                        borderRadius:20, background:tc.bg, color:tc.c }}>{ev.tag}</span>
                    </div>
                    <div style={{ fontSize:11, color:C.mu, marginLeft:28 }}>{ev.t}</div>
                  </div>
                </div>
              );
            })
          }
        </div>
      )}
    </div>
  );
}

// ── Doctor form ────────────────────────────────────────────────
function DocForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({
    name:"", spec:"General Medicine", dept:"General Medicine",
    shift:"09:00–17:00", status:"Available", phone:"", email:"",
    exp:0, rating:4.5, bio:"", img:"",
    sch:{ Mon:true, Tue:true, Wed:true, Thu:true, Fri:true, Sat:false, Sun:false },
    ...initial
  });
  const upd = (k,v) => setF(p=>({...p,[k]:v}));
  const toggleDay = d => setF(p=>({...p, sch:{...p.sch,[d]:!p.sch?.[d]}}));

  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Doctor Information</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Full Name"        value={f.name}           onChange={v=>upd("name",v)}           req/>
        <FIn label="Specialty"        value={f.spec}           onChange={v=>upd("spec",v)}           opts={SPECS}/>
        <FIn label="Department"       value={f.dept}           onChange={v=>upd("dept",v)}/>
        <FIn label="Shift Hours"      value={f.shift}          onChange={v=>upd("shift",v)}          placeholder="e.g. 09:00–17:00"/>
        <FIn label="Phone"            value={f.phone}          onChange={v=>upd("phone",v)}/>
        <FIn label="Email"            value={f.email}          onChange={v=>upd("email",v)}          type="email"/>
        <FIn label="Experience (yrs)" value={String(f.exp)}    onChange={v=>upd("exp",Number(v))}   type="number"/>
        <FIn label="Rating (/5)"      value={String(f.rating)} onChange={v=>upd("rating",Number(v))}type="number" helper="Between 1.0 and 5.0"/>
        <FIn label="Status"           value={f.status}         onChange={v=>upd("status",v)}         opts={["Available","Unavailable"]}/>
        <FIn label="Photo URL"        value={f.img||""}        onChange={v=>upd("img",v)}            placeholder="https://…"/>
      </div>
      <FIn label="Professional Bio" value={f.bio||""} onChange={v=>upd("bio",v)} ta placeholder="Professional biography and specialisations…"/>

      {/* Working days */}
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase",
          letterSpacing:.8, marginBottom:10 }}>Working Days</div>
        <div style={{ display:"flex", gap:6 }}>
          {DAYS.map(d=>{
            const on = f.sch?.[d];
            return (
              <button key={d} onClick={()=>toggleDay(d)}
                style={{ flex:1, padding:"8px 4px", borderRadius:10, cursor:"pointer",
                  border:`1.5px solid ${on?C.teal:C.bo}`,
                  background:on?C.teal:C.wh, color:on?"#fff":C.sl,
                  fontWeight:700, fontSize:12, fontFamily:"inherit", transition:"all .15s" }}>
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose}/>
        <Btn ch={initial?.id?"💾 Save Changes":"➕ Add Doctor"} v="primary" onClick={()=>onSave(f)}/>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────
export default function Doctors() {
  const { docs, setDocs, appts, toast } = useC();
  const navigate = useNavigate();

  const [search, setSrch]     = useState("");
  const [specFilter, setSpec] = useState("All");
  const [statusFilter, setStat] = useState("All");
  const [view, setView]       = useState("grid");
  const [sel, setSel]         = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editDoc, setEditDoc] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const allSpecs = ["All", ...new Set(docs.map(d => d.spec))];

  const filtered = useMemo(() => docs.filter(d =>
    (specFilter==="All" || d.spec===specFilter) &&
    (statusFilter==="All" || d.status===statusFilter) &&
    [d.name, d.spec, d.dept, d.email].join(" ").toLowerCase().includes(search.toLowerCase())
  ), [docs, specFilter, statusFilter, search]);

  const save = data => {
    if(data.id){ setDocs(p=>p.map(d=>d.id===data.id?data:d)); toast("Doctor profile updated.","success"); }
    else { setDocs(p=>[{...data, id:"d"+Date.now(), pts:0},...p]); toast("Doctor added.","success"); }
    setShowForm(false); setEditDoc(null);
  };

  const toggleStatus = id => {
    setDocs(p=>p.map(d=>d.id===id?{...d,status:d.status==="Available"?"Unavailable":"Available"}:d));
    toast("Status updated.","success");
    setSel(prev=>prev?{...prev,status:prev.status==="Available"?"Unavailable":"Available"}:null);
  };

  const exportCSV = () => {
    const hdr = ["Name","Specialty","Department","Shift","Patients","Experience","Rating","Status","Email","Phone"];
    const rows = docs.map(d=>[d.name,d.spec,d.dept,d.shift,d.pts,d.exp+"yrs",d.rating,d.status,d.email,d.phone]);
    const csv  = [hdr,...rows].map(r=>r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv);
    a.download = "wellnest-doctors.csv"; a.click();
  };

  const available   = docs.filter(d=>d.status==="Available").length;
  const unavailable = docs.filter(d=>d.status==="Unavailable").length;
  const totalAppts  = appts.length;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Doctors</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {available} available · {unavailable} off-duty · {docs.length} total staff
          </p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn ch="📤 Export CSV" v="outline" onClick={exportCSV}/>
          <Btn ch="➕ Add Doctor" v="primary" onClick={()=>{setEditDoc(null);setShowForm(true);}}/>
        </div>
      </div>

      {/* ── Stats tiles ── */}
      <div style={{ display:"flex", gap:12 }}>
        {[
          { l:"Total Doctors",   v:docs.length,   c:C.navy, bg:C.tb,   ic:"👨‍⚕️" },
          { l:"Available Now",   v:available,      c:C.gr,   bg:C.gbg,  ic:"🟢" },
          { l:"Off Duty",        v:unavailable,    c:C.re,   bg:C.rbg,  ic:"🔴" },
          { l:"Avg Rating",      v:(docs.reduce((s,d)=>s+d.rating,0)/docs.length).toFixed(1)+"⭐", c:C.am, bg:C.abg, ic:"🏆"},
          { l:"Total Appts",     v:totalAppts,     c:C.teal, bg:C.tf,   ic:"📅" },
        ].map(s=>(
          <div key={s.l} style={{ ...card, flex:1, padding:"14px 16px", borderTop:`4px solid ${s.c}` }}
            onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
            onMouseLeave={e=>e.currentTarget.style.boxShadow=C.sh}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:s.bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{s.ic}</div>
              <div>
                <div style={{ fontWeight:800, fontSize:22, color:s.c, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{s.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div style={{ display:"flex", gap:12, alignItems:"center", flexWrap:"wrap" }}>
        <Srch val={search} set={setSrch} ph="Search by name, specialty, department…" w={280}/>
        {/* Specialty filter */}
        <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
          {allSpecs.map(s=>(
            <button key={s} onClick={()=>setSpec(s)}
              style={{ padding:"6px 12px", borderRadius:20,
                border:`1.5px solid ${specFilter===s?C.teal:C.bo}`,
                background:specFilter===s?C.teal:C.wh,
                color:specFilter===s?"#fff":C.sl,
                fontWeight:600, fontSize:11.5, cursor:"pointer", fontFamily:"inherit" }}>
              {s}
            </button>
          ))}
        </div>
        {/* Status filter */}
        <div style={{ display:"flex", gap:5 }}>
          {["All","Available","Unavailable"].map(s=>(
            <button key={s} onClick={()=>setStat(s)}
              style={{ padding:"6px 12px", borderRadius:20,
                border:`1.5px solid ${statusFilter===s?C.navy:C.bo}`,
                background:statusFilter===s?C.navy:C.wh,
                color:statusFilter===s?"#fff":C.sl,
                fontWeight:600, fontSize:11.5, cursor:"pointer", fontFamily:"inherit" }}>
              {s==="Available"?"🟢 "+s : s==="Unavailable"?"🔴 "+s : s}
            </button>
          ))}
        </div>
        {/* View toggle */}
        <div style={{ marginLeft:"auto", display:"flex", gap:6 }}>
          {[["grid","⊞"],["list","☰"]].map(([v,ic])=>(
            <button key={v} onClick={()=>setView(v)}
              style={{ width:38, height:38, borderRadius:10,
                border:`1.5px solid ${view===v?C.teal:C.bo}`,
                background:view===v?C.teal:C.wh,
                color:view===v?"#fff":C.sl,
                cursor:"pointer", fontSize:16, fontFamily:"inherit" }}>{ic}</button>
          ))}
        </div>
      </div>

      {/* ── GRID ── */}
      {view==="grid" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:16 }}>
          {filtered.map(doc => {
            const docApptCount = appts.filter(a=>a.doctorId===doc.id).length;
            return (
              <div key={doc.id} onClick={()=>setSel(doc)}
                style={{ ...card, cursor:"pointer", transition:"all .22s", position:"relative",
                  borderTop:`3px solid ${doc.status==="Available"?C.teal:C.gh}` }}
                onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow=C.shm; }}
                onMouseLeave={e=>{ e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=C.sh; }}>
                {/* Status dot */}
                <div style={{ position:"absolute", top:14, right:14 }}>
                  <span style={{ width:11, height:11, borderRadius:"50%", display:"inline-block",
                    background:doc.status==="Available"?C.gl:C.rl,
                    boxShadow:`0 0 0 3px ${doc.status==="Available"?C.gbg:C.rbg}` }}/>
                </div>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
                  textAlign:"center", paddingTop:8 }}>
                  <Av src={doc.img} name={doc.name} size={76}/>
                  <div style={{ fontWeight:800, fontSize:15, color:C.navy,
                    marginBottom:2, marginTop:14 }}>{doc.name}</div>
                  <div style={{ fontSize:12, color:C.teal, fontWeight:700,
                    marginBottom:8 }}>{doc.spec}</div>
                  <Stars v={doc.rating}/>
                  <div style={{ display:"flex", gap:12, fontSize:12, color:C.mu,
                    marginTop:10, marginBottom:12 }}>
                    <span title="Patients">👥 {doc.pts}</span>
                    <span title="Experience">🏅 {doc.exp}y</span>
                    <span title="Appointments">📅 {docApptCount}</span>
                  </div>
                  <Badge s={doc.status}/>
                  <div style={{ display:"flex", gap:6, marginTop:14, width:"100%" }}>
                    <Btn ch="View"  v="ghost"   sz="sm" style={{ flex:1 }}
                      onClick={e=>{e.stopPropagation();setSel(doc);}}/>
                    <Btn ch="Edit"  v="outline" sz="sm" style={{ flex:1 }}
                      onClick={e=>{e.stopPropagation();setEditDoc(doc);setShowForm(true);}}/>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length===0 && (
            <div style={{ gridColumn:"1/-1", textAlign:"center", padding:"40px 20px", color:C.mu }}>
              <div style={{ fontSize:36, marginBottom:10 }}>🔍</div>
              <div style={{ fontWeight:700 }}>No doctors match your search</div>
            </div>
          )}
        </div>
      )}

      {/* ── LIST ── */}
      {view==="list" && (
        <div style={card}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <TH cols={["Doctor","Specialty","Department","Shift","Patients","Exp.","Rating","Appts","Status",""]}/>
              <tbody>
                {filtered.map(doc=>{
                  const docApptCount = appts.filter(a=>a.doctorId===doc.id).length;
                  return (
                    <tr key={doc.id} onClick={()=>setSel(doc)}
                      style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer", transition:"background .14s" }}
                      onMouseEnter={e=>e.currentTarget.style.background=C.ow}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <td style={{ padding:"12px 14px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <div style={{ position:"relative" }}>
                            <Av src={doc.img} name={doc.name} size={40}/>
                            <span style={{ position:"absolute", bottom:-1, right:-1, width:10,
                              height:10, borderRadius:"50%", border:"2px solid white",
                              background:doc.status==="Available"?C.gl:C.rl }}/>
                          </div>
                          <div>
                            <div style={{ fontWeight:700, color:C.navy }}>{doc.name}</div>
                            <div style={{ fontSize:11, color:C.mu }}>{doc.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding:"12px 14px", color:C.teal, fontWeight:700, fontSize:12 }}>{doc.spec}</td>
                      <td style={{ padding:"12px 14px", color:C.sl, fontSize:12 }}>{doc.dept}</td>
                      <td style={{ padding:"12px 14px", color:C.sl, fontSize:12 }}>{doc.shift}</td>
                      <td style={{ padding:"12px 14px", color:C.sl }}>{doc.pts}</td>
                      <td style={{ padding:"12px 14px", color:C.sl }}>{doc.exp}y</td>
                      <td style={{ padding:"12px 14px" }}><Stars v={doc.rating}/></td>
                      <td style={{ padding:"12px 14px" }}>
                        <span style={{ fontWeight:700, color:C.teal }}>{docApptCount}</span>
                      </td>
                      <td style={{ padding:"12px 14px" }}><Badge s={doc.status}/></td>
                      <td style={{ padding:"12px 14px" }} onClick={e=>e.stopPropagation()}>
                        <div style={{ display:"flex", gap:5 }}>
                          <Btn ch="View" v="ghost"   sz="sm" onClick={()=>setSel(doc)}/>
                          <Btn ch="Edit" v="outline" sz="sm" onClick={()=>{setEditDoc(doc);setShowForm(true);}}/>
                          <Btn ch={doc.status==="Available"?"Off":"On"} v="ghost" sz="sm"
                            onClick={()=>toggleStatus(doc.id)}/>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length===0 && (
                  <tr><td colSpan={10} style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                    No doctors found.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MODALS ── */}
      {sel && (
        <Modal title="Doctor Profile" sub={`${sel.spec} · ${sel.dept}`}
          onClose={()=>setSel(null)} width={740}>
          <DocDetail
            doc={sel}
            onEdit={()=>{setEditDoc(sel);setShowForm(true);setSel(null);}}
            onToggle={()=>toggleStatus(sel.id)}
            onClose={()=>setSel(null)}
            goTo={path=>{setSel(null);navigate(path);}}
          />
        </Modal>
      )}
      {showForm && (
        <Modal title={editDoc?"Edit Doctor Profile":"Add New Doctor"}
          sub={editDoc?`Editing: ${editDoc.name}`:"Enter doctor details below"}
          onClose={()=>{setShowForm(false);setEditDoc(null);}} width={700}>
          <DocForm initial={editDoc||{}} onSave={save} onClose={()=>{setShowForm(false);setEditDoc(null);}}/>
        </Modal>
      )}
    </div>
  );
}
