import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { C, card, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, Av, FIn, PBar } from "../components";

const SPECS = ["General Medicine","Orthopedics","Cardiology","Pediatrics","Dermatology","Neurology","Ophthalmology","Oncology","Endocrinology","Psychiatry","Emergency Medicine"];
const DEPTS = ["General Medicine","Orthopedics","Cardiology","Pediatrics","Dermatology","Emergency","Neurology","Oncology","Ophthalmology","Psychiatry"];
const DAYS  = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const PER   = 8;

const emptyDoc = () => ({
  name:"",spec:"General Medicine",dept:"General Medicine",deptId:"dept1",
  shift:"09:00–13:00",status:"Available",phone:"",email:"",pts:0,exp:1,
  rating:4.5,license:"",blood:"A+",bio:"",img:"",
  sch:{Mon:true,Tue:true,Wed:true,Thu:true,Fri:true,Sat:false,Sun:false},
});

const DOC_RADAR = {
  d1: [{s:"Patients",v:70},{s:"Rating",v:98},{s:"Experience",v:60},{s:"Cases",v:75},{s:"Research",v:55}],
  d2: [{s:"Patients",v:49},{s:"Rating",v:94},{s:"Experience",v:40},{s:"Cases",v:60},{s:"Research",v:45}],
  d3: [{s:"Patients",v:100},{s:"Rating",v:96},{s:"Experience",v:75},{s:"Cases",v:90},{s:"Research",v:80}],
  d4: [{s:"Patients",v:84},{s:"Rating",v:92},{s:"Experience",v:50},{s:"Cases",v:70},{s:"Research",v:60}],
  d5: [{s:"Patients",v:43},{s:"Rating",v:90},{s:"Experience",v:30},{s:"Cases",v:45},{s:"Research",v:35}],
  d6: [{s:"Patients",v:64},{s:"Rating",v:98},{s:"Experience",v:55},{s:"Cases",v:68},{s:"Research",v:72}],
  d7: [{s:"Patients",v:32},{s:"Rating",v:88},{s:"Experience",v:25},{s:"Cases",v:38},{s:"Research",v:42}],
  d8: [{s:"Patients",v:28},{s:"Rating",v:96},{s:"Experience",v:70},{s:"Cases",v:55},{s:"Research",v:88}],
  d9: [{s:"Patients",v:52},{s:"Rating",v:94},{s:"Experience",v:45},{s:"Cases",v:58},{s:"Research",v:65}],
  d10:[{s:"Patients",v:41},{s:"Rating",v:92},{s:"Experience",v:35},{s:"Cases",v:48},{s:"Research",v:56}],
};

