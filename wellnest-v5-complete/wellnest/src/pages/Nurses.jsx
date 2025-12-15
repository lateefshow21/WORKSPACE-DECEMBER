import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { C, card, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn, PBar } from "../components";

const SHIFTS   = ["Morning (06:00–14:00)","Evening (14:00–22:00)","Night (22:00–06:00)"];
const RANKS    = ["Junior Nurse","Staff Nurse","Senior Nurse","Charge Nurse","Head Nurse"];
const DEPTLIST = ["General Medicine","Emergency","Orthopedics","Cardiology","Pediatrics","Dermatology","Neurology","Oncology","Ophthalmology","Psychiatry"];
const WARDS    = ["Ward A","Ward B","Ward C","Ward D","ICU"];
const SKILL_OPTS=["IV Therapy","Wound Care","Patient Education","Vital Signs","Critical Care","Ventilator Management","ACLS","Triage","Post-Op Care","Physiotherapy Assist","Cardiac Monitoring","Defibrillation","ECG","Pediatric Care","Neonatal","Vaccination","Neuro Assessment","Seizure Protocol","ICP Monitoring","Chemo Administration","Palliative Care","Central Line","PICC","Eye Care","Pre/Post-Op","Tonometry Assist","Blood Transfusion","Trauma Care"];
const TASK_CATS=["All","Vitals","Medication","Wound Care","Assessment","Treatment","Diagnostics","Admin"];
const PER = 8;

const emptyForm = () => ({
  name:"",deptId:"dept1",dept:"General Medicine",ward:"Ward B",
  shift:"Morning (06:00–14:00)",status:"On Duty",phone:"",email:"",
  exp:1,rank:"Staff Nurse",license:"",rating:4.5,supervisorId:"d1",assignedPats:[],skills:[],img:"",
});

