import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { C, card, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, Av, FIn } from "../components";

const STATUSES  = ["All","Confirmed","Pending","Cancelled"];
const PRIORITIES= ["All","Normal","High","Urgent"];
const PER = 8;

const emptyAppt = () => ({
  name:"", patientId:"", date:"2028-07-21", time:"09:00",
  doctorId:"d1", doctor:"Dr. Petra Winsbury",
  treatment:"", status:"Pending", priority:"Normal",
  notes:"", dept:"General Medicine",
});

export default function Appointments() {
  const { appts, setAppts, pats, docs, nurses, toast } = useC();
  const navigate = useNavigate();

  const [q,       setQ]       = useState("");
  const [statusF, setStatusF] = useState("All");
  const [priF,    setPriF]    = useState("All");
  const [dateF,   setDateF]   = useState("");
  const [page,    setPage]    = useState(1);
  const [sel,     setSel]     = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTgt,  setDelTgt]  = useState(null);
  const [f,       setF]       = useState(emptyAppt());

  const upd = (k,v) => setF(p=>({...p,[k]:v}));

  const statusCounts = useMemo(()=>{
    const m={All:appts.length};
    STATUSES.slice(1).forEach(s=>{m[s]=appts.filter(a=>a.status===s).length;});
    return m;
  },[appts]);

  const filtered = useMemo(()=>appts.filter(a=>{
    if(q&&![a.name,a.treatment,a.doctor,a.dept].some(x=>(x||"").toLowerCase().includes(q.toLowerCase())))return false;
    if(statusF!=="All"&&a.status !==statusF)return false;
    if(priF   !=="All"&&a.priority!==priF)  return false;
    if(dateF               &&a.date!==dateF)return false;
    return true;
  }).sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time))
  ,[appts,q,statusF,priF,dateF]);

  const paged = filtered.slice((page-1)*PER,page*PER);

  // Charts
  const byDept = useMemo(()=>{
    const m={};
    appts.forEach(a=>{const d=(a.dept||"Other").split(" ")[0];m[d]=(m[d]||0)+1;});
    return Object.entries(m).map(([dept,count])=>({dept,count})).sort((a,b)=>b.count-a.count).slice(0,6);
  },[appts]);

  const byStatus = useMemo(()=>{
    const cols={Confirmed:C.gr,Pending:C.am,Cancelled:C.re};
    const m={};appts.forEach(a=>{m[a.status]=(m[a.status]||0)+1;});
    return Object.entries(m).map(([name,v])=>({name,v,color:cols[name]||C.sl}));
  },[appts]);

  const save = () => {
    const doc = docs.find(d=>d.id===f.doctorId);
    const apt = {...f, id:editing?.id||`a${Date.now()}`, doctor:doc?.name||f.doctor, dept:doc?.dept||f.dept};
    if(editing){
      setAppts(as=>as.map(a=>a.id===editing.id?apt:a));
      if(sel?.id===editing.id)setSel(apt);
      toast("Appointment updated");
    } else {
      setAppts(as=>[...as,apt]);
      toast("Appointment booked");
    }
    setShowAdd(false);setEditing(null);setF(emptyAppt());
  };

  const openEdit = a=>{setEditing(a);setF({...a});setShowAdd(true);setSel(null);};

  const delAppt = ()=>{
    setAppts(as=>as.filter(a=>a.id!==delTgt.id));
    if(sel?.id===delTgt.id)setSel(null);
    toast("Appointment removed","warn");setDelTgt(null);
  };

  const updateStatus = (id,s)=>{
    setAppts(as=>as.map(a=>a.id===id?{...a,status:s}:a));
    if(sel?.id===id)setSel(x=>({...x,status:s}));
    toast(`Status → ${s}`);
  };

  const exportCSV = ()=>{
    const hdr=["ID","Patient","Date","Time","Doctor","Treatment","Status","Priority","Dept","Notes"];
    const rows=filtered.map(a=>[a.id,a.name,a.date,a.time,a.doctor,a.treatment,a.status,a.priority,a.dept,a.notes||""]);
    const csv=[hdr,...rows].map(r=>r.map(x=>`"${x||""}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv);a.download="appointments.csv";a.click();
    toast("CSV exported");
  };

  const priColor = p=>p==="Urgent"?C.re:p==="High"?C.am:C.sl;
  const selPat = sel ? pats.find(p=>p.id===sel.patientId) : null;
  const selDoc = sel ? docs.find(d=>d.id===sel.doctorId)  : null;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Urgent banner */}
      {appts.filter(a=>a.priority==="Urgent"&&a.status!=="Cancelled").length>0&&(
        <div style={{background:C.rbg,border:`1px solid #f5b8b8`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>🚨</span>
          <span style={{fontSize:13,fontWeight:700,color:C.re}}>
            {appts.filter(a=>a.priority==="Urgent"&&a.status!=="Cancelled").length} urgent appointment{appts.filter(a=>a.priority==="Urgent"&&a.status!=="Cancelled").length>1?"s":""} require immediate attention
          </span>
          <Btn ch="Show Urgent" v="danger" sz="sm" onClick={()=>{setPriF("Urgent");setStatusF("All");}} style={{marginLeft:"auto"}}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Total",    value:appts.length,                                     icon:"📅",color:C.teal},
          {label:"Confirmed",value:statusCounts.Confirmed||0,                        icon:"✅",color:C.gr},
          {label:"Pending",  value:statusCounts.Pending||0,                          icon:"⏳",color:C.am},
          {label:"Urgent",   value:appts.filter(a=>a.priority==="Urgent").length,    icon:"🚨",color:C.re},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-16,right:-16,width:70,height:70,borderRadius:"50%",background:`${s.color}15`}}/>
            <div style={{width:38,height:38,borderRadius:11,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:10}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:26,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11.5,color:C.mu,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:18}}>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Appointments by Department</div>
          <ResponsiveContainer width="100%" height={165}>
            <BarChart data={byDept} barSize={28}>
              <XAxis dataKey="dept" tick={{fontSize:11,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="count" fill={C.teal} radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:4}}>Status Breakdown</div>
          <div style={{fontSize:11,color:C.mu,marginBottom:8}}>Current booking state</div>
          <div style={{display:"flex",justifyContent:"center"}}>
            <ResponsiveContainer width="100%" height={130}>
              <PieChart>
                <Pie data={byStatus} dataKey="v" cx="50%" cy="50%" innerRadius={38} outerRadius={58} paddingAngle={3}>
                  {byStatus.map((d,i)=><Cell key={i} fill={d.color}/>)}
                </Pie>
                <Tooltip contentStyle={{borderRadius:10,fontSize:12}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center"}}>
            {byStatus.map(d=>(
              <div key={d.name} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.sl}}>
                <span style={{width:8,height:8,borderRadius:2,background:d.color}}/>
                {d.name} <strong style={{color:C.navy}}>({d.v})</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls + Table */}
      <div style={card}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:16}}>
          <Srch val={q} set={v=>{setQ(v);setPage(1);}} ph="Search patient, doctor, treatment…" w={260}/>
          <input type="date" value={dateF} onChange={e=>{setDateF(e.target.value);setPage(1);}}
            style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}/>
          <select value={priF} onChange={e=>{setPriF(e.target.value);setPage(1);}} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            {PRIORITIES.map(p=><option key={p}>{p}</option>)}
          </select>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <Btn ch="📥 Export CSV" v="outline" sz="sm" onClick={exportCSV}/>
            <Btn ch="+ Book Appointment" v="primary" sz="sm" onClick={()=>{setEditing(null);setF(emptyAppt());setShowAdd(true);}}/>
          </div>
        </div>

        {/* Status chips */}
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          {STATUSES.map(s=>{
            const col=s==="Confirmed"?C.gr:s==="Pending"?C.am:s==="Cancelled"?C.re:C.teal;
            return(
              <button key={s} onClick={()=>{setStatusF(s);setPage(1);}}
                style={{padding:"6px 16px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:statusF===s?col:C.tf,color:statusF===s?"#fff":C.sl,transition:"all .18s"}}>
                {s} ({statusCounts[s]||filtered.length})
              </button>
            );
          })}
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
            <thead><tr style={{background:C.tf}}>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Patient</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Date / Time</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Doctor</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Treatment</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Dept</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Priority</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Status</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Actions</th>
            </tr></thead>
            <tbody>
              {paged.map((a,i)=>{
                const pat=pats.find(p=>p.id===a.patientId);
                const pc=priColor(a.priority);
                return(
                  <tr key={a.id} style={{borderBottom:`1px solid ${C.tf}`,background:a.priority==="Urgent"?`${C.rbg}44`:i%2===0?C.wh:C.ow,transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.tb}
                    onMouseLeave={e=>e.currentTarget.style.background=a.priority==="Urgent"?`${C.rbg}44`:i%2===0?C.wh:C.ow}>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <Av src={pat?.img} name={a.name} size={36}/>
                        <div>
                          <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{a.name}</div>
                          <div style={{fontSize:11,color:C.mu}}>{pat?.diagnosis||"—"}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{a.date}</div>
                      <div style={{fontSize:11,color:C.teal,fontWeight:600}}>{a.time}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontSize:13,fontWeight:600,color:C.navy}}>{a.doctor}</div>
                    </td>
                    <td style={{padding:"12px 14px",fontSize:13,color:C.sl,maxWidth:160}}>
                      <div style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.treatment}</div>
                    </td>
                    <td style={{padding:"12px 14px",fontSize:12,color:C.mu}}>{a.dept}</td>
                    <td style={{padding:"12px 14px"}}>
                      <span style={{fontSize:11,fontWeight:700,color:pc,background:`${pc}18`,padding:"3px 10px",borderRadius:20}}>{a.priority}</span>
                    </td>
                    <td style={{padding:"12px 14px"}}><Badge s={a.status}/></td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",gap:6}}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={()=>setSel(a)}/>
                        <Btn ch="Edit" v="outline" sz="sm" onClick={()=>openEdit(a)}/>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0&&<tr><td colSpan={8} style={{padding:"40px",textAlign:"center",color:C.mu}}>No appointments match filters.</td></tr>}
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
        <Modal title={sel.treatment} sub={`${sel.name} · ${sel.date} at ${sel.time}`} onClose={()=>setSel(null)} width={600}>
          <div style={{background:sel.priority==="Urgent"?`linear-gradient(135deg,#7f1d1d,#b91c1c)`:C.gnv,borderRadius:14,padding:"18px 20px",marginBottom:20,display:"flex",gap:14,alignItems:"center"}}>
            <Av src={selPat?.img} name={sel.name} size={58}/>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:17,color:"#fff"}}>{sel.name}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginTop:2}}>{sel.treatment} · {sel.dept}</div>
              <div style={{display:"flex",gap:8,marginTop:8}}>
                <Badge s={sel.status}/>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:`${priColor(sel.priority)}44`,color:"#fff"}}>{sel.priority}</span>
              </div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <IF label="Date"      value={sel.date}/>
            <IF label="Time"      value={sel.time}/>
            <IF label="Doctor"    value={sel.doctor}/>
            <IF label="Dept"      value={sel.dept}/>
            <IF label="Status"    value={sel.status}/>
            <IF label="Priority"  value={sel.priority}/>
          </div>
          {sel.notes&&<div style={{background:C.tf,borderRadius:11,padding:"12px 14px",border:`1px solid ${C.bo}`,fontSize:13,color:C.navy,lineHeight:1.6,marginBottom:16}}>{sel.notes}</div>}
          {selDoc&&(
            <div style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center",marginBottom:16}}>
              <Av src={selDoc.img} name={selDoc.name} size={40}/>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{selDoc.name}</div>
                <div style={{fontSize:11,color:C.mu}}>{selDoc.spec} · {selDoc.shift}</div>
              </div>
              <Badge s={selDoc.status}/>
            </div>
          )}
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {["Confirmed","Pending","Cancelled"].map(s=>(
              <Btn key={s} ch={s} v={sel.status===s?"primary":s==="Cancelled"?"danger":"outline"} sz="sm" onClick={()=>updateStatus(sel.id,s)}/>
            ))}
            <Btn ch="✏️ Edit" v="ghost" sz="sm" onClick={()=>openEdit(sel)} style={{marginLeft:"auto"}}/>
            <Btn ch="🗑️" v="danger" sz="sm" onClick={()=>{setSel(null);setDelTgt(sel);}}/>
          </div>
        </Modal>
      )}

      {/* Add/Edit Form */}
      {showAdd&&(
        <Modal title={editing?"Edit Appointment":"Book Appointment"} sub="Fill in all required fields" onClose={()=>{setShowAdd(false);setEditing(null);}} width={640}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <FIn label="Patient Name" value={f.name} onChange={v=>upd("name",v)} req
              opts={[""].concat(pats.map(p=>p.name))}/>
            <FIn label="Doctor" value={f.doctorId} onChange={v=>{
              const d=docs.find(x=>x.id===v);
              setF(p=>({...p,doctorId:v,doctor:d?.name||"",dept:d?.dept||""}));
            }} opts={docs.map(d=>({v:d.id,l:d.name}))}/>
            <FIn label="Date" value={f.date} onChange={v=>upd("date",v)} type="date"/>
            <FIn label="Time" value={f.time} onChange={v=>upd("time",v)} type="time"/>
            <FIn label="Treatment" value={f.treatment} onChange={v=>upd("treatment",v)} req placeholder="e.g. Routine Check-Up" col="1 / -1"/>
            <FIn label="Status" value={f.status} onChange={v=>upd("status",v)} opts={["Confirmed","Pending","Cancelled"]}/>
            <FIn label="Priority" value={f.priority} onChange={v=>upd("priority",v)} opts={["Normal","High","Urgent"]}/>
            <FIn label="Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Additional notes…" col="1 / -1"/>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn ch="Cancel" v="outline" onClick={()=>{setShowAdd(false);setEditing(null);}}/>
            <Btn ch={editing?"Save Changes":"Book Appointment"} v="primary" onClick={save} dis={!f.name.trim()||!f.treatment.trim()}/>
          </div>
        </Modal>
      )}

      {delTgt&&<Confirm title="Remove Appointment" msg={`Remove the appointment for ${delTgt.name}? This cannot be undone.`} onOk={delAppt} onCancel={()=>setDelTgt(null)}/>}
    </div>
  );
}
