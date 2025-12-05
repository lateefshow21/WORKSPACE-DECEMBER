import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PieChart, Pie, Cell } from "recharts";
import { C, card, DEPTS, DEPT_ICONS, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, IF, Av } from "../components";

export default function Departments() {
  const { docs, pats, nurses, appts, inv } = useC();
  const navigate = useNavigate();

  const [q,     setQ]    = useState("");
  const [sel,   setSel]  = useState(null);
  const [tab,   setTab]  = useState("overview");

  const depts = DEPTS;

  const enriched = useMemo(()=>depts.map(d=>({
    ...d,
    doctors: docs.filter(x=>x.deptId===d.id),
    nurses:  (nurses||[]).filter(n=>n.deptId===d.id),
    patients:pats.filter(p=>p.deptId===d.id),
    appts:   appts.filter(a=>a.deptId===d.id),
    occ:     d.beds>0?Math.round((d.occupied/d.beds)*100):0,
  })),[depts,docs,nurses,pats,appts]);

  const filtered = useMemo(()=>enriched.filter(d=>
    !q||d.name.toLowerCase().includes(q.toLowerCase())||d.head.toLowerCase().includes(q.toLowerCase())
  ),[enriched,q]);

  const selE = sel ? enriched.find(d=>d.id===sel.id) : null;
  const selHead = selE ? docs.find(d=>d.id===selE.headId) : null;

  const overallOcc = useMemo(()=>{
    const totBeds=depts.reduce((s,d)=>s+d.beds,0);
    const totOcc =depts.reduce((s,d)=>s+d.occupied,0);
    return totBeds>0?Math.round((totOcc/totBeds)*100):0;
  },[depts]);

  const occChart = enriched.map(d=>({
    name:d.name.split(" ")[0],
    occupied:d.occupied, free:d.beds-d.occupied, pct:d.occ,
  }));

  const staffChart = enriched.map(d=>({
    name:d.name.split(" ")[0],
    doctors:d.doctors.length, nurses:d.nurses.length,
  }));

  const OccBar = ({occ,beds}) => {
    const pct=beds>0?Math.min(100,Math.round((occ/beds)*100)):0;
    const c=pct>=90?C.re:pct>=70?C.am:C.teal;
    return(
      <div style={{flex:1,minWidth:120}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
          <span style={{fontSize:12,fontWeight:700,color:C.navy}}>{occ}/{beds}</span>
          <span style={{fontSize:12,fontWeight:700,color:c}}>{pct}%</span>
        </div>
        <div style={{height:8,background:C.bo,borderRadius:6,overflow:"hidden"}}>
          <div style={{width:`${pct}%`,height:"100%",background:c,borderRadius:6,transition:"width .5s"}}/>
        </div>
      </div>
    );
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Critical occupancy alert */}
      {enriched.some(d=>d.occ>=95)&&(
        <div style={{background:C.rbg,border:`1px solid #f5b8b8`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>🚨</span>
          <span style={{fontSize:13,fontWeight:700,color:C.re}}>
            {enriched.filter(d=>d.occ>=95).map(d=>d.name).join(", ")} at near-full capacity — {enriched.filter(d=>d.occ>=95).map(d=>`${d.occ}%`).join(", ")} occupied
          </span>
        </div>
      )}

      {/* Summary tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Departments",    value:depts.length,                              icon:"🏥",color:C.teal},
          {label:"Total Beds",     value:depts.reduce((s,d)=>s+d.beds,0),           icon:"🛏️",color:C.bl},
          {label:"Overall Occ.",   value:`${overallOcc}%`,                           icon:"📊",color:overallOcc>=80?C.re:C.gr},
          {label:"Staff Total",    value:docs.length+(nurses?.length||0),            icon:"👥",color:C.am},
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
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Bed Occupancy by Department</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={occChart} barSize={18} barGap={2}>
              <XAxis dataKey="name" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="occupied" fill={C.teal} radius={[4,4,0,0]} name="Occupied" stackId="a"/>
              <Bar dataKey="free" fill={C.tb} radius={[4,4,0,0]} name="Free" stackId="a"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Staff per Department</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={staffChart} barSize={12} barGap={2}>
              <XAxis dataKey="name" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="doctors" fill={C.navy} radius={[4,4,0,0]} name="Doctors"/>
              <Bar dataKey="nurses" fill={C.teal} radius={[4,4,0,0]} name="Nurses"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Search */}
      <div style={{...card,padding:"14px 20px"}}>
        <Srch val={q} set={setQ} ph="Search departments or heads…" w={280}/>
      </div>

      {/* Department grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))",gap:16}}>
        {filtered.map(d=>(
          <div key={d.id} style={{...card,cursor:"pointer",transition:"transform .18s,box-shadow .18s"}}
            onClick={()=>{setSel(d);setTab("overview");}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=C.shm;}}
            onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=C.sh;}}>
            {/* Header */}
            <div style={{display:"flex",gap:14,alignItems:"center",marginBottom:16}}>
              <div style={{width:52,height:52,borderRadius:16,background:C.grd,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>
                {DEPT_ICONS[d.id]||"🏥"}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:800,fontSize:14,color:C.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</div>
                <div style={{fontSize:11.5,color:C.mu,marginTop:2}}>{d.head}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:11,color:C.mu}}>Occupancy</div>
                <div style={{fontWeight:800,fontSize:16,color:d.occ>=90?C.re:d.occ>=70?C.am:C.teal}}>{d.occ}%</div>
              </div>
            </div>
            {/* Occupancy bar */}
            <OccBar occ={d.occupied} beds={d.beds}/>
            {/* Stats row */}
            <div style={{display:"flex",gap:0,marginTop:14,background:C.tf,borderRadius:12,overflow:"hidden",border:`1px solid ${C.bo}`}}>
              {[
                ["👨‍⚕️",d.doctors.length,"Doctors"],
                ["👩‍⚕️",d.nurses.length,"Nurses"],
                ["👤",d.patients.length,"Patients"],
              ].map(([ic,v,lbl],i)=>(
                <div key={lbl} style={{flex:1,textAlign:"center",padding:"10px 6px",borderRight:i<2?`1px solid ${C.bo}`:"none"}}>
                  <div style={{fontSize:16}}>{ic}</div>
                  <div style={{fontWeight:800,fontSize:16,color:C.navy,lineHeight:1,marginTop:2}}>{v}</div>
                  <div style={{fontSize:10,color:C.mu}}>{lbl}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {sel&&selE&&(
        <Modal title={selE.name} sub={`${selE.head} · ${selE.occ}% occupied`} onClose={()=>setSel(null)} width={720}>
          {/* Hero */}
          <div style={{background:C.gnv,borderRadius:16,padding:"20px 24px",marginBottom:20,display:"flex",gap:18,alignItems:"center"}}>
            <div style={{width:70,height:70,borderRadius:20,background:C.grd,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,flexShrink:0}}>
              {DEPT_ICONS[selE.id]||"🏥"}
            </div>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:19,color:"#fff"}}>{selE.name}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginTop:3}}>Head: {selE.head}</div>
              <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.15)",color:"#fff"}}>{selE.beds} beds</span>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:selE.occ>=90?"rgba(231,76,60,.5)":selE.occ>=70?"rgba(230,126,34,.5)":"rgba(0,184,169,.3)",color:"#fff"}}>{selE.occ}% occupied</span>
                <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:"rgba(255,255,255,.15)",color:"#fff"}}>{selE.doctors.length} doctors · {selE.nurses.length} nurses</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{display:"flex",gap:2,marginBottom:18,borderBottom:`1px solid ${C.bo}`,overflowX:"auto"}}>
            {["overview","staff","patients","schedule"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 16px",border:"none",cursor:"pointer",fontWeight:700,fontSize:12.5,fontFamily:"inherit",background:"transparent",color:tab===t?C.teal:C.mu,borderBottom:tab===t?`2.5px solid ${C.teal}`:"2.5px solid transparent",whiteSpace:"nowrap",textTransform:"capitalize"}}>
                {t}
              </button>
            ))}
          </div>

          {/* Overview */}
          {tab==="overview"&&(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:16}}>
                {[
                  {label:"Beds",    value:selE.beds,    icon:"🛏️",color:C.teal},
                  {label:"Occupied",value:selE.occupied,icon:"👤",color:selE.occ>=90?C.re:C.am},
                  {label:"Free",    value:selE.beds-selE.occupied,icon:"✅",color:C.gr},
                  {label:"Staff",   value:selE.doctors.length+selE.nurses.length,icon:"👥",color:C.bl},
                ].map(s=>(
                  <div key={s.label} style={{background:C.tf,borderRadius:13,padding:"14px",textAlign:"center",border:`1px solid ${C.bo}`}}>
                    <div style={{fontSize:22,marginBottom:6}}>{s.icon}</div>
                    <div style={{fontWeight:800,fontSize:22,color:C.navy}}>{s.value}</div>
                    <div style={{fontSize:11,color:C.mu,marginTop:2}}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div style={{marginBottom:16}}>
                <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:8}}>Bed Occupancy</div>
                <div style={{height:14,background:C.bo,borderRadius:8,overflow:"hidden"}}>
                  <div style={{width:`${selE.occ}%`,height:"100%",background:selE.occ>=90?C.re:selE.occ>=70?C.am:C.teal,borderRadius:8,transition:"width .5s"}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:11,color:C.mu}}>
                  <span>{selE.occupied} occupied</span>
                  <span>{selE.beds-selE.occupied} available</span>
                </div>
              </div>
              <div style={{display:"flex",gap:10}}>
                <Btn ch="View Staff →" v="ghost" sz="sm" onClick={()=>setTab("staff")}/>
                <Btn ch="View Patients →" v="outline" sz="sm" onClick={()=>setTab("patients")}/>
              </div>
            </div>
          )}

          {/* Staff */}
          {tab==="staff"&&(
            <div>
              {selE.doctors.length>0&&(
                <div style={{marginBottom:16}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:10}}>Doctors ({selE.doctors.length})</div>
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    {selE.doctors.map(d=>(
                      <div key={d.id} style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                        <div style={{position:"relative"}}>
                          <Av src={d.img} name={d.name} size={40}/>
                          <span style={{position:"absolute",bottom:0,right:0,width:12,height:12,borderRadius:"50%",background:d.status==="Available"?C.gl:C.rl,border:"2px solid white"}}/>
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{d.name}</div>
                          <div style={{fontSize:11.5,color:C.mu}}>{d.spec} · {d.shift}</div>
                        </div>
                        <Badge s={d.status}/>
                        <Btn ch="View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/doctors");}}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selE.nurses.length>0&&(
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:10}}>Nurses ({selE.nurses.length})</div>
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    {selE.nurses.map(n=>(
                      <div key={n.id} style={{background:C.tf,borderRadius:12,padding:"12px 16px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                        <div style={{position:"relative"}}>
                          <Av src={n.img} name={n.name} size={40}/>
                          <span style={{position:"absolute",bottom:0,right:0,width:12,height:12,borderRadius:"50%",background:n.status==="On Duty"?C.gl:n.status==="On Leave"?C.am:C.gh,border:"2px solid white"}}/>
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{n.name}</div>
                          <div style={{fontSize:11.5,color:C.mu}}>{n.rank} · {n.shift.split("(")[0].trim()}</div>
                        </div>
                        <span style={{fontSize:10.5,fontWeight:700,padding:"2px 9px",borderRadius:20,background:n.status==="On Duty"?C.gbg:n.status==="On Leave"?C.abg:"#eceff1",color:n.status==="On Duty"?C.gr:n.status==="On Leave"?C.am:C.sl}}>{n.status}</span>
                        <Btn ch="View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/nurses");}}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selE.doctors.length===0&&selE.nurses.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No staff assigned</div>}
            </div>
          )}

          {/* Patients */}
          {tab==="patients"&&(
            <div>
              {selE.patients.length===0&&<div style={{textAlign:"center",padding:"30px",color:C.mu}}>No current patients</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selE.patients.slice(0,8).map(p=>(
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
                {selE.patients.length>8&&<div style={{textAlign:"center",fontSize:12,color:C.mu,padding:"10px"}}>...and {selE.patients.length-8} more patients</div>}
              </div>
            </div>
          )}

          {/* Schedule */}
          {tab==="schedule"&&(
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:14}}>Weekly Staff Availability</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {selE.doctors.map(d=>(
                  <div key={d.id} style={{background:C.tf,borderRadius:11,padding:"10px 14px",border:`1px solid ${C.bo}`,display:"flex",gap:12,alignItems:"center"}}>
                    <Av src={d.img} name={d.name} size={32}/>
                    <div style={{flex:1,fontSize:12.5,fontWeight:600,color:C.navy}}>{d.name}</div>
                    <div style={{display:"flex",gap:3}}>
                      {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=>(
                        <div key={day} style={{width:22,height:22,borderRadius:6,background:d.sch[day]?C.teal:C.bo,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:d.sch[day]?"#fff":C.mu}}>{day[0]}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:14}}>
                <Btn ch="Full Schedule View →" v="ghost" sz="sm" onClick={()=>{setSel(null);navigate("/schedule");}}/>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