const SPill = ({s}) => { const cf=SCFG[s]||{c:C.sl,bg:"#eceff1"}; return <span style={{fontSize:10.5,fontWeight:700,padding:"3px 10px",borderRadius:20,background:cf.bg,color:cf.c,display:"inline-flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}><span style={{width:6,height:6,borderRadius:"50%",background:cf.c}}/>{s}</span>; };

export default function Nurses() {
  const {nurses,setNurses,pats,docs,tasks,setTasks,mar,vitals,toast} = useC();
  const navigate = useNavigate();

  const [q,setQ]               = useState("");
  const [statusF,setStatusF]   = useState("All");
  const [shiftF, setShiftF]    = useState("All");
  const [sortK,  setSortK]     = useState("name");
  const [sortD,  setSortD]     = useState(1);
  const [page,   setPage]      = useState(1);
  const [sel,    setSel]       = useState(null);
  const [tab,    setTab]       = useState("profile");
  const [showForm,setShowForm] = useState(false);
  const [editing,setEditing]   = useState(null);
  const [delTgt, setDelTgt]    = useState(null);
  const [tCat,   setTCat]     = useState("All");
  const [f,      setF]         = useState(emptyForm());

  const upd = (k,v) => setF(p=>({...p,[k]:v}));

  const counts = useMemo(()=>({
    All:nurses.length,
    "On Duty":nurses.filter(n=>n.status==="On Duty").length,
    "Off Duty":nurses.filter(n=>n.status==="Off Duty").length,
    "On Leave":nurses.filter(n=>n.status==="On Leave").length,
  }),[nurses]);

  const filtered = useMemo(()=>{
    let r = nurses.filter(n=>{
      if(q&&![n.name,n.dept,n.ward,n.rank].some(x=>x.toLowerCase().includes(q.toLowerCase())))return false;
      if(statusF!=="All"&&n.status!==statusF)return false;
      if(shiftF !=="All"&&n.shift !==shiftF)return false;
      return true;
    });
    r.sort((a,b)=>{
      if(sortK==="name")    return sortD*a.name.localeCompare(b.name);
      if(sortK==="exp")     return sortD*(a.exp-b.exp);
      if(sortK==="rating")  return sortD*(a.rating-b.rating);
      if(sortK==="patients")return sortD*(a.assignedPats.length-b.assignedPats.length);
      return 0;
    });
    return r;
  },[nurses,q,statusF,shiftF,sortK,sortD]);

  const paged = filtered.slice((page-1)*PER,page*PER);

  const selTasks = useMemo(()=>sel?tasks.filter(t=>t.nurseId===sel.id):[]   ,[sel,tasks]);
  const selMar   = useMemo(()=>sel?mar.filter(m=>m.nurseId===sel.id):[]     ,[sel,mar]);
  const selPats  = useMemo(()=>sel?pats.filter(p=>sel.assignedPats.includes(p.id)):[],[sel,pats]);
  const selDoc   = sel?docs.find(d=>d.id===sel.supervisorId):null;

  const deptChart = useMemo(()=>{
    const map={}; nurses.forEach(n=>{map[n.dept]=(map[n.dept]||0)+1;});
    return Object.entries(map).map(([dept,count])=>({dept:dept.split(" ")[0],count})).sort((a,b)=>b.count-a.count).slice(0,6);
  },[nurses]);

  const taskPieData = useMemo(()=>{
    const m={}; tasks.forEach(t=>{m[t.status]=(m[t.status]||0)+1;});
    const cols={Completed:C.gr,"In Progress":C.bl,Due:C.am,Scheduled:C.teal};
    return Object.entries(m).map(([name,v])=>({name,v,color:cols[name]||C.sl}));
  },[tasks]);

  const save = () => {
    const n = {...f,id:editing?.id||`n${Date.now()}`,rating:parseFloat(f.rating)||4.5,exp:parseInt(f.exp)||1};
    if(editing){setNurses(ns=>ns.map(x=>x.id===editing.id?n:x));if(sel?.id===editing.id)setSel(n);toast("Nurse profile updated");}
    else{setNurses(ns=>[...ns,n]);toast("Nurse added");}
    setShowForm(false);setEditing(null);setF(emptyForm());
  };

  const openEdit = n=>{setEditing(n);setF({...n});setShowForm(true);setSel(null);};

  const del = ()=>{
    setNurses(ns=>ns.filter(n=>n.id!==delTgt.id));
    if(sel?.id===delTgt.id)setSel(null);
    toast("Nurse removed","warn");setDelTgt(null);
  };

  const toggleTask = tid=>{
    setTasks(ts=>ts.map(t=>{
      if(t.id!==tid)return t;
      const next=t.status==="Completed"?"In Progress":t.status==="In Progress"?"Completed":"Completed";
      return {...t,status:next};
    }));
    toast("Task updated");
  };

  const updateStatus = (id,s)=>{
    setNurses(ns=>ns.map(n=>n.id===id?{...n,status:s}:n));
    if(sel?.id===id)setSel(x=>({...x,status:s}));
    toast(`Status → ${s}`);
  };

  const exportCSV = ()=>{
    const hdr=["Name","License","Dept","Ward","Shift","Rank","Status","Exp","Rating","Patients","Phone","Email"];
    const rows=filtered.map(n=>[n.name,n.license,n.dept,n.ward,n.shift,n.rank,n.status,n.exp,n.rating,n.assignedPats.length,n.phone,n.email]);
    const csv=[hdr,...rows].map(r=>r.map(x=>`"${x}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv);a.download="nurses.csv";a.click();
    toast("CSV exported");
  };

  const SH = ({k,label})=>(
    <th onClick={()=>{if(sortK===k)setSortD(d=>-d);else{setSortK(k);setSortD(1);}}} style={{textAlign:"left",padding:"11px 14px",color:sortK===k?C.teal:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`,whiteSpace:"nowrap",cursor:"pointer",userSelect:"none"}}>
      {label}{sortK===k?sortD===1?" ↑":" ↓":""}
    </th>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* On-leave alert */}
      {nurses.some(n=>n.status==="On Leave")&&(
        <div style={{background:C.abg,border:`1px solid #f5d98a`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>⚠️</span>
          <div style={{flex:1}}>
            <span style={{fontSize:13,fontWeight:700,color:C.am}}>Staffing Alert — </span>
            <span style={{fontSize:13,color:C.am}}>{nurses.filter(n=>n.status==="On Leave").map(n=>n.name).join(", ")} currently on leave. Review ward coverage.</span>
          </div>
          <Btn ch="View Schedule →" v="amber" sz="sm" onClick={()=>navigate("/schedule")}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Total Nurses",    value:nurses.length,                                       icon:"👩‍⚕️",color:C.teal},
          {label:"On Duty Now",     value:nurses.filter(n=>n.status==="On Duty").length,        icon:"✅",   color:C.gr},
          {label:"Patients Covered",value:nurses.reduce((s,n)=>s+n.assignedPats.length,0),    icon:"🛏️",  color:C.bl},
          {label:"Tasks Today",     value:tasks.length,                                         icon:"📋",  color:C.am},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-16,right:-16,width:70,height:70,borderRadius:"50%",background:`${s.color}18`}}/>
            <div style={{width:38,height:38,borderRadius:11,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:10}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:26,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11.5,color:C.mu,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1.3fr 1fr",gap:18}}>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Nurses by Department</div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={deptChart} barSize={28}>
              <XAxis dataKey="dept" tick={{fontSize:11,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="count" fill={C.teal} radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:4}}>Task Status Overview</div>
          <div style={{fontSize:11,color:C.mu,marginBottom:10}}>All nurse tasks today</div>
          <div style={{display:"flex",justifyContent:"center"}}>
            <ResponsiveContainer width="100%" height={130}>
              <PieChart>
                <Pie data={taskPieData} dataKey="v" cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3}>
                  {taskPieData.map((d,i)=><Cell key={i} fill={d.color}/>)}
                </Pie>
                <Tooltip contentStyle={{borderRadius:10,fontSize:12}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center"}}>
            {taskPieData.map(d=>(
              <div key={d.name} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.sl}}>
                <span style={{width:8,height:8,borderRadius:2,background:d.color,display:"inline-block"}}/>
                {d.name} <strong style={{color:C.navy}}>({d.v})</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls + Table */}
      <div style={card}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:16}}>
          <Srch val={q} set={v=>{setQ(v);setPage(1);}} ph="Search nurses, ward, rank, dept…" w={260}/>
          <select value={shiftF} onChange={e=>{setShiftF(e.target.value);setPage(1);}} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            <option>All</option>
            {SHIFTS.map(s=><option key={s}>{s}</option>)}
          </select>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <Btn ch="📥 Export CSV" v="outline" sz="sm" onClick={exportCSV}/>
            <Btn ch="+ Add Nurse" v="primary" sz="sm" onClick={()=>{setEditing(null);setF(emptyForm());setShowForm(true);}}/>
          </div>
        </div>

        {/* Status chips */}
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {["All","On Duty","Off Duty","On Leave"].map(s=>(
            <button key={s} onClick={()=>{setStatusF(s);setPage(1);}}
              style={{padding:"6px 16px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:statusF===s?(s==="On Duty"?C.gr:s==="Off Duty"?"#546e7a":s==="On Leave"?C.am:C.teal):C.tf,color:statusF===s?"#fff":C.sl,transition:"all .18s"}}>
              {s} ({counts[s]})
            </button>
          ))}
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
            <thead><tr style={{background:C.tf}}>
              <SH k="name" label="Nurse"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Dept / Ward</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Shift</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Rank</th>
              <SH k="patients" label="Patients"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Status</th>
              <SH k="rating" label="Rating"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Actions</th>
            </tr></thead>
            <tbody>
              {paged.map((n,i)=>(
                <tr key={n.id} style={{borderBottom:`1px solid ${C.tf}`,background:n.status==="On Leave"?C.abg+"55":i%2===0?C.wh:C.ow,transition:"background .15s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=C.tb}
                  onMouseLeave={e=>e.currentTarget.style.background=n.status==="On Leave"?C.abg+"55":i%2===0?C.wh:C.ow}>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{position:"relative",flexShrink:0}}>
                        <Av src={n.img} name={n.name} size={38}/>
                        <span style={{position:"absolute",bottom:0,right:0,width:11,height:11,borderRadius:"50%",background:n.status==="On Duty"?C.gl:n.status==="On Leave"?C.am:C.gh,border:"2px solid white"}}/>
                      </div>
                      <div>
                        <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{n.name}</div>
                        <div style={{fontSize:11,color:C.mu}}>{n.license}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{fontSize:13,fontWeight:600,color:C.navy}}>{n.dept}</div>
                    <div style={{fontSize:11,color:C.mu}}>{n.ward}</div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{fontSize:12,color:C.sl}}>{n.shift.split("(")[0].trim()}</div>
                    <div style={{fontSize:11,color:C.mu}}>{n.shift.match(/\((.+)\)/)?.[1]||""}</div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{fontSize:12.5,fontWeight:600,color:C.navy}}>{n.rank}</div>
                    <div style={{fontSize:11,color:C.mu}}>{n.exp}y exp</div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:26,height:26,borderRadius:"50%",background:C.grd,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:12,flexShrink:0}}>{n.assignedPats.length}</div>
                      <div style={{flex:1,minWidth:50}}><PBar val={n.assignedPats.length} max={4} color={n.assignedPats.length>=3?C.rl:C.teal}/></div>
                    </div>
                  </td>
                  <td style={{padding:"12px 14px"}}><SPill s={n.status}/></td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:4}}>
                      <span style={{fontSize:12,fontWeight:700,color:C.am}}>★</span>
                      <span style={{fontSize:13,fontWeight:700,color:C.navy,marginLeft:2}}>{n.rating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",gap:6}}>
                      <Btn ch="View" v="ghost" sz="sm" onClick={()=>{setSel(n);setTab("profile");}}/>
                      <Btn ch="Edit" v="outline" sz="sm" onClick={()=>openEdit(n)}/>
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length===0&&<tr><td colSpan={8} style={{padding:"40px",textAlign:"center",color:C.mu,fontSize:13}}>No nurses match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPage}/>
      </div>

      {/* ─── DETAIL MODAL ─── */}
      {sel&&(
        <Modal title={sel.name} sub={`${sel.rank} · ${sel.dept} · ${sel.ward}`} onClose={()=>setSel(null)} width={720}>
          {/* Hero banner */}
          <div style={{background:C.gnv,borderRadius:16,padding:"20px 22px",marginBottom:20,display:"flex",gap:16,alignItems:"center"}}>
            <div style={{position:"relative"}}>
              <Av src={sel.img} name={sel.name} size={70}/>
              <span style={{position:"absolute",bottom:2,right:2,width:15,height:15,borderRadius:"50%",background:sel.status==="On Duty"?C.gl:sel.status==="On Leave"?C.am:C.gh,border:"3px solid white"}}/>
            </div>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:19,color:"#fff"}}>{sel.name}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.55)",marginTop:2}}>{sel.rank} · {sel.license}</div>
              <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
                <SPill s={sel.status}/>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.8)"}}>★ {sel.rating.toFixed(1)}</span>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.8)"}}>{sel.exp}y Exp</span>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.8)"}}>{selPats.length} Patients</span>
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {["On Duty","Off Duty","On Leave"].map(s=>(
                <button key={s} onClick={()=>updateStatus(sel.id,s)}
                  style={{padding:"5px 12px",borderRadius:9,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"inherit",background:sel.status===s?C.teal:"rgba(255,255,255,.12)",color:sel.status===s?"#fff":"rgba(255,255,255,.7)"}}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div style={{display:"flex",gap:2,marginBottom:18,borderBottom:`1px solid ${C.bo}`,overflowX:"auto"}}>
            {["profile","patients","tasks","medications","schedule"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 16px",border:"none",cursor:"pointer",fontWeight:700,fontSize:12.5,fontFamily:"inherit",background:"transparent",color:tab===t?C.teal:C.mu,borderBottom:tab===t?`2.5px solid ${C.teal}`:"2.5px solid transparent",whiteSpace:"nowrap"}}>
                {t==="medications"?"MAR":t.charAt(0).toUpperCase()+t.slice(1)}
              </button>
            ))}
          </div>

          {/* Profile */}
          {tab==="profile"&&(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
                <IF label="Phone"      value={sel.phone}/>
                <IF label="Email"      value={sel.email}/>
                <IF label="Department" value={sel.dept}/>
                <IF label="Ward"       value={sel.ward}/>
                <IF label="Shift"      value={sel.shift}/>
                <IF label="License"    value={sel.license}/>
                <IF label="Experience" value={`${sel.exp} years`}/>
                <IF label="Rating"     value={`★ ${sel.rating.toFixed(1)} / 5.0`}/>
              </div>
              <div style={{marginTop:8}}>
                <div style={{fontSize:10.5,color:C.mu,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Clinical Skills</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {sel.skills.length>0?sel.skills.map(sk=>(
                    <span key={sk} style={{fontSize:12,fontWeight:600,padding:"4px 12px",borderRadius:20,background:C.tb,color:C.td}}>{sk}</span>
                  )):<span style={{fontSize:12,color:C.gh}}>No skills recorded</span>}
                </div>
              </div>
              {selDoc&&(
                <div style={{marginTop:16,padding:"14px 16px",background:C.tf,borderRadius:13,border:`1px solid ${C.bo}`}}>
                  <div style={{fontSize:10.5,color:C.mu,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Supervising Doctor</div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <Av src={selDoc.img} name={selDoc.name} size={38}/>
                    <div><div style={{fontWeight:700,fontSize:13,color:C.navy}}>{selDoc.name}</div><div style={{fontSize:11,color:C.mu}}>{selDoc.spec}</div></div>
                    <Btn ch="View Profile →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/doctors");}} style={{marginLeft:"auto"}}/>
                  </div>
                </div>
              )}
              <div style={{display:"flex",gap:10,marginTop:18}}>
                <Btn ch="✏️ Edit Profile" v="primary" onClick={()=>openEdit(sel)}/>
                <Btn ch="🗑️ Remove Nurse" v="danger" onClick={()=>{setSel(null);setDelTgt(sel);}}/>
              </div>
            </div>
          )}

          {/* Patients */}
          {tab==="patients"&&(
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:14}}>{selPats.length} assigned patient{selPats.length!==1?"s":""}</div>
              {selPats.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No patients currently assigned</div>}
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {selPats.map(p=>{
                  const v=vitals?.[p.id];
                  const trendColor=v?.trend==="critical"?C.re:v?.trend==="improving"?C.gr:C.teal;
                  return(
                    <div key={p.id} style={{background:C.tf,borderRadius:14,padding:"14px 16px",border:`1px solid ${p.status==="Critical"?C.rl:C.bo}`,display:"flex",gap:14,alignItems:"flex-start"}}>
                      <Av src={p.img} name={p.name} size={44}/>
                      <div style={{flex:1}}>
                        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
                          <div style={{fontWeight:700,fontSize:14,color:C.navy}}>{p.name}</div>
                          <Badge s={p.status}/>
                          {v&&<span style={{fontSize:10.5,fontWeight:700,color:trendColor,background:`${trendColor}18`,padding:"2px 8px",borderRadius:20}}>● {v.trend}</span>}
                        </div>
                        <div style={{fontSize:12,color:C.mu,marginBottom:8}}>{p.diagnosis} · {p.ward} {p.room}</div>
                        {v&&(
                          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                            {[["BP",v.bp],["HR",`${v.hr}bpm`],["Temp",`${v.temp}°C`],["O₂",`${v.o2}%`],["Pain",`${v.pain}/10`]].map(([lbl,val])=>(
                              <div key={lbl} style={{textAlign:"center",background:C.wh,borderRadius:8,padding:"5px 10px",border:`1px solid ${C.bo}`}}>
                                <div style={{fontSize:9,color:C.mu,fontWeight:700,textTransform:"uppercase"}}>{lbl}</div>
                                <div style={{fontSize:13,fontWeight:800,color:C.navy,marginTop:1}}>{val}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <Btn ch="Record →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/patients");}}/>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tasks */}
          {tab==="tasks"&&(
            <div>
              <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
                {TASK_CATS.map(c=>(
                  <button key={c} onClick={()=>setTCat(c)} style={{padding:"5px 12px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:11.5,fontFamily:"inherit",background:tCat===c?C.teal:C.tf,color:tCat===c?"#fff":C.sl}}>
                    {c}
                  </button>
                ))}
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selTasks.filter(t=>tCat==="All"||t.category===tCat).map(t=>{
                  const pat=pats.find(p=>p.id===t.patientId);
                  const pc=t.priority==="Urgent"?C.re:t.priority==="High"?C.am:C.sl;
                  return(
                    <div key={t.id} style={{background:t.status==="Completed"?C.gbg:t.priority==="Urgent"?`${C.rbg}88`:C.tf,borderRadius:12,padding:"12px 14px",border:`1px solid ${t.status==="Completed"?`${C.gl}44`:C.bo}`,display:"flex",gap:12,alignItems:"flex-start"}}>
                      <button onClick={()=>toggleTask(t.id)} style={{width:22,height:22,borderRadius:7,border:`2px solid ${t.status==="Completed"?C.gl:C.gh}`,background:t.status==="Completed"?C.gl:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0,marginTop:2}}>
                        {t.status==="Completed"&&<svg width={12} height={12} fill="none" stroke="#fff" strokeWidth={3} viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>}
                      </button>
                      <div style={{flex:1}}>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2,flexWrap:"wrap"}}>
                          <span style={{fontWeight:700,fontSize:13,color:C.navy,textDecoration:t.status==="Completed"?"line-through":"none",opacity:t.status==="Completed"?.6:1}}>{t.title}</span>
                          <span style={{fontSize:10,fontWeight:700,color:pc,background:`${pc}18`,padding:"1px 7px",borderRadius:20}}>{t.priority}</span>
                          <Badge s={t.status}/>
                        </div>
                        <div style={{fontSize:11.5,color:C.mu}}>{t.category} · Due {t.due.split(" ")[1]}{pat?` · ${pat.name}`:""}</div>
                        {t.notes&&<div style={{fontSize:11.5,color:C.sl,marginTop:3,fontStyle:"italic"}}>{t.notes}</div>}
                      </div>
                    </div>
                  );
                })}
                {selTasks.filter(t=>tCat==="All"||t.category===tCat).length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu,fontSize:13}}>No tasks in this category</div>}
              </div>
            </div>
          )}

          {/* MAR */}
          {tab==="medications"&&(
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:14}}>Medication Administration Record — Today</div>
              {selMar.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No medication records today</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selMar.map(m=>{
                  const pat=pats.find(p=>p.id===m.patientId);
                  const sc=SCFG[m.status]||{c:C.sl,bg:"#eceff1"};
                  return(
                    <div key={m.id} style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                      <div style={{width:42,height:42,borderRadius:11,background:sc.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>💊</div>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{m.medication}</div>
                        <div style={{fontSize:11.5,color:C.mu}}>{m.route} · {m.time} · {pat?.name||m.patientId}</div>
                        {m.notes&&<div style={{fontSize:11,color:C.sl,marginTop:2}}>{m.notes}</div>}
                      </div>
                      <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:sc.bg,color:sc.c}}>{m.status}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Schedule */}
          {tab==="schedule"&&(
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:14}}>Weekly Schedule — July 2028</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:8}}>
                {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i)=>{
                  const dates=[15,16,17,18,19,20,21];
                  const isToday=i===6;
                  const on=i<5;
                  return(
                    <div key={day} style={{background:isToday?C.tb:on?`${C.gbg}88`:C.tf,borderRadius:12,padding:"12px 6px",textAlign:"center",border:`1px solid ${isToday?C.tl:C.bo}`}}>
                      <div style={{fontSize:10.5,fontWeight:700,color:isToday?C.teal:C.mu,textTransform:"uppercase",marginBottom:4}}>{day}</div>
                      <div style={{fontSize:14,fontWeight:800,color:C.navy,marginBottom:6}}>{dates[i]}</div>
                      {on
                        ?<div style={{fontSize:9.5,fontWeight:700,padding:"3px 4px",borderRadius:8,background:C.gbg,color:C.gr}}>Duty</div>
                        :<div style={{fontSize:9.5,fontWeight:700,padding:"3px 4px",borderRadius:8,background:"#eceff1",color:C.sl}}>Off</div>
                      }
                    </div>
                  );
                })}
              </div>
              <div style={{marginTop:14,padding:"12px 16px",background:C.tf,borderRadius:12,border:`1px solid ${C.bo}`}}>
                <div style={{fontSize:12,color:C.navy,fontWeight:600}}>Current Shift: <span style={{color:C.teal}}>{sel.shift}</span></div>
                <div style={{fontSize:11,color:C.mu,marginTop:2}}>5 days scheduled · {sel.assignedPats.length} patients assigned</div>
              </div>
              <div style={{marginTop:10}}>
                <Btn ch="Full Schedule →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/schedule");}}/>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Add/Edit Form */}
      {showForm&&(
        <Modal title={editing?"Edit Nurse":"Add Nurse"} sub="Complete all required fields" onClose={()=>{setShowForm(false);setEditing(null);}} width={680}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <FIn label="Full Name" value={f.name} onChange={v=>upd("name",v)} req placeholder="e.g. Patricia Cole"/>
            <FIn label="License No." value={f.license} onChange={v=>upd("license",v)} placeholder="e.g. NUR-001"/>
            <FIn label="Department" value={f.dept} onChange={v=>upd("dept",v)} opts={DEPTLIST}/>
            <FIn label="Ward" value={f.ward} onChange={v=>upd("ward",v)} opts={WARDS}/>
            <FIn label="Shift" value={f.shift} onChange={v=>upd("shift",v)} opts={SHIFTS}/>
            <FIn label="Rank" value={f.rank} onChange={v=>upd("rank",v)} opts={RANKS}/>
            <FIn label="Status" value={f.status} onChange={v=>upd("status",v)} opts={["On Duty","Off Duty","On Leave"]}/>
            <FIn label="Experience (yrs)" value={f.exp} onChange={v=>upd("exp",v)} type="number"/>
            <FIn label="Rating (1–5)" value={f.rating} onChange={v=>upd("rating",v)} type="number"/>
            <FIn label="Phone" value={f.phone} onChange={v=>upd("phone",v)} placeholder="+1 555-XXXX"/>
            <FIn label="Email" col="1 / -1" value={f.email} onChange={v=>upd("email",v)} placeholder="nurse@wellnest.com"/>
            <FIn label="Avatar URL (optional)" col="1 / -1" value={f.img} onChange={v=>upd("img",v)} placeholder="https://i.pravatar.cc/80?img=XX"/>
          </div>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Clinical Skills</label>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {SKILL_OPTS.map(sk=>{
                const on=f.skills.includes(sk);
                return(
                  <button key={sk} onClick={()=>upd("skills",on?f.skills.filter(s=>s!==sk):[...f.skills,sk])}
                    style={{padding:"4px 12px",borderRadius:20,border:`1.5px solid ${on?C.teal:C.bo}`,cursor:"pointer",fontSize:11.5,fontWeight:600,background:on?C.tb:C.tf,color:on?C.teal:C.sl,fontFamily:"inherit"}}>
                    {on?"✓ ":""}{sk}
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn ch="Cancel" v="outline" onClick={()=>{setShowForm(false);setEditing(null);}}/>
            <Btn ch={editing?"Save Changes":"Add Nurse"} v="primary" onClick={save} dis={!f.name.trim()}/>
          </div>
        </Modal>
      )}

      {delTgt&&<Confirm title="Remove Nurse" msg={`Remove ${delTgt.name} from the system? This cannot be undone.`} onOk={del} onCancel={()=>setDelTgt(null)}/>}
    </div>
  );
}
