import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card, DEPTS, DEPT_ICONS } from "../shared";
import { useC } from "../shared";
import { Btn, Modal, IF, PBar, Srch, Badge } from "../components";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, RadialBarChart, RadialBar, Legend,
  PieChart, Pie, Cell,
} from "recharts";

// ── Dept-level activity timeline ───────────────────────────────
const DEPT_TIMELINE = {
  dept1:[
    { t:"2028-07-20 09:00", icon:"🩺", ev:"Morning ward rounds completed",         tag:"Operations" },
    { t:"2028-07-19 14:00", icon:"🏥", ev:"2 new admissions processed",            tag:"Admission"  },
    { t:"2028-07-18 11:00", icon:"💊", ev:"Medication review — all patients",      tag:"Clinical"   },
  ],
  dept2:[
    { t:"2028-07-20 07:00", icon:"🚨", ev:"Emergency intake: 4 patients — red zone", tag:"Emergency" },
    { t:"2028-07-20 04:30", icon:"⚕️",  ev:"Trauma patient stabilised — ICU transfer",tag:"Procedure" },
    { t:"2028-07-19 22:00", icon:"👩‍⚕️", ev:"Night shift handover completed",         tag:"Operations"},
  ],
  dept3:[
    { t:"2028-07-20 10:30", icon:"🦴", ev:"Physiotherapy session: Edgar Warrow",   tag:"Therapy"    },
    { t:"2028-07-19 15:00", icon:"🔬", ev:"X-ray batch review — 6 patients",       tag:"Imaging"    },
    { t:"2028-07-18 09:00", icon:"⚕️",  ev:"Joint reconstruction — scheduled",      tag:"Surgery"    },
  ],
  dept4:[
    { t:"2028-07-20 12:00", icon:"❤️",  ev:"Critical: Ocean Lupre — ICU monitoring", tag:"Critical"  },
    { t:"2028-07-20 10:00", icon:"🩺", ev:"ECG review: Omar Ali post-stent",       tag:"Procedure"  },
    { t:"2028-07-19 09:00", icon:"📋", ev:"Cardiology team briefing",              tag:"Operations" },
  ],
  dept5:[
    { t:"2028-07-20 11:00", icon:"👶", ev:"Shane Riddick nebuliser therapy done",  tag:"Therapy"    },
    { t:"2028-07-21 08:00", icon:"⚕️",  ev:"Pre-op eval: Camila Alvarez",          tag:"Surgery"    },
    { t:"2028-07-19 15:00", icon:"📋", ev:"Pediatric ward rounds",                 tag:"Operations" },
  ],
  dept6:[
    { t:"2028-07-20 14:00", icon:"🔬", ev:"Eczema assessment: Queen Lawnston",    tag:"Clinical"   },
    { t:"2028-07-19 10:00", icon:"💊", ev:"Betamethasone cream prescribed",       tag:"Medication" },
  ],
  dept7:[
    { t:"2028-07-21 09:30", icon:"🧠", ev:"Post-discharge check: Felix Mueller",  tag:"Clinical"   },
    { t:"2028-07-20 16:00", icon:"📋", ev:"New referral eval: Mikhail Morozov",   tag:"Operations" },
  ],
  dept8:[
    { t:"2028-07-19 11:00", icon:"🎗️", ev:"Oncology treatment plan reviewed",     tag:"Clinical"   },
    { t:"2028-07-18 09:00", icon:"📋", ev:"Chemo schedule updated",               tag:"Operations" },
  ],
};

const TAG_C = {
  Operations:{ bg:C.tb,       c:C.teal   },
  Admission: { bg:C.bbg,      c:C.bl     },
  Clinical:  { bg:C.abg,      c:C.am     },
  Emergency: { bg:C.rbg,      c:C.re     },
  Procedure: { bg:"#ede9fe",  c:"#5b21b6"},
  Therapy:   { bg:C.gbg,      c:C.gr     },
  Imaging:   { bg:C.abg,      c:C.am     },
  Surgery:   { bg:"#ede9fe",  c:"#5b21b6"},
  Critical:  { bg:C.rbg,      c:C.re     },
  Medication:{ bg:C.gbg,      c:C.gr     },
};

