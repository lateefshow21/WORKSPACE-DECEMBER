import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, Av, FIn, PBar } from "../components";

const STATUSES = ["All","Admitted","Critical","Recovering","Outpatient","Surgery","Discharged"];
const WARDS    = ["All","Ward A","Ward B","Ward C","Ward D","ICU"];
const BLOOD    = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const GENDERS  = ["Male","Female","Other"];
const PER      = 8;

const emptyPat = () => ({
  name:"",dob:"",age:"",gender:"Female",blood:"A+",phone:"",email:"",
  admitted:"2028-07-21",ward:"Ward B",room:"",doctorId:"d1",nurseId:"n1",
  doctor:"Dr. Petra Winsbury",diagnosis:"",status:"Admitted",
  weight:"",height:"",allergies:"",notes:"",img:"",deptId:"dept1",
});

const TIMELINE = {
  p1:[{t:"2028-07-21 08:00",icon:"💊",ev:"Amlodipine 5mg administered",tag:"Medication"},{t:"2028-07-20 12:00",icon:"🩺",ev:"BP reading: 138/86 mmHg recorded",tag:"Vitals"},{t:"2028-07-19 14:00",icon:"🔬",ev:"Blood panel results reviewed",tag:"Lab"},{t:"2028-07-18 10:00",icon:"🏥",ev:"Admitted to Ward B, Room B-204",tag:"Admission"}],
  p2:[{t:"2028-07-21 09:30",icon:"🦴",ev:"Wound dressing changed by Nurse Kapoor",tag:"Wound Care"},{t:"2028-07-20 10:00",icon:"🦴",ev:"Physiotherapy session completed",tag:"Therapy"},{t:"2028-07-19 15:00",icon:"🔬",ev:"X-ray images uploaded to portal",tag:"Imaging"},{t:"2028-07-19 09:00",icon:"🏥",ev:"Admitted to Ward A, Room A-102",tag:"Admission"}],
  p3:[{t:"2028-07-21 10:55",icon:"🚨",ev:"HR spiked to 128 — Dr. Martinez alerted",tag:"Alert"},{t:"2028-07-21 07:00",icon:"❤️",ev:"Cardiac monitor review — rhythm irregular",tag:"Monitoring"},{t:"2028-07-20 11:00",icon:"💉",ev:"IV amiodarone infusion started",tag:"Medication"},{t:"2028-07-20 08:00",icon:"🏥",ev:"Emergency transfer to ICU-3",tag:"Transfer"}],
  p4:[{t:"2028-07-21 08:00",icon:"💨",ev:"Nebuliser therapy — salbutamol given",tag:"Therapy"},{t:"2028-07-20 18:00",icon:"🌡️",ev:"Temp 37.0°C — improving from 37.6°C",tag:"Vitals"},{t:"2028-07-17 11:00",icon:"🏥",ev:"Admitted to Ward C, Room C-310",tag:"Admission"}],
  p5:[{t:"2028-07-20 14:00",icon:"🔬",ev:"Patch test confirmed fragrance allergy",tag:"Lab"},{t:"2028-07-20 10:00",icon:"💊",ev:"Betamethasone cream prescribed",tag:"Medication"},{t:"2028-07-20 09:00",icon:"🏥",ev:"Outpatient visit — Dermatology clinic",tag:"Visit"}],
  p6:[{t:"2028-07-10 14:00",icon:"🚪",ev:"Discharged — topiramate 50mg prescribed",tag:"Discharge"},{t:"2028-07-10 11:00",icon:"🧠",ev:"MRI results: no new lesions found",tag:"Imaging"},{t:"2028-07-07 09:00",icon:"🏥",ev:"Admitted for cluster migraine episode",tag:"Admission"}],
  p7:[{t:"2028-07-21 09:00",icon:"💉",ev:"IV Normal Saline 1L running — checked",tag:"Medication"},{t:"2028-07-21 06:00",icon:"🌡️",ev:"Temp 38.6°C — paracetamol IV given",tag:"Vitals"},{t:"2028-07-20 07:00",icon:"🏥",ev:"Admitted to Ward A, Room A-108",tag:"Admission"}],
  p8:[{t:"2028-07-21 08:30",icon:"💊",ev:"Aspirin 100mg administered by Nurse Tremblay",tag:"Medication"},{t:"2028-07-20 10:00",icon:"❤️",ev:"ECG: sinus rhythm, no new changes",tag:"Monitoring"},{t:"2028-07-15 12:00",icon:"🏥",ev:"Admitted post stent — Ward D, Room D-401",tag:"Admission"}],
  p9:[{t:"2028-07-21 10:00",icon:"🩹",ev:"Post-appendectomy wound check — clean",tag:"Wound Care"},{t:"2028-07-21 06:00",icon:"🏥",ev:"Appendectomy completed successfully",tag:"Surgery"},{t:"2028-07-21 00:00",icon:"🔬",ev:"Pre-op labs cleared — NPO maintained",tag:"Lab"}],
  p10:[{t:"2028-07-21 09:00",icon:"👁️",ev:"IOP measured: 16mmHg — stable",tag:"Monitoring"},{t:"2028-07-19 10:00",icon:"💊",ev:"Timolol 0.5% drops administered",tag:"Medication"},{t:"2028-07-19 09:00",icon:"🏥",ev:"Outpatient visit — Ophthalmology",tag:"Visit"}],
  p11:[{t:"2028-07-21 08:00",icon:"🩸",ev:"Fasting glucose: 9.2mmol/L recorded",tag:"Vitals"},{t:"2028-07-21 07:00",icon:"💉",ev:"Insulin Glargine 20U scheduled tonight",tag:"Medication"},{t:"2028-07-21 00:00",icon:"🏥",ev:"Admitted for diabetes management",tag:"Admission"}],
  p12:[{t:"2028-07-22 15:00",icon:"🧘",ev:"CBT session scheduled with Dr. Osei",tag:"Therapy"},{t:"2028-07-22 10:00",icon:"💊",ev:"Lorazepam 0.5mg PRN prescribed",tag:"Medication"},{t:"2028-07-22 08:00",icon:"🏥",ev:"Admitted to Ward B, Room B-212",tag:"Admission"}],
  p13:[{t:"2028-07-21 08:00",icon:"💊",ev:"Furosemide 40mg IV given — fluid balance checked",tag:"Medication"},{t:"2028-07-20 22:00",icon:"🚨",ev:"CRITICAL — BP dropped to 88/55 mmHg",tag:"Alert"},{t:"2028-07-20 10:00",icon:"🏥",ev:"Admitted for heart failure — Ward D-404",tag:"Admission"}],
  p14:[{t:"2028-07-22 09:00",icon:"🦴",ev:"MRI results received — disc herniation confirmed",tag:"Imaging"},{t:"2028-07-22 07:00",icon:"💊",ev:"Physiotherapy referral submitted",tag:"Therapy"},{t:"2028-07-22 00:00",icon:"🏥",ev:"Admitted Ward A, Room A-110",tag:"Admission"}],
  p15:[{t:"2028-07-23 10:00",icon:"💊",ev:"Ondansetron 8mg pre-chemo anti-emetic given",tag:"Medication"},{t:"2028-07-23 08:00",icon:"🔬",ev:"Pre-chemo CBC and renal panel completed",tag:"Lab"},{t:"2028-07-23 00:00",icon:"🏥",ev:"Admitted Ward C, Room C-306 — Chemo Cycle 3",tag:"Admission"}],
};