export default function Doctors() {
  const { docs, setDocs, pats, nurses, appts, tasks, toast } = useC();
  const navigate = useNavigate();

  const [q,       setQ]       = useState("");
  const [specF,   setSpecF]   = useState("All");
  const [statusF, setStatusF] = useState("All");
  const [sortK,   setSortK]   = useState("name");
  const [sortD,   setSortD]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [sel,     setSel]     = useState(null);
  const [tab,     setTab]     = useState("profile");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTgt,  setDelTgt]  = useState(null);
  const [f,       setF]       = useState(emptyDoc());

  const upd = (k,v) => setF(p=>({...p,[k]:v}));
  const updSch = (day,v) => setF(p=>({...p,sch:{...p.sch,[day]:v}}));

  const counts = useMemo(()=>({
    All:docs.length,
    Available:docs.filter(d=>d.status==="Available").length,
    Unavailable:docs.filter(d=>d.status==="Unavailable").length,
  }),[docs]);

  const filtered = useMemo(()=>{
    let r=docs.filter(d=>{
      if(q&&![d.name,d.spec,d.dept].some(x=>x.toLowerCase().includes(q.toLowerCase())))return false;
      if(specF  !=="All"&&d.spec  !==specF)return false;
      if(statusF!=="All"&&d.status!==statusF)return false;
      return true;
    });
    r.sort((a,b)=>{
      if(sortK==="name")   return sortD*a.name.localeCompare(b.name);
      if(sortK==="exp")    return sortD*(a.exp-b.exp);
      if(sortK==="rating") return sortD*(a.rating-b.rating);
      if(sortK==="pts")    return sortD*(a.pts-b.pts);
      return 0;
    });
    return r;
  },[docs,q,specF,statusF,sortK,sortD]);

  const paged = filtered.slice((page-1)*PER,page*PER);

  const selPats  = sel ? pats.filter(p=>p.doctorId===sel.id) : [];
  const selAppts = sel ? appts.filter(a=>a.doctorId===sel.id) : [];
  const selNurses= sel ? (nurses||[]).filter(n=>n.supervisorId===sel.id) : [];
  const selRadar = sel ? (DOC_RADAR[sel.id]||DOC_RADAR.d1) : [];

  const workloadChart = useMemo(()=>{
    if(!sel)return [];
    const map={};
    appts.filter(a=>a.doctorId===sel.id).forEach(a=>{
      const d=a.date.split("-")[2];
      map[d]=(map[d]||0)+1;
    });
    return Object.entries(map).map(([day,count])=>({day:`Jul ${day}`,count})).sort((a,b)=>a.day.localeCompare(b.day));
  },[sel,appts]);

  const save = () => {
    const doc = {...f, id:editing?.id||`d${Date.now()}`, rating:parseFloat(f.rating)||4.5, exp:parseInt(f.exp)||1, pts:parseInt(f.pts)||0};
    if(editing){
      setDocs(ds=>ds.map(d=>d.id===editing.id?doc:d));
      if(sel?.id===editing.id)setSel(doc);
      toast("Doctor profile updated");
    } else {
      setDocs(ds=>[...ds,doc]);
      toast("Doctor added");
    }
    setShowAdd(false);setEditing(null);setF(emptyDoc());
  };

  const openEdit = d => { setEditing(d); setF({...d}); setShowAdd(true); setSel(null); };

  const delDoc = () => {
    setDocs(ds=>ds.filter(d=>d.id!==delTgt.id));
    if(sel?.id===delTgt.id)setSel(null);
    toast("Doctor removed","warn"); setDelTgt(null);
  };

  const toggleStatus = id => {
    setDocs(ds=>ds.map(d=>d.id===id?{...d,status:d.status==="Available"?"Unavailable":"Available"}:d));
    if(sel?.id===id)setSel(s=>({...s,status:s.status==="Available"?"Unavailable":"Available"}));
    toast("Status toggled");
  };

  const exportCSV = () => {
    const hdr=["ID","Name","Specialization","Dept","Shift","Status","Patients","Exp","Rating","License","Phone","Email"];
    const rows=filtered.map(d=>[d.id,d.name,d.spec,d.dept,d.shift,d.status,d.pts,d.exp,d.rating,d.license,d.phone,d.email]);
    const csv=[hdr,...rows].map(r=>r.map(x=>`"${x||""}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv);a.download="doctors.csv";a.click();
    toast("CSV exported");
  };

  const sort=(k)=>{if(sortK===k)setSortD(d=>-d);else{setSortK(k);setSortD(1);}};
  const SH=({k,label})=>(
    <th onClick={()=>sort(k)} style={{textAlign:"left",padding:"11px 14px",color:sortK===k?C.teal:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>
      {label}{sortK===k?(sortD===1?" ↑":" ↓"):""}
    </th>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Total Doctors",  value:docs.length,                                       icon:"👨‍⚕️",color:C.teal},
          {label:"Available Now",  value:counts.Available,                                   icon:"✅",  color:C.gr},
          {label:"Total Patients", value:docs.reduce((s,d)=>s+d.pts,0).toLocaleString(),    icon:"👤",  color:C.bl},
          {label:"Avg Rating",     value:(docs.reduce((s,d)=>s+d.rating,0)/docs.length).toFixed(1)+"★", icon:"⭐",color:C.am},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-16,right:-16,width:70,height:70,borderRadius:"50%",background:`${s.color}15`}}/>
            <div style={{width:38,height:38,borderRadius:11,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:10}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:26,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11.5,color:C.mu,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Controls + Table */}
      <div style={card}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:16}}>
          <Srch val={q} set={v=>{setQ(v);setPage(1);}} ph="Search name, specialization, dept…" w={280}/>
          <select value={specF} onChange={e=>{setSpecF(e.target.value);setPage(1);}} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            <option>All</option>
            {SPECS.map(s=><option key={s}>{s}</option>)}
          </select>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <Btn ch="📥 Export CSV" v="outline" sz="sm" onClick={exportCSV}/>
            <Btn ch="+ Add Doctor" v="primary" sz="sm" onClick={()=>{setEditing(null);setF(emptyDoc());setShowAdd(true);}}/>
          </div>
        </div>

        {/* Status chips */}
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          {["All","Available","Unavailable"].map(s=>(
            <button key={s} onClick={()=>{setStatusF(s);setPage(1);}}
              style={{padding:"6px 16px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:statusF===s?(s==="Available"?C.gr:s==="Unavailable"?C.rl:C.teal):C.tf,color:statusF===s?"#fff":C.sl,transition:"all .18s"}}>
              {s} ({counts[s]||filtered.length})
            </button>
          ))}
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
            <thead><tr style={{background:C.tf}}>
              <SH k="name" label="Doctor"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Specialization</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Shift</th>
              <SH k="pts" label="Patients"/>
              <SH k="exp" label="Exp."/>
              <SH k="rating" label="Rating"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Schedule</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Status</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Actions</th>
            </tr></thead>
            <tbody>
              {paged.map((d,i)=>(
                <tr key={d.id} style={{borderBottom:`1px solid ${C.tf}`,background:i%2===0?C.wh:C.ow,transition:"background .15s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=C.tb}
                  onMouseLeave={e=>e.currentTarget.style.background=i%2===0?C.wh:C.ow}>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{position:"relative",flexShrink:0}}>
                        <Av src={d.img} name={d.name} size={40}/>
                        <span style={{position:"absolute",bottom:0,right:0,width:12,height:12,borderRadius:"50%",background:d.status==="Available"?C.gl:C.rl,border:"2px solid white"}}/>
                      </div>
                      <div>
                        <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{d.name}</div>
                        <div style={{fontSize:11,color:C.mu}}>{d.license||d.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{fontSize:13,fontWeight:600,color:C.navy}}>{d.spec}</div>
                    <div style={{fontSize:11,color:C.mu}}>{d.dept}</div>
                  </td>
                  <td style={{padding:"12px 14px",fontSize:12,color:C.sl}}>{d.shift}</td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{fontWeight:800,fontSize:16,color:C.navy}}>{d.pts}</div>
                    <div style={{fontSize:10,color:C.mu}}>patients</div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{fontWeight:700,fontSize:14,color:C.navy}}>{d.exp}y</div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:4}}>
                      {"★★★★★".split("").map((s,i)=>(
                        <span key={i} style={{fontSize:14,color:i<Math.round(d.rating)?C.am:C.gh}}>★</span>
                      ))}
                      <span style={{fontSize:12,fontWeight:700,color:C.navy,marginLeft:4}}>{d.rating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",gap:3}}>
                      {DAYS.map(day=>(
                        <div key={day} title={day} style={{width:22,height:22,borderRadius:6,background:d.sch[day]?C.teal:C.bo,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:d.sch[day]?"#fff":C.mu}}>
                          {day[0]}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td style={{padding:"12px 14px"}}><Badge s={d.status}/></td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",gap:6}}>
                      <Btn ch="View" v="ghost" sz="sm" onClick={()=>{setSel(d);setTab("profile");}}/>
                      <Btn ch="Edit" v="outline" sz="sm" onClick={()=>openEdit(d)}/>
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length===0&&<tr><td colSpan={9} style={{padding:"40px",textAlign:"center",color:C.mu}}>No doctors match filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:16,paddingTop:14,borderTop:`1px solid ${C.tf}`}}>
          <span style={{fontSize:12,color:C.mu}}>Showing {Math.min((page-1)*PER+1,filtered.length)}–{Math.min(page*PER,filtered.length)} of {filtered.length}</span>
          <div style={{display:"flex",gap:6}}>
            <Btn ch="‹" v="outline" sz="sm" onClick={()=>setPage(p=>Math.max(1,p-1))} dis={page===1}/>
            {Array.from({length:Math.max(1,Math.ceil(filtered.length/PER))},(_,i)=>(
              <button key={i} onClick={()=>setPage(i+1)} style={{width:32,height:32,borderRadius:9,border:"none",cursor:"pointer",fontWeight:700,fontSize:13,background:page===i+1?C.teal:C.tf,color:page===i+1?"#fff":C.sl,fontFamily:"inherit"}}>{i+1}</button>
            ))}
            <Btn ch="›" v="outline" sz="sm" onClick={()=>setPage(p=>Math.min(Math.ceil(filtered.length/PER),p+1))} dis={page===Math.ceil(filtered.length/PER)}/>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {sel&&(
        <Modal title={sel.name} sub={`${sel.spec} · ${sel.dept}`} onClose={()=>setSel(null)} width={740}>
          {/* Hero */}
          <div style={{background:C.gnv,borderRadius:16,padding:"20px 24px",marginBottom:20,display:"flex",gap:18,alignItems:"center"}}>
            <div style={{position:"relative"}}>
              <Av src={sel.img} name={sel.name} size={74}/>
              <span style={{position:"absolute",bottom:2,right:2,width:16,height:16,borderRadius:"50%",background:sel.status==="Available"?C.gl:C.rl,border:"3px solid white"}}/>
            </div>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:20,color:"#fff"}}>{sel.name}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginTop:2}}>{sel.license} · {sel.spec}</div>
              <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
                <Badge s={sel.status}/>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.8)"}}>★ {sel.rating.toFixed(1)}</span>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.8)"}}>{sel.exp}y Experience</span>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.8)"}}>{sel.pts} Patients</span>
              </div>
            </div>
            <Btn ch={sel.status==="Available"?"Set Unavailable":"Set Available"} v={sel.status==="Available"?"danger":"green"} onClick={()=>toggleStatus(sel.id)}/>
          </div>

          {/* Tabs */}
          <div style={{display:"flex",gap:2,marginBottom:18,borderBottom:`1px solid ${C.bo}`,overflowX:"auto"}}>
            {["profile","patients","nurses","schedule","analytics"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 16px",border:"none",cursor:"pointer",fontWeight:700,fontSize:12.5,fontFamily:"inherit",background:"transparent",color:tab===t?C.teal:C.mu,borderBottom:tab===t?`2.5px solid ${C.teal}`:"2.5px solid transparent",whiteSpace:"nowrap",textTransform:"capitalize"}}>
                {t}
              </button>
            ))}
          </div>

          {/* Profile */}
          {tab==="profile"&&(
            <div>
              <div style={{fontSize:13,color:C.sl,lineHeight:1.7,marginBottom:16,background:C.tf,padding:"12px 16px",borderRadius:11,border:`1px solid ${C.bo}`}}>{sel.bio}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
                <IF label="Phone"       value={sel.phone}/>
                <IF label="Email"       value={sel.email}/>
                <IF label="Department"  value={sel.dept}/>
                <IF label="Shift"       value={sel.shift}/>
                <IF label="License"     value={sel.license}/>
                <IF label="Blood Group" value={sel.blood}/>
                <IF label="Experience"  value={`${sel.exp} years`}/>
                <IF label="Rating"      value={`★ ${sel.rating.toFixed(1)} / 5.0`}/>
              </div>
              <div style={{display:"flex",gap:10,marginTop:16}}>
                <Btn ch="✏️ Edit Profile" v="primary" onClick={()=>openEdit(sel)}/>
                <Btn ch="📅 Schedule" v="ghost" onClick={()=>{setSel(null);navigate("/schedule");}}/>
                <Btn ch="🗑️ Remove" v="danger" onClick={()=>{setSel(null);setDelTgt(sel);}} style={{marginLeft:"auto"}}/>
              </div>
            </div>
          )}

          {/* Patients */}
          {tab==="patients"&&(
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:12}}>{selPats.length} assigned patient{selPats.length!==1?"s":""}</div>
              {selPats.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No patients currently assigned</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selPats.map(p=>(
                  <div key={p.id} style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${p.status==="Critical"?C.rl:C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                    <Av src={p.img} name={p.name} size={40}/>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{p.name}</div>
                      <div style={{fontSize:11.5,color:C.mu}}>{p.diagnosis} · {p.ward} {p.room}</div>
                    </div>
                    <Badge s={p.status}/>
                    <Btn ch="View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/patients");}}/>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nurses */}
          {tab==="nurses"&&(
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:12}}>{selNurses.length} nurse{selNurses.length!==1?"s":""} under supervision</div>
              {selNurses.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No nurses assigned</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selNurses.map(n=>(
                  <div key={n.id} style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                    <div style={{position:"relative"}}>
                      <Av src={n.img} name={n.name} size={40}/>
                      <span style={{position:"absolute",bottom:0,right:0,width:11,height:11,borderRadius:"50%",background:n.status==="On Duty"?C.gl:C.gh,border:"2px solid white"}}/>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{n.name}</div>
                      <div style={{fontSize:11.5,color:C.mu}}>{n.rank} · {n.ward} · {n.shift.split("(")[0]}</div>
                    </div>
                    <Badge s={n.status}/>
                    <Btn ch="View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/nurses");}}/>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Schedule */}
          {tab==="schedule"&&(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:10,marginBottom:16}}>
                {DAYS.map(day=>(
                  <div key={day} style={{background:sel.sch[day]?C.gbg:C.tf,borderRadius:12,padding:"14px 8px",textAlign:"center",border:`1px solid ${sel.sch[day]?C.gl+"44":C.bo}`}}>
                    <div style={{fontSize:11,fontWeight:700,color:sel.sch[day]?C.gr:C.mu,textTransform:"uppercase",marginBottom:4}}>{day}</div>
                    <div style={{fontSize:20,marginBottom:4}}>{sel.sch[day]?"✅":"❌"}</div>
                    <div style={{fontSize:10,color:sel.sch[day]?C.gr:C.gh,fontWeight:700}}>{sel.sch[day]?"Working":"Day Off"}</div>
                  </div>
                ))}
              </div>
              <div style={{background:C.tf,borderRadius:12,padding:"14px 16px",border:`1px solid ${C.bo}`}}>
                <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:4}}>Shift: <span style={{color:C.teal}}>{sel.shift}</span></div>
                <div style={{fontSize:12,color:C.mu}}>{Object.values(sel.sch).filter(Boolean).length} days/week · {selAppts.length} upcoming appointments</div>
              </div>
              <div style={{marginTop:10}}>
                <Btn ch="Full Schedule View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/schedule");}}/>
              </div>
            </div>
          )}

          {/* Analytics */}
          {tab==="analytics"&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:C.navy,marginBottom:10}}>Performance Radar</div>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={selRadar}>
                    <PolarGrid stroke={C.bo}/>
                    <PolarAngleAxis dataKey="s" tick={{fontSize:11,fill:C.mu}}/>
                    <Radar dataKey="v" stroke={C.teal} fill={C.teal} fillOpacity={0.25} strokeWidth={2}/>
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:C.navy,marginBottom:10}}>Appointments by Day</div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={workloadChart} barSize={20}>
                    <XAxis dataKey="day" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} allowDecimals={false}/>
                    <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
                    <Bar dataKey="count" fill={C.teal} radius={[5,5,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{gridColumn:"1 / -1",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
                {[
                  {label:"Total Patients",value:sel.pts,icon:"👤"},
                  {label:"Experience",value:`${sel.exp} yrs`,icon:"🎓"},
                  {label:"Rating",value:`★ ${sel.rating.toFixed(1)}`,icon:"⭐"},
                ].map(s=>(
                  <div key={s.label} style={{background:C.tf,borderRadius:12,padding:"14px",border:`1px solid ${C.bo}`,textAlign:"center"}}>
                    <div style={{fontSize:22,marginBottom:6}}>{s.icon}</div>
                    <div style={{fontWeight:800,fontSize:20,color:C.navy}}>{s.value}</div>
                    <div style={{fontSize:11,color:C.mu,marginTop:2}}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Add/Edit Form */}
      {showAdd&&(
        <Modal title={editing?"Edit Doctor":"Add Doctor"} sub="Complete all required fields" onClose={()=>{setShowAdd(false);setEditing(null);}} width={700}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <FIn label="Full Name" value={f.name} onChange={v=>upd("name",v)} req placeholder="Dr. First Last"/>
            <FIn label="License No." value={f.license} onChange={v=>upd("license",v)} placeholder="LIC-XX-XXXX"/>
            <FIn label="Specialization" value={f.spec} onChange={v=>upd("spec",v)} opts={SPECS}/>
            <FIn label="Department" value={f.dept} onChange={v=>upd("dept",v)} opts={DEPTS}/>
            <FIn label="Shift" value={f.shift} onChange={v=>upd("shift",v)} placeholder="09:00–13:00"/>
            <FIn label="Status" value={f.status} onChange={v=>upd("status",v)} opts={["Available","Unavailable"]}/>
            <FIn label="Experience (yrs)" value={f.exp} onChange={v=>upd("exp",v)} type="number"/>
            <FIn label="Rating (1–5)" value={f.rating} onChange={v=>upd("rating",v)} type="number"/>
            <FIn label="Phone" value={f.phone} onChange={v=>upd("phone",v)} placeholder="+1 555-XXXX"/>
            <FIn label="Email" value={f.email} onChange={v=>upd("email",v)} placeholder="dr@wellnest.com"/>
            <FIn label="Bio" value={f.bio} onChange={v=>upd("bio",v)} ta placeholder="Brief professional biography…" col="1 / -1"/>
          </div>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Weekly Schedule</label>
            <div style={{display:"flex",gap:8}}>
              {DAYS.map(day=>(
                <button key={day} onClick={()=>updSch(day,!f.sch[day])}
                  style={{flex:1,padding:"8px 4px",borderRadius:10,border:`1.5px solid ${f.sch[day]?C.teal:C.bo}`,cursor:"pointer",background:f.sch[day]?C.tb:C.tf,fontWeight:700,fontSize:11,color:f.sch[day]?C.teal:C.mu,fontFamily:"inherit"}}>
                  {day}
                </button>
              ))}
            </div>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn ch="Cancel" v="outline" onClick={()=>{setShowAdd(false);setEditing(null);}}/>
            <Btn ch={editing?"Save Changes":"Add Doctor"} v="primary" onClick={save} dis={!f.name.trim()}/>
          </div>
        </Modal>
      )}

      {delTgt&&<Confirm title="Remove Doctor" msg={`Remove ${delTgt.name} from the system? This cannot be undone.`} onOk={delDoc} onCancel={()=>setDelTgt(null)}/>}
    </div>
  );
}