// ── Bed capacity bar ───────────────────────────────────────────
function BedBar({ occupied, beds, color }) {
  const pct  = Math.round((occupied / beds) * 100);
  const col  = pct > 90 ? C.re : pct > 70 ? C.am : color;
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:C.mu, marginBottom:5 }}>
        <span>{occupied} / {beds} beds</span>
        <span style={{ fontWeight:700, color:col }}>{pct}%</span>
      </div>
      <div style={{ height:8, borderRadius:4, background:C.bo, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${pct}%`, borderRadius:4,
          background:col, transition:"width 1s" }}/>
      </div>
    </div>
  );
}

// ── Dept detail modal ──────────────────────────────────────────
function DeptDetail({ dept, onClose, goTo }) {
  const { docs, pats } = useC();
  const [tab, setTab] = useState("overview");

  const deptDocs = docs.filter(d => d.dept === dept.name);
  const deptPats = pats.filter(p => {
    const doc = docs.find(d => d.id === p.doctorId);
    return doc?.dept === dept.name;
  });
  const timeline  = DEPT_TIMELINE[dept.id] || [];
  const occ       = Math.round((dept.occupied / dept.beds) * 100);
  const available = dept.beds - dept.occupied;
  const occColor  = occ > 90 ? C.re : occ > 70 ? C.am : C.gr;

  const TABS = ["overview","team","patients","timeline"];

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", gap:16, alignItems:"flex-start",
        paddingBottom:18, borderBottom:`1px solid ${C.bo}`, marginBottom:18 }}>
        <div style={{ width:64, height:64, borderRadius:18,
          background:`${dept.color}18`, display:"flex",
          alignItems:"center", justifyContent:"center", fontSize:30, flexShrink:0 }}>
          {DEPT_ICONS[dept.icon]}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:20, color:C.navy }}>{dept.name}</div>
          <div style={{ fontSize:13, color:C.teal, fontWeight:700, marginTop:2 }}>Head: {dept.head}</div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginTop:8 }}>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
              background:C.gbg, color:C.gr }}>👨‍⚕️ {dept.doctors} Doctors</span>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
              background:C.tb, color:C.teal }}>👩‍⚕️ {dept.nurses} Nurses</span>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
              background:occ>90?C.rbg:occ>70?C.abg:C.gbg, color:occColor }}>
              🛏️ {dept.occupied}/{dept.beds} beds ({occ}%)
            </span>
          </div>
        </div>
        <Btn ch="📊 Analytics" v="ghost" sz="sm" onClick={()=>setTab("overview")}/>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.bo}`, marginBottom:20 }}>
        {TABS.map(t => {
          const labels = { overview:"📊 Overview", team:"👩‍⚕️ Team",
                           patients:"🧑‍🤝‍🧑 Patients", timeline:"📋 Activity" };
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
          {/* Key stats */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:18 }}>
            {[
              ["Doctors",     dept.doctors,           "👨‍⚕️", dept.color,  `${dept.color}18`],
              ["Nurses",      dept.nurses,             "👩‍⚕️", C.navy,     C.bbg],
              ["Total Beds",  dept.beds,               "🛏️",  C.teal,     C.tb],
              ["Occupied",    dept.occupied,           "🔴",  occColor,   occ>90?C.rbg:C.abg],
              ["Available",   available,               "🟢",  C.gr,       C.gbg],
              ["Occupancy",   `${occ}%`,               "📊",  occColor,   occ>90?C.rbg:occ>70?C.abg:C.gbg],
            ].map(([l,v,ic,c,bg])=>(
              <div key={l} style={{ background:bg, borderRadius:12, padding:"12px 14px",
                border:`1px solid ${c}22`, textAlign:"center" }}>
                <div style={{ fontSize:22, marginBottom:4 }}>{ic}</div>
                <div style={{ fontWeight:800, fontSize:18, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
          {/* Bed capacity visual */}
          <div style={{ background:C.tf, borderRadius:14, padding:"14px 18px",
            marginBottom:16, border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:12 }}>Bed Capacity</div>
            <BedBar occupied={dept.occupied} beds={dept.beds} color={dept.color}/>
            {occ > 90 && (
              <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:10,
                padding:"8px 12px", background:C.rbg, borderRadius:10, border:`1px solid #f5b8b8` }}>
                <span>🚨</span>
                <span style={{ fontSize:12, fontWeight:700, color:C.re }}>
                  Near capacity — {available} bed{available===1?"":"s"} remaining
                </span>
              </div>
            )}
          </div>
          {/* Bed grid visual */}
          <div style={{ background:C.tf, borderRadius:14, padding:"14px 18px", border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:12 }}>Bed Map</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(8,1fr)", gap:6 }}>
              {Array.from({ length:dept.beds }).map((_,i)=>{
                const isOcc = i < dept.occupied;
                return (
                  <div key={i} title={isOcc?`Bed ${i+1} — Occupied`:`Bed ${i+1} — Available`}
                    style={{ height:28, borderRadius:6,
                      background:isOcc?dept.color:"#eceff1",
                      border:`1px solid ${isOcc?dept.color:C.bo}`,
                      opacity:isOcc?1:0.5, cursor:"default",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:10, color:isOcc?"white":C.mu, fontWeight:700 }}>
                    {i+1}
                  </div>
                );
              })}
            </div>
            <div style={{ display:"flex", gap:16, marginTop:12, fontSize:11, color:C.mu }}>
              <span>🟩 Occupied ({dept.occupied})</span>
              <span>⬜ Available ({available})</span>
            </div>
          </div>
        </div>
      )}

      {/* ── TEAM ── */}
      {tab==="team" && (
        <div>
          {deptDocs.length===0
            ? <div style={{ textAlign:"center", padding:30, color:C.mu }}>No doctors linked to this department.</div>
            : deptDocs.map(d=>(
              <div key={d.id} onClick={()=>goTo("/doctors")}
                style={{ display:"flex", gap:12, padding:"13px 16px",
                  borderRadius:13, border:`1px solid ${C.bo}`, marginBottom:10,
                  alignItems:"center", background:C.ow, cursor:"pointer",
                  transition:"box-shadow .2s" }}
                onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
                onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                <div style={{ position:"relative" }}>
                  <img src={d.img} alt={d.name} style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover" }} onError={e=>e.target.style.display="none"}/>
                  <span style={{ position:"absolute", bottom:-2, right:-2, width:12, height:12,
                    borderRadius:"50%", border:"2px solid white",
                    background:d.status==="Available"?C.gl:C.rl }}/>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{d.name}</div>
                  <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>
                    {d.spec} · {d.shift} · ⭐ {d.rating}
                  </div>
                </div>
                <Badge s={d.status}/>
              </div>
            ))
          }
          {deptDocs.length > 0 && (
            <div style={{ marginTop:10, display:"flex", justifyContent:"flex-end" }}>
              <Btn ch="All Doctors →" v="ghost" sz="sm" onClick={()=>goTo("/doctors")}/>
            </div>
          )}
        </div>
      )}

      {/* ── PATIENTS ── */}
      {tab==="patients" && (
        <div>
          {deptPats.length===0
            ? <div style={{ textAlign:"center", padding:30, color:C.mu }}>No patients linked to this department.</div>
            : deptPats.map(p=>(
              <div key={p.id} onClick={()=>goTo("/patients")}
                style={{ display:"flex", gap:12, padding:"13px 16px",
                  borderRadius:13, border:`1px solid ${C.bo}`, marginBottom:10,
                  alignItems:"center", background:C.ow, cursor:"pointer",
                  transition:"box-shadow .2s" }}
                onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
                onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                <img src={p.img} alt={p.name} style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover" }}/>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{p.name}</div>
                  <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>
                    {p.diagnosis} · {p.room !== "—" ? `${p.ward} · ${p.room}` : "Outpatient"}
                  </div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <span style={{ background:C.tb, color:C.teal, padding:"2px 8px",
                    borderRadius:8, fontWeight:700, fontSize:11 }}>{p.blood}</span>
                  <Badge s={p.status}/>
                </div>
              </div>
            ))
          }
          {deptPats.length > 0 && (
            <div style={{ marginTop:10, display:"flex", justifyContent:"flex-end" }}>
              <Btn ch="All Patients →" v="ghost" sz="sm" onClick={()=>goTo("/patients")}/>
            </div>
          )}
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
                    border:`1px solid ${C.bo}` }}>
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

      <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Close"       v="outline" onClick={onClose}/>
        <Btn ch="👩‍⚕️ Team →"   v="ghost"   onClick={()=>goTo("/doctors")}/>
        <Btn ch="🧑‍🤝‍🧑 Patients →" v="primary" onClick={()=>goTo("/patients")}/>
      </div>
    </div>
  );
}

// ── Main Departments page ──────────────────────────────────────
export default function Departments() {
  const { docs, pats } = useC();
  const navigate = useNavigate();
  const [sel, setSel]         = useState(null);
  const [search, setSrch]     = useState("");
  const [sortBy, setSortBy]   = useState("name");
  const [viewMode, setViewMode] = useState("cards");

  const filtered = useMemo(() => {
    let list = DEPTS.filter(d =>
      [d.name, d.head].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    return [...list].sort((a,b) => {
      if(sortBy==="occupancy") return (b.occupied/b.beds) - (a.occupied/a.beds);
      if(sortBy==="doctors")   return b.doctors - a.doctors;
      if(sortBy==="beds")      return b.beds - a.beds;
      return a.name.localeCompare(b.name);
    });
  }, [search, sortBy]);

  const totalBeds     = DEPTS.reduce((s,d)=>s+d.beds,0);
  const totalOccupied = DEPTS.reduce((s,d)=>s+d.occupied,0);
  const totalDoctors  = DEPTS.reduce((s,d)=>s+d.doctors,0);
  const totalNurses   = DEPTS.reduce((s,d)=>s+d.nurses,0);
  const overallOcc    = Math.round((totalOccupied/totalBeds)*100);

  const chartData = DEPTS.map(d => ({
    name: d.name.replace(" Medicine","").replace(" Emergency","ER").slice(0,10),
    Occupied: d.occupied, Available: d.beds - d.occupied,
    color: d.color,
  }));

  const pieData = DEPTS.map(d=>({ name:d.name, v:d.occupied, color:d.color }));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Departments</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {DEPTS.length} departments · {totalDoctors} doctors · {totalNurses} nurses · {totalBeds} total beds
          </p>
        </div>
        <Btn ch="🖨️ Print Report" v="outline" onClick={()=>window.print()}/>
      </div>

      {/* ── Stats ── */}
      <div style={{ display:"flex", gap:12 }}>
        {[
          { l:"Departments",     v:DEPTS.length,    c:C.navy, bg:C.tb,   ic:"🏢" },
          { l:"Total Doctors",   v:totalDoctors,    c:C.teal, bg:C.tf,   ic:"👨‍⚕️" },
          { l:"Total Nurses",    v:totalNurses,     c:C.navy, bg:C.bbg,  ic:"👩‍⚕️" },
          { l:"Total Beds",      v:totalBeds,       c:C.gr,   bg:C.gbg,  ic:"🛏️" },
          { l:"Beds Occupied",   v:totalOccupied,   c:overallOcc>85?C.re:C.am, bg:overallOcc>85?C.rbg:C.abg, ic:"🔴" },
          { l:"Overall Occ.",    v:`${overallOcc}%`,c:overallOcc>85?C.re:C.gr, bg:overallOcc>85?C.rbg:C.gbg, ic:"📊" },
        ].map(s=>(
          <div key={s.l} style={{ ...card, flex:1, padding:"14px 16px", borderTop:`4px solid ${s.c}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:s.bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{s.ic}</div>
              <div>
                <div style={{ fontWeight:800, fontSize:20, color:s.c, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{s.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts row ── */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:16 }}>
        {/* Stacked bar */}
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Bed Occupancy by Department</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top:5, right:5, bottom:20, left:-10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
              <XAxis dataKey="name" tick={{ fontSize:10, fill:C.mu }} angle={-20} textAnchor="end" interval={0}/>
              <YAxis tick={{ fontSize:10, fill:C.mu }}/>
              <Tooltip contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
              <Bar dataKey="Occupied"  stackId="a" fill={C.teal}  radius={[0,0,0,0]} name="Occupied"/>
              <Bar dataKey="Available" stackId="a" fill={C.bo}    radius={[6,6,0,0]} name="Available"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Pie */}
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Occupied Beds Split</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} dataKey="v" nameKey="name"
                cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                paddingAngle={3} stroke="none">
                {pieData.map((d,i)=><Cell key={i} fill={d.color}/>)}
              </Pie>
              <Tooltip formatter={(v)=>[`${v} beds`]} contentStyle={{ borderRadius:10, fontSize:12 }}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Occupancy bar list ── */}
      <div style={card}>
        <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>🛏️ Bed Occupancy Overview</div>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {DEPTS.map(dept => {
            const occ = Math.round((dept.occupied/dept.beds)*100);
            const col = occ>90?C.re:occ>70?C.am:dept.color;
            return (
              <div key={dept.id} style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:22, width:28, flexShrink:0 }}>{DEPT_ICONS[dept.icon]}</span>
                <div style={{ width:200, flexShrink:0 }}>
                  <div style={{ fontWeight:600, fontSize:13, color:C.navy }}>{dept.name}</div>
                  <div style={{ fontSize:11, color:C.mu }}>{dept.head}</div>
                </div>
                <div style={{ flex:1 }}><BedBar occupied={dept.occupied} beds={dept.beds} color={dept.color}/></div>
                <span style={{ fontWeight:800, fontSize:13, color:col, width:40, textAlign:"right", flexShrink:0 }}>{occ}%</span>
                <Btn ch="View" v="ghost" sz="sm" onClick={()=>setSel(dept)}/>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Search + filter ── */}
      <div style={{ display:"flex", gap:12, alignItems:"center" }}>
        <Srch val={search} set={setSrch} ph="Search department or head…" w={260}/>
        <div style={{ display:"flex", gap:6 }}>
          {[["name","Name"],["occupancy","Occupancy"],["doctors","Doctors"],["beds","Beds"]].map(([v,l])=>(
            <button key={v} onClick={()=>setSortBy(v)}
              style={{ padding:"6px 12px", borderRadius:20,
                border:`1.5px solid ${sortBy===v?C.teal:C.bo}`,
                background:sortBy===v?C.teal:C.wh,
                color:sortBy===v?"#fff":C.sl,
                fontWeight:600, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>
              {l}
            </button>
          ))}
        </div>
        <div style={{ marginLeft:"auto", display:"flex", gap:6 }}>
          {[["cards","⊞"],["list","☰"]].map(([v,ic])=>(
            <button key={v} onClick={()=>setViewMode(v)}
              style={{ width:36, height:36, borderRadius:8,
                border:`1.5px solid ${viewMode===v?C.teal:C.bo}`,
                background:viewMode===v?C.teal:C.wh,
                color:viewMode===v?"#fff":C.sl, cursor:"pointer", fontSize:15 }}>{ic}</button>
          ))}
        </div>
      </div>

      {/* ── Department cards ── */}
      {viewMode==="cards" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))", gap:16 }}>
          {filtered.map(dept => {
            const occ     = Math.round((dept.occupied/dept.beds)*100);
            const occCol  = occ>90?C.re:occ>70?C.am:dept.color;
            const deptDoctors = docs.filter(d=>d.dept===dept.name);
            return (
              <div key={dept.id} onClick={()=>setSel(dept)}
                style={{ ...card, cursor:"pointer", transition:"all .22s",
                  borderTop:`4px solid ${dept.color}`, position:"relative" }}
                onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow=C.shm; }}
                onMouseLeave={e=>{ e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=C.sh; }}>
                {/* Capacity alert */}
                {occ>90 && (
                  <div style={{ position:"absolute", top:14, right:14,
                    background:C.rbg, border:`1px solid #f5b8b8`,
                    borderRadius:20, padding:"2px 8px", fontSize:10, fontWeight:700, color:C.re }}>
                    ⚠️ Near Full
                  </div>
                )}
                {/* Header */}
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                  <div style={{ width:54, height:54, borderRadius:16,
                    background:`${dept.color}18`, display:"flex",
                    alignItems:"center", justifyContent:"center", fontSize:28 }}>
                    {DEPT_ICONS[dept.icon]}
                  </div>
                  <div>
                    <div style={{ fontWeight:800, fontSize:15, color:C.navy }}>{dept.name}</div>
                    <div style={{ fontSize:12, color:C.mu }}>Head: {dept.head}</div>
                  </div>
                </div>
                {/* Stats grid */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:14 }}>
                  {[["Doctors",dept.doctors,"👨‍⚕️"],["Nurses",dept.nurses,"👩‍⚕️"],["Beds",dept.beds,"🛏️"]].map(([l,v,ic])=>(
                    <div key={l} style={{ background:C.tf, borderRadius:10, padding:"10px 6px",
                      textAlign:"center", border:`1px solid ${C.bo}` }}>
                      <div style={{ fontSize:14, marginBottom:2 }}>{ic}</div>
                      <div style={{ fontWeight:700, fontSize:18, color:C.navy, lineHeight:1 }}>{v}</div>
                      <div style={{ fontSize:10, color:C.mu, marginTop:1 }}>{l}</div>
                    </div>
                  ))}
                </div>
                {/* Active doctors avatars */}
                {deptDoctors.length > 0 && (
                  <div style={{ display:"flex", alignItems:"center", gap:4, marginBottom:12 }}>
                    {deptDoctors.slice(0,4).map(d=>(
                      <img key={d.id} src={d.img} alt={d.name}
                        title={d.name}
                        style={{ width:28, height:28, borderRadius:"50%",
                          objectFit:"cover", border:"2px solid white",
                          marginLeft:-6, position:"relative" }}
                        onError={e=>{e.target.style.display="none";}}/>
                    ))}
                    {deptDoctors.length > 4 && (
                      <span style={{ fontSize:10, color:C.mu, marginLeft:4 }}>+{deptDoctors.length-4} more</span>
                    )}
                  </div>
                )}
                {/* Occupancy bar */}
                <div style={{ display:"flex", justifyContent:"space-between",
                  fontSize:11.5, color:C.mu, marginBottom:5, fontWeight:500 }}>
                  <span>Bed Occupancy</span>
                  <span style={{ fontWeight:700, color:occCol }}>{occ}%</span>
                </div>
                <PBar val={dept.occupied} max={dept.beds} color={dept.color}/>
                <div style={{ display:"flex", gap:8, marginTop:14 }}>
                  <Btn ch="View Details"  v="primary" sz="sm" style={{ flex:1 }}
                    onClick={e=>{e.stopPropagation();setSel(dept);}}/>
                  <Btn ch="👩‍⚕️ Team"    v="ghost"   sz="sm"
                    onClick={e=>{e.stopPropagation();setSel(null);navigate("/doctors");}}/>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── List view ── */}
      {viewMode==="list" && (
        <div style={card}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead><tr style={{ background:C.tf }}>
                {["Department","Head","Doctors","Nurses","Beds","Occupied","Available","Occupancy",""].map((h,i)=>(
                  <th key={i} style={{ textAlign:"left", padding:"11px 14px", color:C.mu,
                    fontWeight:700, fontSize:11, textTransform:"uppercase", letterSpacing:.6,
                    borderBottom:`1.5px solid ${C.bo}` }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map(dept=>{
                  const occ = Math.round((dept.occupied/dept.beds)*100);
                  const col = occ>90?C.re:occ>70?C.am:dept.color;
                  return (
                    <tr key={dept.id} onClick={()=>setSel(dept)}
                      style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer" }}
                      onMouseEnter={e=>e.currentTarget.style.background=C.ow}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <td style={{ padding:"12px 14px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <div style={{ width:36, height:36, borderRadius:10,
                            background:`${dept.color}18`, display:"flex",
                            alignItems:"center", justifyContent:"center", fontSize:18 }}>
                            {DEPT_ICONS[dept.icon]}
                          </div>
                          <span style={{ fontWeight:700, color:C.navy }}>{dept.name}</span>
                        </div>
                      </td>
                      <td style={{ padding:"12px 14px", color:C.teal, fontWeight:600, fontSize:12 }}>{dept.head}</td>
                      <td style={{ padding:"12px 14px", color:C.sl }}>{dept.doctors}</td>
                      <td style={{ padding:"12px 14px", color:C.sl }}>{dept.nurses}</td>
                      <td style={{ padding:"12px 14px", color:C.sl }}>{dept.beds}</td>
                      <td style={{ padding:"12px 14px", color:col, fontWeight:700 }}>{dept.occupied}</td>
                      <td style={{ padding:"12px 14px", color:C.gr, fontWeight:700 }}>{dept.beds-dept.occupied}</td>
                      <td style={{ padding:"12px 14px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                          <div style={{ flex:1, height:6, borderRadius:3, background:C.bo, overflow:"hidden", minWidth:60 }}>
                            <div style={{ height:"100%", width:`${occ}%`, background:col, borderRadius:3 }}/>
                          </div>
                          <span style={{ fontWeight:700, color:col, fontSize:12, width:36 }}>{occ}%</span>
                        </div>
                      </td>
                      <td style={{ padding:"12px 14px" }} onClick={e=>e.stopPropagation()}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={()=>setSel(dept)}/>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal ── */}
      {sel && (
        <Modal title={`${DEPT_ICONS[sel.icon]} ${sel.name}`}
          sub={`Head: ${sel.head} · ${sel.doctors} doctors · ${sel.nurses} nurses`}
          onClose={()=>setSel(null)} width={680}>
          <DeptDetail
            dept={sel}
            onClose={()=>setSel(null)}
            goTo={path=>{setSel(null);navigate(path);}}
          />
        </Modal>
      )}
    </div>
  );
}