export default function Patients() {
  const { pats, setPats, docs, nurses, vitals, tasks, appts, pays, toast } = useC();
  const navigate = useNavigate();

  const [q,       setQ]       = useState("");
  const [statusF, setStatusF] = useState("All");
  const [wardF,   setWardF]   = useState("All");
  const [sortK,   setSortK]   = useState("name");
  const [sortD,   setSortD]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [sel,     setSel]     = useState(null);
  const [tab,     setTab]     = useState("overview");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTgt,  setDelTgt]  = useState(null);
  const [f,       setF]       = useState(emptyPat());

  const upd = (k,v) => setF(p => ({...p,[k]:v}));

  const statusCounts = useMemo(()=>{
    const m={All:pats.length};
    STATUSES.slice(1).forEach(s=>{m[s]=pats.filter(p=>p.status===s).length;});
    return m;
  },[pats]);

  const filtered = useMemo(()=>{
    let r=pats.filter(p=>{
      if(q&&![p.name,p.diagnosis,p.room,p.doctor].some(x=>(x||"").toLowerCase().includes(q.toLowerCase())))return false;
      if(statusF!=="All"&&p.status!==statusF)return false;
      if(wardF  !=="All"&&p.ward  !==wardF)return false;
      return true;
    });
    r.sort((a,b)=>{
      if(sortK==="name")   return sortD*a.name.localeCompare(b.name);
      if(sortK==="age")    return sortD*(a.age-b.age);
      if(sortK==="admitted")return sortD*a.admitted.localeCompare(b.admitted);
      return 0;
    });
    return r;
  },[pats,q,statusF,wardF,sortK,sortD]);

  const paged = filtered.slice((page-1)*PER,page*PER);

  const selDoc   = sel ? docs.find(d=>d.id===sel.doctorId) : null;
  const selNurse = sel ? nurses?.find(n=>n.id===sel.nurseId) : null;
  const selVitals= sel ? vitals?.[sel.id] : null;
  const selTasks = sel ? (tasks||[]).filter(t=>t.patientId===sel.id) : [];
  const selAppts = sel ? appts.filter(a=>a.patientId===sel.id) : [];
  const selPays  = sel ? pays.filter(p=>p.patientId===sel.id) : [];
  const selTimeline = sel ? (TIMELINE[sel.id]||[]) : [];

  const save = () => {
    const pat = {...f, id:editing?.id||`p${Date.now()}`};
    if(editing){
      setPats(ps=>ps.map(p=>p.id===editing.id?pat:p));
      if(sel?.id===editing.id)setSel(pat);
      toast("Patient record updated");
    } else {
      setPats(ps=>[...ps,pat]);
      toast("Patient added");
    }
    setShowAdd(false); setEditing(null); setF(emptyPat());
  };

  const openEdit = p => { setEditing(p); setF({...p}); setShowAdd(true); setSel(null); };

  const delPat = () => {
    setPats(ps=>ps.filter(p=>p.id!==delTgt.id));
    if(sel?.id===delTgt.id)setSel(null);
    toast("Patient removed","warn"); setDelTgt(null);
  };

  const updateStatus = (id,s) => {
    setPats(ps=>ps.map(p=>p.id===id?{...p,status:s}:p));
    if(sel?.id===id)setSel(x=>({...x,status:s}));
    toast(`Status → ${s}`);
  };

  const exportCSV = () => {
    const hdr=["ID","Name","Age","Gender","Blood","Diagnosis","Status","Ward","Room","Doctor","Admitted","Phone","Email"];
    const rows=filtered.map(p=>[p.id,p.name,p.age,p.gender,p.blood,p.diagnosis,p.status,p.ward,p.room,p.doctor,p.admitted,p.phone,p.email]);
    const csv=[hdr,...rows].map(r=>r.map(x=>`"${x||""}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv);a.download="patients.csv";a.click();
    toast("CSV exported");
  };

  const sort=(k)=>{if(sortK===k)setSortD(d=>-d);else{setSortK(k);setSortD(1);}};
  const SH=({k,label})=>(
    <th onClick={()=>sort(k)} style={{textAlign:"left",padding:"11px 14px",color:sortK===k?C.teal:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>
      {label}{sortK===k?(sortD===1?" ↑":" ↓"):""}
    </th>
  );

  const vTrendColor = t=>t==="critical"?C.re:t==="improving"||t==="recovering"?C.gr:C.teal;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Critical banner */}
      {pats.filter(p=>p.status==="Critical").length>0&&(
        <div style={{background:C.rbg,border:`1px solid #f5b8b8`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:22}}>🚨</span>
          <div style={{flex:1}}>
            <span style={{fontWeight:800,fontSize:13,color:C.re}}>Critical Alert — </span>
            <span style={{fontSize:13,color:C.re}}>{pats.filter(p=>p.status==="Critical").map(p=>`${p.name} (${p.room})`).join(", ")}</span>
          </div>
          <Btn ch="View ICU →" v="danger" sz="sm" onClick={()=>{setStatusF("Critical");setWardF("All");}}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12}}>
        {[
          {label:"Total Patients",value:pats.length,                                        icon:"👤",color:C.teal},
          {label:"Critical",      value:pats.filter(p=>p.status==="Critical").length,        icon:"🚨",color:C.re},
          {label:"In Surgery",    value:pats.filter(p=>p.status==="Surgery").length,         icon:"🔬",color:C.pu},
          {label:"Recovering",    value:pats.filter(p=>["Recovering","Admitted"].includes(p.status)).length,icon:"💊",color:C.bl},
          {label:"Discharged",    value:pats.filter(p=>p.status==="Discharged").length,      icon:"🚪",color:C.gr},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden",cursor:"pointer",padding:18}}
            onClick={()=>{setStatusF(s.label==="Total Patients"?"All":s.label==="Recovering"?"Admitted":s.label);setPage(1);}}>
            <div style={{position:"absolute",top:-14,right:-14,width:60,height:60,borderRadius:"50%",background:`${s.color}15`}}/>
            <div style={{width:34,height:34,borderRadius:10,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,marginBottom:8}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:24,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11,color:C.mu,marginTop:3}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={card}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:16}}>
          <Srch val={q} set={v=>{setQ(v);setPage(1);}} ph="Search name, diagnosis, room, doctor…" w={280}/>
          <select value={wardF} onChange={e=>{setWardF(e.target.value);setPage(1);}} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            {WARDS.map(w=><option key={w}>{w}</option>)}
          </select>
          <select value={sortK} onChange={e=>setSortK(e.target.value)} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            <option value="name">Sort: Name</option>
            <option value="age">Sort: Age</option>
            <option value="admitted">Sort: Admitted</option>
          </select>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <Btn ch="📥 Export CSV" v="outline" sz="sm" onClick={exportCSV}/>
            <Btn ch="+ Add Patient" v="primary" sz="sm" onClick={()=>{setEditing(null);setF(emptyPat());setShowAdd(true);}}/>
          </div>
        </div>

        {/* Status chips */}
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {STATUSES.map(s=>{
            const cf=SCFG[s]||{c:C.sl,bg:"#eceff1"};
            return(
              <button key={s} onClick={()=>{setStatusF(s);setPage(1);}}
                style={{padding:"6px 15px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:statusF===s?(s==="All"?C.teal:cf.c):C.tf,color:statusF===s?"#fff":(s==="All"?C.sl:cf.c),transition:"all .18s"}}>
                {s} ({statusCounts[s]||0})
              </button>
            );
          })}
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:980}}>
            <thead><tr style={{background:C.tf}}>
              <SH k="name" label="Patient"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Diagnosis</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Ward / Room</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Doctor / Nurse</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Vitals</th>
              <SH k="admitted" label="Admitted"/>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Status</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Actions</th>
            </tr></thead>
            <tbody>
              {paged.map((p,i)=>{
                const v=vitals?.[p.id];
                const nurse=nurses?.find(n=>n.id===p.nurseId);
                return(
                  <tr key={p.id} style={{borderBottom:`1px solid ${C.tf}`,background:p.status==="Critical"?`${C.rbg}55`:i%2===0?C.wh:C.ow,transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.tb}
                    onMouseLeave={e=>e.currentTarget.style.background=p.status==="Critical"?`${C.rbg}55`:i%2===0?C.wh:C.ow}>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{position:"relative",flexShrink:0}}>
                          <Av src={p.img} name={p.name} size={38}/>
                          {p.status==="Critical"&&<span style={{position:"absolute",top:-2,right:-2,width:12,height:12,borderRadius:"50%",background:C.rl,border:"2px solid white",animation:"pulse 1s infinite"}}/>}
                        </div>
                        <div>
                          <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{p.name}</div>
                          <div style={{fontSize:11,color:C.mu}}>{p.age}y · {p.gender} · {p.blood}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontSize:13,fontWeight:600,color:C.navy}}>{p.diagnosis}</div>
                      {p.allergies&&p.allergies!=="None"&&<div style={{fontSize:10.5,color:C.re,marginTop:2}}>⚠️ {p.allergies}</div>}
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontSize:13,fontWeight:700,color:C.navy}}>{p.ward}</div>
                      <div style={{fontSize:11,color:C.mu}}>{p.room}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontSize:12,fontWeight:600,color:C.navy}}>{p.doctor}</div>
                      {nurse&&<div style={{fontSize:11,color:C.mu}}>👩‍⚕️ {nurse.name}</div>}
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      {v?(
                        <div style={{display:"flex",flexDirection:"column",gap:2}}>
                          <div style={{fontSize:11.5,color:C.navy,fontWeight:600}}>BP {v.bp} · HR {v.hr}</div>
                          <span style={{fontSize:10.5,fontWeight:700,color:vTrendColor(v.trend),background:`${vTrendColor(v.trend)}15`,padding:"1px 7px",borderRadius:20,display:"inline-flex",alignItems:"center",gap:3,width:"fit-content"}}>
                            ● {v.trend}
                          </span>
                        </div>
                      ):<span style={{fontSize:11,color:C.gh}}>—</span>}
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontSize:12.5,color:C.navy,fontWeight:600}}>{p.admitted}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}><Badge s={p.status}/></td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",gap:6}}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={()=>{setSel(p);setTab("overview");}}/>
                        <Btn ch="Edit" v="outline" sz="sm" onClick={()=>openEdit(p)}/>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0&&<tr><td colSpan={8} style={{padding:"40px",textAlign:"center",color:C.mu,fontSize:13}}>No patients match filters.</td></tr>}
            </tbody>
          </table>
        </div>
        {/* Pager inline */}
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

      {/* ── Detail Modal ── */}
      {sel&&(
        <Modal title={sel.name} sub={`${sel.age}y ${sel.gender} · ${sel.blood} · ${sel.diagnosis}`} onClose={()=>setSel(null)} width={760}>
          {/* Hero */}
          <div style={{background:sel.status==="Critical"?`linear-gradient(135deg,#7f1d1d,#b91c1c)`:C.gnv,borderRadius:16,padding:"20px 22px",marginBottom:20,display:"flex",gap:16,alignItems:"center"}}>
            <Av src={sel.img} name={sel.name} size={70}/>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:19,color:"#fff"}}>{sel.name}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginTop:2}}>{sel.ward} · {sel.room} · Admitted {sel.admitted}</div>
              <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
                <Badge s={sel.status}/>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.15)",color:"#fff"}}>🩸 {sel.blood}</span>
                {sel.allergies&&sel.allergies!=="None"&&<span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(231,76,60,.4)",color:"#fff"}}>⚠️ {sel.allergies}</span>}
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {["Admitted","Critical","Recovering","Outpatient","Surgery","Discharged"].map(s=>(
                <button key={s} onClick={()=>updateStatus(sel.id,s)}
                  style={{padding:"4px 10px",borderRadius:8,border:"none",cursor:"pointer",fontSize:10.5,fontWeight:700,fontFamily:"inherit",background:sel.status===s?C.teal:"rgba(255,255,255,.12)",color:sel.status===s?"#fff":"rgba(255,255,255,.7)"}}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Vitals bar */}
          {selVitals&&(
            <div style={{display:"flex",gap:10,marginBottom:18,flexWrap:"wrap"}}>
              {[["❤️","BP",selVitals.bp],["💓","HR",`${selVitals.hr} bpm`],["🌡️","Temp",`${selVitals.temp}°C`],["💨","O₂ Sat",`${selVitals.o2}%`],["⚖️","Weight",selVitals.weight],["😣","Pain",`${selVitals.pain}/10`]].map(([ic,lbl,val])=>(
                <div key={lbl} style={{flex:1,minWidth:80,background:C.tf,borderRadius:12,padding:"10px 12px",border:`1px solid ${C.bo}`,textAlign:"center"}}>
                  <div style={{fontSize:16,marginBottom:3}}>{ic}</div>
                  <div style={{fontSize:10,color:C.mu,fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>{lbl}</div>
                  <div style={{fontSize:14,fontWeight:800,color:C.navy,marginTop:2}}>{val}</div>
                </div>
              ))}
              <div style={{flex:1,minWidth:90,background:vTrendColor(selVitals.trend)+"18",borderRadius:12,padding:"10px 12px",border:`1px solid ${vTrendColor(selVitals.trend)}44`,textAlign:"center"}}>
                <div style={{fontSize:16,marginBottom:3}}>📈</div>
                <div style={{fontSize:10,color:C.mu,fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>Trend</div>
                <div style={{fontSize:13,fontWeight:800,color:vTrendColor(selVitals.trend),marginTop:2,textTransform:"capitalize"}}>{selVitals.trend}</div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div style={{display:"flex",gap:2,marginBottom:18,borderBottom:`1px solid ${C.bo}`,overflowX:"auto"}}>
            {["overview","care team","appointments","billing","timeline"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 16px",border:"none",cursor:"pointer",fontWeight:700,fontSize:12.5,fontFamily:"inherit",background:"transparent",color:tab===t?C.teal:C.mu,borderBottom:tab===t?`2.5px solid ${C.teal}`:"2.5px solid transparent",whiteSpace:"nowrap",textTransform:"capitalize"}}>
                {t}
              </button>
            ))}
          </div>

          {/* Overview */}
          {tab==="overview"&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
              <IF label="Date of Birth"  value={sel.dob}/>
              <IF label="Age / Gender"   value={`${sel.age} years · ${sel.gender}`}/>
              <IF label="Phone"          value={sel.phone}/>
              <IF label="Email"          value={sel.email}/>
              <IF label="Weight"         value={sel.weight}/>
              <IF label="Height"         value={sel.height}/>
              <IF label="Blood Group"    value={sel.blood}/>
              <IF label="Allergies"      value={sel.allergies||"None"}/>
              <IF label="Ward / Room"    value={`${sel.ward} · ${sel.room}`}/>
              <IF label="Admitted"       value={sel.admitted}/>
              <IF label="Diagnosis"      value={sel.diagnosis} col="1 / -1"/>
              {sel.notes&&<div style={{gridColumn:"1 / -1",marginTop:4}}>
                <div style={{fontSize:10.5,color:C.mu,fontWeight:700,textTransform:"uppercase",letterSpacing:.8,marginBottom:5}}>Clinical Notes</div>
                <div style={{fontSize:13,color:C.navy,background:C.tf,padding:"12px 14px",borderRadius:11,lineHeight:1.6,border:`1px solid ${C.bo}`}}>{sel.notes}</div>
              </div>}
              <div style={{gridColumn:"1 / -1",display:"flex",gap:10,marginTop:16}}>
                <Btn ch="✏️ Edit Record" v="primary" onClick={()=>openEdit(sel)}/>
                <Btn ch="📅 Appointments" v="ghost" onClick={()=>navigate("/appointments")}/>
                <Btn ch="🗑️ Remove" v="danger" onClick={()=>{setSel(null);setDelTgt(sel);}}/>
              </div>
            </div>
          )}

          {/* Care team */}
          {tab==="care team"&&(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {selDoc&&(
                <div style={{background:C.tf,borderRadius:14,padding:"16px",border:`1px solid ${C.bo}`,display:"flex",gap:14,alignItems:"center"}}>
                  <Av src={selDoc.img} name={selDoc.name} size={52}/>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:14,color:C.navy}}>{selDoc.name}</div>
                    <div style={{fontSize:12,color:C.mu}}>{selDoc.spec} · {selDoc.dept}</div>
                    <div style={{fontSize:11.5,color:C.sl,marginTop:4}}>{selDoc.phone} · {selDoc.email}</div>
                  </div>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:10,color:C.mu,fontWeight:700,textTransform:"uppercase"}}>Role</div>
                    <div style={{fontWeight:700,fontSize:13,color:C.navy,marginTop:2}}>Attending Doctor</div>
                  </div>
                  <Btn ch="View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/doctors");}}/>
                </div>
              )}
              {selNurse&&(
                <div style={{background:C.tf,borderRadius:14,padding:"16px",border:`1px solid ${C.bo}`,display:"flex",gap:14,alignItems:"center"}}>
                  <Av src={selNurse.img} name={selNurse.name} size={52}/>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:14,color:C.navy}}>{selNurse.name}</div>
                    <div style={{fontSize:12,color:C.mu}}>{selNurse.rank} · {selNurse.dept}</div>
                    <div style={{fontSize:11.5,color:C.sl,marginTop:4}}>{selNurse.phone} · {selNurse.shift}</div>
                  </div>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:10,color:C.mu,fontWeight:700,textTransform:"uppercase"}}>Role</div>
                    <div style={{fontWeight:700,fontSize:13,color:C.teal,marginTop:2}}>Assigned Nurse</div>
                  </div>
                  <Btn ch="View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/nurses");}}/>
                </div>
              )}
              {selTasks.length>0&&(
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:8}}>Active Nursing Tasks ({selTasks.length})</div>
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {selTasks.map(t=>(
                      <div key={t.id} style={{background:C.tf,borderRadius:10,padding:"10px 14px",border:`1px solid ${C.bo}`,display:"flex",alignItems:"center",gap:10}}>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:600,fontSize:12.5,color:C.navy}}>{t.title}</div>
                          <div style={{fontSize:11,color:C.mu}}>{t.category} · Due {t.due.split(" ")[1]}</div>
                        </div>
                        <Badge s={t.status}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Appointments */}
          {tab==="appointments"&&(
            <div>
              {selAppts.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No appointments found</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selAppts.map(a=>(
                  <div key={a.id} style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                    <div style={{width:44,height:44,borderRadius:12,background:C.tb,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>📅</div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{a.treatment}</div>
                      <div style={{fontSize:12,color:C.mu}}>{a.date} at {a.time} · {a.doctor}</div>
                      {a.notes&&<div style={{fontSize:11.5,color:C.sl,marginTop:3}}>{a.notes}</div>}
                    </div>
                    <Badge s={a.status}/>
                  </div>
                ))}
              </div>
              <div style={{marginTop:14}}>
                <Btn ch="Manage Appointments →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/appointments");}}/>
              </div>
            </div>
          )}

          {/* Billing */}
          {tab==="billing"&&(
            <div>
              {selPays.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No invoices found</div>}
              {selPays.map(inv=>{
                const pct=inv.amount>0?Math.round((inv.paid/inv.amount)*100):0;
                return(
                  <div key={inv.id} style={{background:C.tf,borderRadius:12,padding:"14px 16px",border:`1px solid ${C.bo}`,marginBottom:10}}>
                    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy,flex:1}}>{inv.service}</div>
                      <Badge s={inv.status}/>
                    </div>
                    <div style={{fontSize:12,color:C.mu,marginBottom:8}}>{inv.id} · {inv.date} · {inv.method}</div>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{flex:1,height:7,background:C.bo,borderRadius:6,overflow:"hidden"}}>
                        <div style={{width:`${pct}%`,height:"100%",background:pct===100?C.gr:C.teal,borderRadius:6}}/>
                      </div>
                      <span style={{fontSize:12,fontWeight:700,color:C.navy,whiteSpace:"nowrap"}}>${inv.paid.toLocaleString()} / ${inv.amount.toLocaleString()}</span>
                    </div>
                    {inv.notes&&<div style={{fontSize:11,color:C.sl,marginTop:6}}>{inv.notes}</div>}
                  </div>
                );
              })}
              <Btn ch="Payments Page →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/payments");}}/>
            </div>
          )}

          {/* Timeline */}
          {tab==="timeline"&&(
            <div>
              {selTimeline.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No timeline events</div>}
              <div style={{position:"relative",paddingLeft:28}}>
                <div style={{position:"absolute",left:10,top:8,bottom:8,width:2,background:C.bo,borderRadius:2}}/>
                {selTimeline.map((ev,i)=>{
                  const tagCol={Alert:C.re,Medication:C.teal,Vitals:C.bl,Lab:C.pu,Admission:C.navy,Discharge:C.gr,Monitoring:C.am,Transfer:C.rl,Therapy:C.teal,Imaging:C.navy,"Wound Care":C.gr,Surgery:C.pu,Visit:C.teal}[ev.tag]||C.teal;
                  return(
                    <div key={i} style={{position:"relative",marginBottom:14}}>
                      <div style={{position:"absolute",left:-24,top:8,width:14,height:14,borderRadius:"50%",background:tagCol,border:"3px solid white",boxShadow:`0 0 0 2px ${tagCol}44`}}/>
                      <div style={{background:ev.tag==="Alert"?`${C.rbg}88`:C.tf,borderRadius:11,padding:"10px 14px",border:`1px solid ${ev.tag==="Alert"?"#f5b8b8":C.bo}`}}>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2}}>
                          <span style={{fontSize:16}}>{ev.icon}</span>
                          <span style={{fontWeight:700,fontSize:13,color:C.navy,flex:1}}>{ev.ev}</span>
                          <span style={{fontSize:10,fontWeight:700,color:tagCol,background:`${tagCol}18`,padding:"1px 7px",borderRadius:20}}>{ev.tag}</span>
                        </div>
                        <div style={{fontSize:11,color:C.mu,marginLeft:24}}>{ev.t}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Add/Edit Form */}
      {showAdd&&(
        <Modal title={editing?"Edit Patient":"Add Patient"} sub="Complete all required fields" onClose={()=>{setShowAdd(false);setEditing(null);}} width={720}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <FIn label="Full Name"     value={f.name}      onChange={v=>upd("name",v)} req placeholder="Full legal name"/>
            <FIn label="Date of Birth" value={f.dob}       onChange={v=>upd("dob",v)} type="date"/>
            <FIn label="Age"           value={f.age}       onChange={v=>upd("age",v)} type="number"/>
            <FIn label="Gender"        value={f.gender}    onChange={v=>upd("gender",v)} opts={GENDERS}/>
            <FIn label="Blood Group"   value={f.blood}     onChange={v=>upd("blood",v)} opts={BLOOD}/>
            <FIn label="Phone"         value={f.phone}     onChange={v=>upd("phone",v)} placeholder="+1 555-XXXX"/>
            <FIn label="Email"         value={f.email}     onChange={v=>upd("email",v)} placeholder="patient@mail.com" col="1 / -1"/>
            <FIn label="Admitted"      value={f.admitted}  onChange={v=>upd("admitted",v)} type="date"/>
            <FIn label="Ward"          value={f.ward}      onChange={v=>upd("ward",v)} opts={["Ward A","Ward B","Ward C","Ward D","ICU","—"]}/>
            <FIn label="Room"          value={f.room}      onChange={v=>upd("room",v)} placeholder="e.g. B-204"/>
            <FIn label="Status"        value={f.status}    onChange={v=>upd("status",v)} opts={STATUSES.slice(1)}/>
            <FIn label="Diagnosis"     value={f.diagnosis} onChange={v=>upd("diagnosis",v)} placeholder="Primary diagnosis" col="1 / -1"/>
            <FIn label="Weight"        value={f.weight}    onChange={v=>upd("weight",v)} placeholder="e.g. 68kg"/>
            <FIn label="Height"        value={f.height}    onChange={v=>upd("height",v)} placeholder="e.g. 165cm"/>
            <FIn label="Allergies"     value={f.allergies} onChange={v=>upd("allergies",v)} placeholder="None or list allergies" col="1 / -1"/>
            <FIn label="Clinical Notes" value={f.notes}   onChange={v=>upd("notes",v)} ta placeholder="Clinical observations…" col="1 / -1"/>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:6}}>
            <Btn ch="Cancel" v="outline" onClick={()=>{setShowAdd(false);setEditing(null);}}/>
            <Btn ch={editing?"Save Changes":"Add Patient"} v="primary" onClick={save} dis={!f.name.trim()}/>
          </div>
        </Modal>
      )}

      {delTgt&&<Confirm title="Remove Patient" msg={`Remove ${delTgt.name} from the system? This cannot be undone.`} onOk={delPat} onCancel={()=>setDelTgt(null)}/>}
    </div>
  );
}
