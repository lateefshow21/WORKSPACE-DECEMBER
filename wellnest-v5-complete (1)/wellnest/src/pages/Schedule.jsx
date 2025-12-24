import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Av, Btn, Badge, Srch } from "../components";

const DAYS       = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const WEEK_DATES = ["15","16","17","18","19","20","21"];
const SHIFTS     = ["All","Morning","Evening","Night","Day"];
const TODAY      = "21";

export default function Schedule() {
  const { docs, pats, nurses, appts, tasks, toast } = useC();
  const navigate = useNavigate();

  const [view,    setView]    = useState("doctors");
  const [shiftF,  setShiftF]  = useState("All");
  const [q,       setQ]       = useState("");
  const [selDay,  setSelDay]  = useState(TODAY);

  // Doctor schedule — filter to those working today
  const filteredDocs = useMemo(()=>docs.filter(d=>{
    if(q&&!d.name.toLowerCase().includes(q.toLowerCase())&&!d.spec.toLowerCase().includes(q.toLowerCase()))return false;
    const shiftKeyword=shiftF==="All"?"":shiftF;
    if(shiftKeyword&&!d.shift.toLowerCase().includes(shiftKeyword.toLowerCase())&&shiftF!=="Day")return false;
    return true;
  }),[docs,q,shiftF]);

  const filteredNurses = useMemo(()=>(nurses||[]).filter(n=>{
    if(q&&!n.name.toLowerCase().includes(q.toLowerCase())&&!n.dept.toLowerCase().includes(q.toLowerCase()))return false;
    if(shiftF!=="All"){
      const s=shiftF.toLowerCase();
      if(!n.shift.toLowerCase().includes(s))return false;
    }
    return true;
  }),[nurses,q,shiftF]);

  const dayAppts = useMemo(()=>appts.filter(a=>{
    const d=a.date.split("-")[2];
    return d===selDay;
  }).sort((a,b)=>a.time.localeCompare(b.time)),[appts,selDay]);

  const dueTasks = useMemo(()=>(tasks||[]).filter(t=>t.status==="Due"||t.status==="In Progress"),[tasks]);

  const docApptCounts = useMemo(()=>{
    const m={};
    appts.forEach(a=>{m[a.doctorId]=(m[a.doctorId]||0)+1;});
    return m;
  },[appts]);

  // Shift badge
  const ShiftPill = ({shift}) => {
    const s=shift?.split("(")[0].trim();
    const c=s?.includes("Morning")?C.am:s?.includes("Evening")?C.bl:s?.includes("Night")?C.navy:C.teal;
    return <span style={{fontSize:10.5,fontWeight:700,padding:"2px 9px",borderRadius:20,background:`${c}18`,color:c}}>{s}</span>;
  };

  // Workload bar
  const WBar = ({count,max=8}) => {
    const pct=Math.min(100,Math.round((count/max)*100));
    const c=pct>=80?C.re:pct>=50?C.am:C.gr;
    return(
      <div style={{display:"flex",alignItems:"center",gap:8,flex:1}}>
        <div style={{flex:1,height:7,background:C.bo,borderRadius:6,overflow:"hidden"}}>
          <div style={{width:`${pct}%`,height:"100%",background:c,borderRadius:6}}/>
        </div>
        <span style={{fontSize:11,fontWeight:700,color:c,minWidth:18}}>{count}</span>
      </div>
    );
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Urgent tasks alert */}
      {dueTasks.length>0&&(
        <div style={{background:C.abg,border:`1px solid #f5d98a`,borderRadius:14,padding:"11px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>📋</span>
          <span style={{fontSize:13,fontWeight:700,color:C.am}}>{dueTasks.length} nursing task{dueTasks.length>1?"s":""} overdue or in progress</span>
          <Btn ch="View Nurses →" v="amber" sz="sm" onClick={()=>navigate("/nurses")} style={{marginLeft:"auto"}}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Doctors On Duty",   value:docs.filter(d=>d.status==="Available").length,                 icon:"👨‍⚕️",color:C.teal},
          {label:"Nurses On Duty",    value:(nurses||[]).filter(n=>n.status==="On Duty").length,           icon:"👩‍⚕️",color:C.gr},
          {label:"Today's Appts",     value:dayAppts.length,                                               icon:"📅",  color:C.bl},
          {label:"Tasks Due",         value:dueTasks.length,                                               icon:"📋",  color:C.am},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-16,right:-16,width:70,height:70,borderRadius:"50%",background:`${s.color}15`}}/>
            <div style={{width:38,height:38,borderRadius:11,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:10}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:26,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11.5,color:C.mu,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* View toggle + filters */}
      <div style={{...card,padding:"14px 20px"}}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
          {/* View toggle */}
          <div style={{display:"flex",gap:4,background:C.tf,borderRadius:12,padding:4}}>
            {["doctors","nurses","appointments"].map(v=>(
              <button key={v} onClick={()=>setView(v)}
                style={{padding:"7px 16px",borderRadius:10,border:"none",cursor:"pointer",fontWeight:700,fontSize:12.5,fontFamily:"inherit",background:view===v?C.teal:"transparent",color:view===v?"#fff":C.sl,textTransform:"capitalize",transition:"all .18s"}}>
                {v}
              </button>
            ))}
          </div>
          <Srch val={q} set={setQ} ph={`Search ${view}…`} w={220}/>
          {view!=="appointments"&&(
            <select value={shiftF} onChange={e=>setShiftF(e.target.value)} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
              {SHIFTS.map(s=><option key={s}>{s}</option>)}
            </select>
          )}
          {view==="appointments"&&(
            <div style={{display:"flex",gap:4}}>
              {WEEK_DATES.map((d,i)=>(
                <button key={d} onClick={()=>setSelDay(d)}
                  style={{width:38,height:38,borderRadius:10,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:selDay===d?C.teal:d===TODAY?C.tb:C.tf,color:selDay===d?"#fff":d===TODAY?C.teal:C.sl}}>
                  <div style={{fontSize:9,opacity:.7}}>{DAYS[i]}</div>
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── DOCTORS VIEW ── */}
      {view==="doctors"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:16}}>
          {filteredDocs.map(d=>{
            const assignedPats=pats.filter(p=>p.doctorId===d.id);
            const docAppts=docApptCounts[d.id]||0;
            const worksToday=d.sch[DAYS[6]];
            return(
              <div key={d.id} style={{...card,border:`1px solid ${d.status==="Available"?`${C.gl}44`:C.bo}`}}>
                <div style={{display:"flex",gap:12,alignItems:"flex-start",marginBottom:14}}>
                  <div style={{position:"relative",flexShrink:0}}>
                    <Av src={d.img} name={d.name} size={50}/>
                    <span style={{position:"absolute",bottom:1,right:1,width:14,height:14,borderRadius:"50%",background:d.status==="Available"?C.gl:C.rl,border:"2.5px solid white"}}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:800,fontSize:14,color:C.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</div>
                    <div style={{fontSize:12,color:C.mu,marginTop:2}}>{d.spec}</div>
                    <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap",alignItems:"center"}}>
                      <Badge s={d.status}/>
                      <span style={{fontSize:11,color:C.sl}}>{d.shift}</span>
                    </div>
                  </div>
                  {worksToday
                    ?<span style={{fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20,background:C.gbg,color:C.gr}}>Today ✓</span>
                    :<span style={{fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20,background:"#eceff1",color:C.sl}}>Day Off</span>}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11.5,color:C.mu,minWidth:90}}>Patients</span>
                    <WBar count={assignedPats.length} max={10}/>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11.5,color:C.mu,minWidth:90}}>Appointments</span>
                    <WBar count={docAppts} max={8}/>
                  </div>
                </div>
                {/* Day indicators */}
                <div style={{display:"flex",gap:5,marginTop:12}}>
                  {DAYS.map(day=>(
                    <div key={day} title={day} style={{flex:1,textAlign:"center",padding:"5px 2px",borderRadius:8,background:d.sch[day]?C.teal:C.tf}}>
                      <div style={{fontSize:9,fontWeight:700,color:d.sch[day]?"#fff":C.mu}}>{day[0]}</div>
                    </div>
                  ))}
                </div>
                <div style={{marginTop:14,display:"flex",gap:8}}>
                  <Btn ch="View Profile →" v="ghost" sz="sm" onClick={()=>navigate("/doctors")} style={{flex:1}}/>
                  <Btn ch="Patients" v="outline" sz="sm" onClick={()=>navigate("/patients")}/>
                </div>
              </div>
            );
          })}
          {filteredDocs.length===0&&<div style={{gridColumn:"1/-1",...card,textAlign:"center",padding:"40px",color:C.mu}}>No doctors match filters.</div>}
        </div>
      )}

      {/* ── NURSES VIEW ── */}
      {view==="nurses"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:16}}>
          {filteredNurses.map(n=>{
            const nursePatCount=n.assignedPats.length;
            const nurseTasks=(tasks||[]).filter(t=>t.nurseId===n.id);
            const pending=nurseTasks.filter(t=>t.status!=="Completed").length;
            return(
              <div key={n.id} style={{...card,border:`1px solid ${n.status==="On Leave"?`${C.am}44`:n.status==="On Duty"?`${C.gl}33`:C.bo}`}}>
                <div style={{display:"flex",gap:12,alignItems:"flex-start",marginBottom:14}}>
                  <div style={{position:"relative",flexShrink:0}}>
                    <Av src={n.img} name={n.name} size={50}/>
                    <span style={{position:"absolute",bottom:1,right:1,width:14,height:14,borderRadius:"50%",background:n.status==="On Duty"?C.gl:n.status==="On Leave"?C.am:C.gh,border:"2.5px solid white"}}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:800,fontSize:14,color:C.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.name}</div>
                    <div style={{fontSize:12,color:C.mu,marginTop:2}}>{n.rank} · {n.ward}</div>
                    <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap",alignItems:"center"}}>
                      <span style={{fontSize:10.5,fontWeight:700,padding:"2px 8px",borderRadius:20,background:n.status==="On Duty"?C.gbg:n.status==="On Leave"?C.abg:"#eceff1",color:n.status==="On Duty"?C.gr:n.status==="On Leave"?C.am:C.sl}}>{n.status}</span>
                      <ShiftPill shift={n.shift}/>
                    </div>
                  </div>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11.5,color:C.mu,minWidth:90}}>Patients</span>
                    <WBar count={nursePatCount} max={5}/>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11.5,color:C.mu,minWidth:90}}>Pending Tasks</span>
                    <WBar count={pending} max={6}/>
                  </div>
                </div>
                {n.status==="On Leave"&&(
                  <div style={{marginTop:10,background:C.abg,borderRadius:9,padding:"8px 12px",fontSize:12,color:C.am,fontWeight:600}}>⚠️ On leave — coverage required for {nursePatCount} patient{nursePatCount!==1?"s":""}</div>
                )}
                <div style={{marginTop:14,display:"flex",gap:8}}>
                  <Btn ch="View Profile →" v="ghost" sz="sm" onClick={()=>navigate("/nurses")} style={{flex:1}}/>
                  <Btn ch="Tasks" v="outline" sz="sm" onClick={()=>navigate("/nurses")}/>
                </div>
              </div>
            );
          })}
          {filteredNurses.length===0&&<div style={{gridColumn:"1/-1",...card,textAlign:"center",padding:"40px",color:C.mu}}>No nurses match filters.</div>}
        </div>
      )}

      {/* ── APPOINTMENTS VIEW ── */}
      {view==="appointments"&&(
        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontWeight:700,fontSize:15,color:C.navy}}>
              {DAYS[WEEK_DATES.indexOf(selDay)]} July {selDay} — {dayAppts.length} appointment{dayAppts.length!==1?"s":""}
            </div>
            <Btn ch="+ Book Appointment" v="primary" sz="sm" onClick={()=>navigate("/appointments")}/>
          </div>
          {dayAppts.length===0&&(
            <div style={{textAlign:"center",padding:"50px",color:C.mu,fontSize:13}}>
              <div style={{fontSize:36,marginBottom:12}}>📅</div>
              No appointments scheduled for this day
            </div>
          )}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
            {dayAppts.map(a=>{
              const pat=pats.find(p=>p.id===a.patientId);
              const doc=docs.find(d=>d.id===a.doctorId);
              const pc=a.priority==="Urgent"?C.re:a.priority==="High"?C.am:C.sl;
              return(
                <div key={a.id} style={{background:a.priority==="Urgent"?`${C.rbg}66`:C.tf,borderRadius:14,padding:"14px 16px",border:`1px solid ${a.priority==="Urgent"?C.rl:C.bo}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <div style={{fontWeight:800,fontSize:15,color:C.teal}}>{a.time}</div>
                    <span style={{fontSize:10.5,fontWeight:700,color:pc,background:`${pc}18`,padding:"2px 8px",borderRadius:20}}>{a.priority}</span>
                  </div>
                  <div style={{fontWeight:700,fontSize:13.5,color:C.navy,marginBottom:4}}>{a.name}</div>
                  <div style={{fontSize:12,color:C.mu,marginBottom:8}}>{a.treatment}</div>
                  {doc&&(
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,background:C.wh,borderRadius:9,padding:"7px 10px",border:`1px solid ${C.bo}`}}>
                      <Av src={doc.img} name={doc.name} size={28}/>
                      <div>
                        <div style={{fontSize:12,fontWeight:700,color:C.navy}}>{doc.name}</div>
                        <div style={{fontSize:10.5,color:C.mu}}>{doc.spec}</div>
                      </div>
                    </div>
                  )}
                  <Badge s={a.status}/>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
