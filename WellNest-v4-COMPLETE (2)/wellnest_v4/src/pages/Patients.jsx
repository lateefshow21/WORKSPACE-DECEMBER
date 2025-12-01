import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn } from "../components/ui";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

// ─── INLINE ICON ────────────────────────────────────────────────────────────
const Ico=({d,s=16,c=C.mu,sw=1.8})=>(
  <svg width={s} height={s} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d={d}/>
  </svg>
);

// ─── ALLERGY PILL ─────────────────────────────────────────────────────────────
const AllergyPill=({a})=>(
  <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 9px",borderRadius:20,fontSize:11,fontWeight:700,background:"#fde8e8",color:C.re,marginRight:5,marginBottom:4}}>
    ⚠️ {a}
  </span>
);

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const StatCard=({label,value,icon,color,sub})=>(
  <div style={{...card,flex:1,padding:"18px 20px",borderTop:`4px solid ${color}`,minWidth:0}}>
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
      <div>
        <div style={{fontWeight:900,fontSize:28,color,lineHeight:1,marginBottom:3}}>{value}</div>
        <div style={{fontSize:12,color:C.mu,fontWeight:600,textTransform:"uppercase",letterSpacing:.6}}>{label}</div>
        {sub&&<div style={{fontSize:11,color:C.mu,marginTop:4}}>{sub}</div>}
      </div>
      <div style={{width:42,height:42,borderRadius:12,background:color+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{icon}</div>
    </div>
  </div>
);

// ─── VITALS MINI CHART ────────────────────────────────────────────────────────
const VitalsMiniChart=({data,dataKey,color,label,unit,icon})=>{
  if(!data||data.length===0) return null;
  const latest=data[data.length-1]?.[dataKey];
  const prev=data[data.length-2]?.[dataKey];
  const trend=prev?latest>prev?"↑":latest<prev?"↓":"→":null;
  const trendCol=trend==="↑"?(dataKey==="o2"||dataKey==="hr"&&latest<100?C.gr:C.re):trend==="↓"?(dataKey==="o2"||dataKey==="temp"?C.re:C.gr):C.mu;
  return(
    <div style={{background:"#f9fcfd",border:`1px solid ${C.bo}`,borderRadius:14,padding:"14px 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
        <div>
          <div style={{fontSize:10,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7}}>{icon} {label}</div>
          <div style={{fontWeight:800,fontSize:20,color:C.navy,lineHeight:1.1,marginTop:3}}>
            {latest}{unit}
            {trend&&<span style={{fontSize:13,color:trendCol,marginLeft:5}}>{trend}</span>}
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={48}>
        <AreaChart data={data} margin={{top:2,right:0,left:0,bottom:0}}>
          <defs><linearGradient id={`vg-${dataKey}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.3}/><stop offset="95%" stopColor={color} stopOpacity={0}/></linearGradient></defs>
          <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#vg-${dataKey})`} strokeWidth={2} dot={false}/>
        </AreaChart>
      </ResponsiveContainer>
      <div style={{fontSize:10,color:C.mu,marginTop:2,textAlign:"right"}}>Last {data.length} readings</div>
    </div>
  );
};

// ─── LAB RESULTS PANEL ────────────────────────────────────────────────────────
const LabResults=({labs})=>{
  const [openTest,setOpen]=useState(null);
  if(!labs||labs.length===0) return <div style={{textAlign:"center",padding:30,color:C.mu,fontSize:13}}>No laboratory results on record.</div>;
  const statusColors={Normal:{c:C.gr,bg:C.gbg},Abnormal:{c:C.am,bg:C.abg},Critical:{c:C.re,bg:"#fde8e8"},Improving:{c:C.bl,bg:C.bbg}};
  return(
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      {labs.map(lab=>{
        const sc=statusColors[lab.status]||statusColors.Normal;
        const isOpen=openTest===lab.test;
        return(
          <div key={lab.test} style={{border:`1.5px solid ${isOpen?C.teal:C.bo}`,borderRadius:14,overflow:"hidden",transition:"border-color .2s"}}>
            <div onClick={()=>setOpen(isOpen?null:lab.test)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 16px",cursor:"pointer",background:isOpen?C.tf:C.wh,transition:"background .2s"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:36,height:36,borderRadius:10,background:sc.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🧪</div>
                <div>
                  <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{lab.test}</div>
                  <div style={{fontSize:11,color:C.mu,marginTop:1}}>Collected: {lab.date}</div>
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:sc.bg,color:sc.c}}>{lab.status}</span>
                <span style={{color:C.mu,fontSize:16,transition:"transform .2s",display:"inline-block",transform:isOpen?"rotate(180deg)":"rotate(0deg)"}}>⌄</span>
              </div>
            </div>
            {isOpen&&<div style={{padding:"0 16px 14px",background:C.tf}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead><tr>
                  {["Test","Value","Reference Range","Flag"].map(h=><th key={h} style={{textAlign:"left",padding:"8px 10px",color:C.mu,fontWeight:700,fontSize:10.5,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1px solid ${C.bo}`}}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {lab.results.map(r=>(
                    <tr key={r.name} style={{borderBottom:`1px solid ${C.bo}`}}>
                      <td style={{padding:"9px 10px",color:C.sl,fontWeight:600}}>{r.name}</td>
                      <td style={{padding:"9px 10px",fontWeight:800,color:r.flag?C.re:C.navy,fontSize:13}}>{r.value} <span style={{fontWeight:500,color:C.mu,fontSize:11}}>{r.unit}</span></td>
                      <td style={{padding:"9px 10px",color:C.mu,fontSize:11}}>{r.ref||"—"}</td>
                      <td style={{padding:"9px 10px"}}>
                        {r.flag
                          ?<span style={{padding:"2px 8px",borderRadius:8,fontSize:10.5,fontWeight:800,background:r.flag==="CRITICAL"?"#fde8e8":r.flag==="LOW"?"#e3f0ff":"#fef7e6",color:r.flag==="CRITICAL"?C.re:r.flag==="LOW"?C.bl:C.am}}>{r.flag}</span>
                          :<span style={{color:C.gr,fontSize:12}}>✓</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
          </div>
        );
      })}
    </div>
  );
};

// ─── PRESCRIPTIONS PANEL ──────────────────────────────────────────────────────
const Prescriptions=({prescriptions,appts,doctorName})=>{
  if(!prescriptions||prescriptions.length===0) return <div style={{textAlign:"center",padding:30,color:C.mu,fontSize:13}}>No prescriptions on record.</div>;
  const rxStatus={Active:{c:C.teal,bg:C.tb},Completed:{c:C.sl,bg:"#eceff1"},Contraindicated:{c:C.re,bg:"#fde8e8"}};
  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
        {prescriptions.map(rx=>{
          const sc=rxStatus[rx.status]||rxStatus.Active;
          return(
            <div key={rx.id} style={{border:`1.5px solid ${rx.status==="Contraindicated"?C.re:C.bo}`,borderRadius:14,padding:"14px 16px",background:rx.status==="Contraindicated"?"#fff8f8":C.wh,position:"relative"}}>
              {rx.status==="Contraindicated"&&<div style={{position:"absolute",top:10,right:10,fontSize:14}}>⛔</div>}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                <div style={{fontWeight:800,fontSize:14,color:C.navy,paddingRight:24}}>{rx.drug}</div>
                <span style={{padding:"2px 9px",borderRadius:20,fontSize:10.5,fontWeight:700,background:sc.bg,color:sc.c,flexShrink:0}}>{rx.status}</span>
              </div>
              <div style={{fontSize:12,fontWeight:700,color:C.teal,marginBottom:6}}>{rx.dose} — {rx.freq}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,fontSize:11,color:C.mu}}>
                <span>🩺 {rx.route}</span>
                <span>🔄 {rx.refills} refill{rx.refills!==1?"s":""} left</span>
                <span>📅 Start: {rx.start}</span>
                <span>🏁 End: {rx.end}</span>
              </div>
              <div style={{marginTop:8,paddingTop:8,borderTop:`1px solid ${C.bo}`,fontSize:11,color:C.mu}}>
                Prescribed by <strong style={{color:C.navy}}>{rx.prescribedBy}</strong>
              </div>
            </div>
          );
        })}
      </div>
      {appts&&appts.length>0&&<>
        <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:10}}>Linked Appointments</div>
        {appts.map(a=>(
          <div key={a.id} style={{display:"flex",gap:12,padding:"11px 14px",borderRadius:12,border:`1px solid ${C.bo}`,marginBottom:8,alignItems:"center",background:C.tf}}>
            <div style={{width:38,height:38,borderRadius:10,background:C.tb,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>📅</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,color:C.navy,fontSize:13}}>{a.treatment}</div>
              <div style={{fontSize:11,color:C.mu,marginTop:1}}>{a.date} at {a.time} · {a.doctor} · {a.room||"—"}</div>
            </div>
            <Badge s={a.status}/>
          </div>
        ))}
      </>}
    </div>
  );
};

// ─── TIMELINE PANEL ───────────────────────────────────────────────────────────
const Timeline=({events,prevAdmissions})=>{
  if(!events||events.length===0) return <div style={{textAlign:"center",padding:30,color:C.mu,fontSize:13}}>No timeline events recorded.</div>;
  return(
    <div>
      <div style={{position:"relative",paddingLeft:28}}>
        <div style={{position:"absolute",left:10,top:0,bottom:0,width:2,background:C.bo,borderRadius:2}}/>
        {events.map((ev,i)=>(
          <div key={ev.id} style={{position:"relative",marginBottom:i<events.length-1?20:0}}>
            <div style={{position:"absolute",left:-24,top:2,width:14,height:14,borderRadius:"50%",background:ev.color||C.teal,border:`2px solid ${C.wh}`,boxShadow:`0 0 0 2px ${ev.color||C.teal}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:7,zIndex:1}}/>
            <div style={{background:C.tf,border:`1px solid ${C.bo}`,borderRadius:12,padding:"12px 14px",marginLeft:4}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:4}}>
                  <span style={{fontSize:16}}>{ev.icon}</span>
                  <span style={{fontWeight:700,fontSize:13,color:C.navy}}>{ev.title}</span>
                </div>
                <div style={{fontSize:11,color:C.mu,whiteSpace:"nowrap",marginLeft:10}}>{ev.date} {ev.time}</div>
              </div>
              <div style={{fontSize:12,color:C.sl,lineHeight:1.55,paddingLeft:24}}>{ev.desc}</div>
            </div>
          </div>
        ))}
      </div>
      {prevAdmissions&&prevAdmissions.length>0&&<>
        <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,margin:"20px 0 10px"}}>Previous Admissions</div>
        {prevAdmissions.map((a,i)=>(
          <div key={i} style={{display:"flex",gap:12,padding:"11px 14px",borderRadius:12,border:`1px solid ${C.bo}`,marginBottom:8,alignItems:"flex-start",background:"#f9fcfd"}}>
            <div style={{width:36,height:36,borderRadius:10,background:"#eceff1",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>🏥</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,color:C.navy,fontSize:12}}>{a.reason}</div>
              <div style={{fontSize:11,color:C.mu,marginTop:2}}>Admitted: {a.date} · Duration: {a.duration}</div>
              <div style={{fontSize:11,color:C.gr,marginTop:2}}>Outcome: {a.outcome}</div>
            </div>
          </div>
        ))}
      </>}
    </div>
  );
};

// ─── INSURANCE PANEL ─────────────────────────────────────────────────────────
const InsurancePanel=({ins,pays})=>{
  if(!ins) return <div style={{textAlign:"center",padding:30,color:C.mu,fontSize:13}}>No insurance information on file.</div>;
  const isSelfPay=ins.provider==="Self-Pay";
  const deductPct=ins.deductible>0?Math.round((ins.deductibleMet/ins.deductible)*100):100;
  const oopPct=ins.outOfPocketMax>0?Math.round((ins.outOfPocketMet/ins.outOfPocketMax)*100):0;
  const ProgBar=({val,max,color})=>{
    const p=max>0?Math.min(100,Math.round((val/max)*100)):100;
    return(
      <div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.mu,marginBottom:4}}>
          <span>${val.toLocaleString()} met</span><span>${max.toLocaleString()} limit</span>
        </div>
        <div style={{height:8,background:C.tb,borderRadius:8,overflow:"hidden"}}>
          <div style={{width:`${p}%`,height:"100%",background:color,borderRadius:8,transition:"width .5s"}}/>
        </div>
        <div style={{textAlign:"right",fontSize:11,fontWeight:700,color:p>=100?C.re:color,marginTop:3}}>{p}%</div>
      </div>
    );
  };
  return(
    <div>
      {isSelfPay
        ?<div style={{background:"#fef7e6",border:`1.5px solid #f5d98a`,borderRadius:14,padding:16,marginBottom:16,display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:24}}>💵</span>
          <div><div style={{fontWeight:700,color:C.am}}>Self-Pay Patient</div><div style={{fontSize:12,color:C.sl}}>No insurance coverage on file. All charges are patient responsibility.</div></div>
         </div>
        :<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 20px"}}>
          <IF label="Insurance Provider" value={<span style={{fontWeight:700,color:C.navy}}>{ins.provider}</span>}/>
          <IF label="Coverage" value={<span style={{fontWeight:800,fontSize:16,color:C.teal}}>{ins.coverage}</span>}/>
          <IF label="Policy Number" value={ins.policyNo}/>
          <IF label="Group ID" value={ins.group}/>
          <IF label="Primary Holder" value={ins.primaryHolder}/>
          <IF label="Prior Auth Required" value={ins.preAuth?<span style={{color:C.am,fontWeight:700}}>⚠️ Yes — Required</span>:<span style={{color:C.gr}}>✓ Not Required</span>}/>
          <IF label="Effective Date" value={ins.effectiveDate}/>
          <IF label="Expiry Date" value={<span style={{color:new Date(ins.expiryDate)<new Date()?C.re:C.gr}}>{ins.expiryDate}</span>}/>
        </div>
      }
      {!isSelfPay&&<>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginTop:4}}>
          <div style={{background:C.tf,borderRadius:14,padding:"14px 16px",border:`1px solid ${C.bo}`}}>
            <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.6,marginBottom:10}}>Annual Deductible</div>
            <ProgBar val={ins.deductibleMet} max={ins.deductible} color={deductPct>=100?C.gr:C.teal}/>
            {deductPct>=100&&<div style={{fontSize:11,color:C.gr,fontWeight:700,marginTop:6}}>✓ Deductible fully met</div>}
          </div>
          <div style={{background:C.tf,borderRadius:14,padding:"14px 16px",border:`1px solid ${C.bo}`}}>
            <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.6,marginBottom:10}}>Out-of-Pocket Maximum</div>
            <ProgBar val={ins.outOfPocketMet} max={ins.outOfPocketMax} color={oopPct>=80?C.re:C.am}/>
            {oopPct>=100&&<div style={{fontSize:11,color:C.re,fontWeight:700,marginTop:6}}>⚠️ Out-of-pocket max reached</div>}
          </div>
        </div>
      </>}
      {pays&&pays.length>0&&<>
        <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,margin:"18px 0 10px"}}>Billing History</div>
        <div style={{border:`1px solid ${C.bo}`,borderRadius:12,overflow:"hidden"}}>
          {pays.map((p,i)=>{
            const statColors={Paid:{c:C.gr,bg:C.gbg},Pending:{c:C.am,bg:C.abg},Overdue:{c:C.re,bg:"#fde8e8"},Partial:{c:C.bl,bg:C.bbg}};
            const sc=statColors[p.status]||statColors.Pending;
            return(
              <div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",borderBottom:i<pays.length-1?`1px solid ${C.bo}`:"none",background:i%2===0?C.wh:C.tf}}>
                <div>
                  <div style={{fontWeight:700,fontSize:12,color:C.navy}}>{p.id}</div>
                  <div style={{fontSize:11,color:C.mu,marginTop:1}}>{p.service}</div>
                  <div style={{fontSize:11,color:C.mu}}>Due: {p.due}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontWeight:800,fontSize:14,color:C.navy}}>${p.amount.toLocaleString()}</div>
                  {p.paid>0&&p.paid<p.amount&&<div style={{fontSize:11,color:C.mu}}>Paid: ${p.paid.toLocaleString()}</div>}
                  <span style={{padding:"2px 9px",borderRadius:20,fontSize:10.5,fontWeight:700,background:sc.bg,color:sc.c,marginTop:4,display:"inline-block"}}>{p.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </>}
    </div>
  );
};

// ─── PATIENT DETAIL MODAL ────────────────────────────────────────────────────
function PatDetail({pat:p,onEdit,onDischarge,onClose}){
  const {appts,pays}=useC();
  const [tab,setTab]=useState("overview");
  const ptAppts=appts.filter(a=>a.patientId===p.id);
  const ptPays=pays.filter(b=>b.patientId===p.id);

  const TABS=[
    {id:"overview",label:"Overview",icon:"📋"},
    {id:"vitals",label:"Vitals & Charts",icon:"📈"},
    {id:"labs",label:"Lab Results",icon:"🧪"},
    {id:"medications",label:"Medications",icon:"💊"},
    {id:"timeline",label:"Timeline",icon:"🕐"},
    {id:"insurance",label:"Insurance & Billing",icon:"🛡️"},
  ];

  const allergies=(p.allergies||"None").split(",").map(a=>a.trim()).filter(Boolean);
  const hasAllergyAlert=allergies[0]!=="None";

  return(
    <div>
      {/* ─ Header ─ */}
      <div style={{display:"flex",gap:16,alignItems:"flex-start",paddingBottom:18,borderBottom:`1px solid ${C.bo}`,marginBottom:4}}>
        <div style={{position:"relative",flexShrink:0}}>
          <Av src={p.img} name={p.name} size={68}/>
          {p.status==="Critical"&&<span style={{position:"absolute",bottom:-2,right:-2,width:14,height:14,borderRadius:"50%",background:C.re,border:`2px solid ${C.wh}`}}/>}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:4}}>
            <div style={{fontWeight:900,fontSize:18,color:C.navy}}>{p.name}</div>
            <Badge s={p.status} sz="md"/>
            <span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:C.tb,color:C.teal}}>🩸 {p.blood}</span>
          </div>
          <div style={{fontSize:12,color:C.mu,marginBottom:6}}>{p.gender} · {p.age} yrs · DOB {p.dob} · BMI {p.bmi}</div>
          <div style={{fontSize:12,color:C.sl,marginBottom:6}}>📍 {p.ward==="—"?"Discharged":p.ward+", Room "+p.room} · 🏥 {p.dept} · 👨‍⚕️ {p.doctor}{p.nurse?" · 🩺 "+p.nurse:""}</div>
          {hasAllergyAlert&&(
            <div style={{display:"flex",flexWrap:"wrap",gap:2,marginTop:4}}>
              {allergies.map(a=><AllergyPill key={a} a={a}/>)}
            </div>
          )}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:6,flexShrink:0}}>
          <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={onEdit}/>
          {!["Discharged","Outpatient"].includes(p.status)&&<Btn ch="🚪 Discharge" v="amber" sz="sm" onClick={onDischarge}/>}
        </div>
      </div>

      {/* ─ Quick Stats Row ─ */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,margin:"14px 0",padding:"12px 0",borderBottom:`1px solid ${C.bo}`}}>
        {[
          {ic:"📋",label:"Diagnosis",val:p.diagnosis,color:C.navy},
          {ic:"📅",label:"Admitted",val:p.admitted,color:C.sl},
          {ic:"💊",label:"Prescriptions",val:`${(p.prescriptions||[]).filter(r=>r.status==="Active").length} Active`,color:C.teal},
          {ic:"🧪",label:"Lab Flags",val:(()=>{const flags=(p.labs||[]).reduce((n,l)=>n+(l.results||[]).filter(r=>r.flag).length,0);return flags>0?<span style={{color:C.re,fontWeight:800}}>{flags} flag{flags!==1?"s":""}</span>:"All Clear";})(),color:C.re},
        ].map(({ic,label,val,color})=>(
          <div key={label} style={{textAlign:"center",padding:"8px 4px"}}>
            <div style={{fontSize:18,marginBottom:3}}>{ic}</div>
            <div style={{fontWeight:700,fontSize:12,color,lineHeight:1.2}}>{val}</div>
            <div style={{fontSize:10,color:C.mu,marginTop:2}}>{label}</div>
          </div>
        ))}
      </div>

      {/* ─ Tab Bar ─ */}
      <div style={{display:"flex",gap:0,overflowX:"auto",marginBottom:18,borderBottom:`1px solid ${C.bo}`}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            display:"flex",alignItems:"center",gap:5,padding:"9px 14px",border:"none",cursor:"pointer",
            fontWeight:700,fontSize:12,fontFamily:"inherit",background:"transparent",whiteSpace:"nowrap",
            color:tab===t.id?C.teal:C.mu,
            borderBottom:tab===t.id?`2.5px solid ${C.teal}`:"2.5px solid transparent",
            transition:"all .2s"
          }}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* ─ Tab Content ─ */}
      {tab==="overview"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 28px"}}>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:10}}>Personal Information</div>
            <IF label="Full Name" value={p.name}/>
            <IF label="Date of Birth" value={`${p.dob} (${p.age} years old)`}/>
            <IF label="Gender" value={p.gender}/>
            <IF label="Blood Type" value={<span style={{fontWeight:700,color:C.teal}}>{p.blood}</span>}/>
            <IF label="Phone" value={p.phone}/>
            <IF label="Email" value={p.email}/>
            <IF label="Address" value={p.address}/>
            <IF label="Emergency Contact" value={p.emergencyContact}/>
          </div>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:10}}>Clinical Details</div>
            <IF label="Admission Date" value={p.admitted}/>
            <IF label="Ward / Room" value={`${p.ward} — ${p.room}`}/>
            <IF label="Department" value={p.dept}/>
            <IF label="Attending Doctor" value={p.doctor}/>
            <IF label="Assigned Nurse" value={p.nurse || "—"}/>
            <IF label="Height / Weight / BMI" value={`${p.height} / ${p.weight} / BMI ${p.bmi}`}/>
            <IF label="Occupation" value={p.occupation}/>
            <IF label="Smoking Status" value={p.smokingStatus}/>
            <IF label="Alcohol Use" value={p.alcoholUse}/>
          </div>
          <div style={{gridColumn:"1/-1",marginTop:8}}>
            <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:8}}>Primary Diagnoses</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {(p.primaryDiagnoses||[p.diagnosis]).map(d=>(
                <span key={d} style={{padding:"5px 12px",borderRadius:20,background:C.bbg,color:C.bl,fontSize:12,fontWeight:600}}>{d}</span>
              ))}
            </div>
          </div>
          <div style={{gridColumn:"1/-1",marginTop:12}}>
            <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:8}}>Clinical Notes</div>
            <div style={{background:C.tf,borderRadius:12,padding:"13px 15px",border:`1px solid ${C.bo}`,fontSize:13,color:C.navy,lineHeight:1.7}}>{p.notes||"No clinical notes recorded."}</div>
          </div>
          {hasAllergyAlert&&(
            <div style={{gridColumn:"1/-1",marginTop:10}}>
              <div style={{background:"#fff5f5",border:`1.5px solid #fca5a5`,borderRadius:12,padding:"12px 15px",display:"flex",alignItems:"flex-start",gap:10}}>
                <span style={{fontSize:20}}>⚠️</span>
                <div>
                  <div style={{fontWeight:800,color:C.re,fontSize:13,marginBottom:4}}>ALLERGY ALERT</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                    {allergies.map(a=><span key={a} style={{padding:"2px 9px",borderRadius:20,background:"#fde8e8",color:C.re,fontSize:12,fontWeight:700}}>{a}</span>)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab==="vitals"&&(
        <div>
          {(!p.vitals||p.vitals.length===0)
            ?<div style={{textAlign:"center",padding:40,color:C.mu}}>No vitals recorded for this patient.</div>
            :<>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20}}>
                <VitalsMiniChart data={p.vitals} dataKey="hr" color="#e53935" label="Heart Rate" unit=" bpm" icon="❤️"/>
                <VitalsMiniChart data={p.vitals} dataKey="temp" color="#f59e0b" label="Temperature" unit="°C" icon="🌡️"/>
                <VitalsMiniChart data={p.vitals} dataKey="o2" color="#00B8A9" label="O₂ Saturation" unit="%" icon="🫁"/>
              </div>
              <div style={{...card,padding:16}}>
                <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:12}}>Vitals History Table</div>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                    <thead><tr style={{background:C.tf}}>
                      {["Date","Heart Rate","Blood Pressure","Temp","SpO₂","Resp. Rate"].map(h=>(
                        <th key={h} style={{padding:"8px 12px",textAlign:"left",color:C.mu,fontWeight:700,fontSize:10.5,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1px solid ${C.bo}`}}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {[...p.vitals].reverse().map((v,i)=>(
                        <tr key={v.date} style={{borderBottom:`1px solid ${C.tf}`,background:i===0?"#f0fffb":C.wh}}>
                          <td style={{padding:"9px 12px",fontWeight:700,color:C.navy,fontSize:12}}>{v.date}{i===0&&<span style={{marginLeft:6,fontSize:10,color:C.teal,fontWeight:800}}>LATEST</span>}</td>
                          <td style={{padding:"9px 12px",color:v.hr>100?C.re:v.hr<55?C.am:C.gr,fontWeight:700}}>{v.hr} bpm</td>
                          <td style={{padding:"9px 12px",color:C.navy,fontWeight:600}}>{v.bp} mmHg</td>
                          <td style={{padding:"9px 12px",color:v.temp>=38.5?C.re:v.temp>=37.5?C.am:C.gr,fontWeight:700}}>{v.temp}°C</td>
                          <td style={{padding:"9px 12px",color:v.o2<94?C.re:v.o2<96?C.am:C.gr,fontWeight:700}}>{v.o2}%</td>
                          <td style={{padding:"9px 12px",color:C.sl}}>{v.rr} bpm</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          }
        </div>
      )}

      {tab==="labs"&&<LabResults labs={p.labs}/>}

      {tab==="medications"&&<Prescriptions prescriptions={p.prescriptions} appts={ptAppts} doctorName={p.doctor}/>}

      {tab==="timeline"&&<Timeline events={p.timeline} prevAdmissions={p.previousAdmissions}/>}

      {tab==="insurance"&&<InsurancePanel ins={p.insurance} pays={ptPays}/>}
    </div>
  );
}

// ─── ADD / EDIT FORM ─────────────────────────────────────────────────────────
function PatForm({initial,docs,onSave,onClose}){
  const [f,setF]=useState({
    name:"",dob:"",gender:"Female",blood:"A+",phone:"",email:"",
    address:"",emergencyContact:"",ward:"",room:"",doctorId:"",
    diagnosis:"",allergies:"",height:"",weight:"",bmi:"",
    smokingStatus:"Non-smoker",alcoholUse:"None",occupation:"",
    notes:"",status:"Admitted",...initial
  });
  const upd=(k,v)=>setF(p=>({...p,[k]:v}));
  const doc=docs.find(d=>d.id===f.doctorId);
  return(
    <div>
      <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:12}}>Personal Information</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 16px"}}>
        <FIn label="Full Name" value={f.name} onChange={v=>upd("name",v)} req/>
        <FIn label="Date of Birth" value={f.dob} onChange={v=>upd("dob",v)} type="date"/>
        <FIn label="Gender" value={f.gender} onChange={v=>upd("gender",v)} opts={["Female","Male","Other"]}/>
        <FIn label="Blood Type" value={f.blood} onChange={v=>upd("blood",v)} opts={["A+","A-","B+","B-","AB+","AB-","O+","O-"]}/>
        <FIn label="Phone" value={f.phone} onChange={v=>upd("phone",v)}/>
        <FIn label="Email" value={f.email} onChange={v=>upd("email",v)} type="email"/>
      </div>
      <FIn label="Address" value={f.address} onChange={v=>upd("address",v)} placeholder="Street address"/>
      <FIn label="Emergency Contact" value={f.emergencyContact} onChange={v=>upd("emergencyContact",v)} placeholder="Name (Relationship) — Phone"/>
      <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,margin:"8px 0 12px"}}>Clinical Details</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 16px"}}>
        <FIn label="Ward" value={f.ward} onChange={v=>upd("ward",v)} opts={["","Ward A","Ward B","Ward C","Ward D","ICU","—"]}/>
        <FIn label="Room" value={f.room} onChange={v=>upd("room",v)} placeholder="e.g. B-204"/>
        <FIn label="Doctor" value={f.doctorId} onChange={v=>upd("doctorId",v)} opts={[{v:"",l:"Select doctor…"},...docs.map(d=>({v:d.id,l:d.name}))]}/>
        <FIn label="Status" value={f.status} onChange={v=>upd("status",v)} opts={["Admitted","Recovering","Critical","Outpatient","Surgery","Discharged"]}/>
        <FIn label="Height" value={f.height} onChange={v=>upd("height",v)} placeholder="e.g. 170cm"/>
        <FIn label="Weight" value={f.weight} onChange={v=>upd("weight",v)} placeholder="e.g. 70kg"/>
        <FIn label="Occupation" value={f.occupation} onChange={v=>upd("occupation",v)}/>
        <FIn label="Smoking Status" value={f.smokingStatus} onChange={v=>upd("smokingStatus",v)} opts={["Non-smoker","Former smoker","Current smoker","N/A"]}/>
      </div>
      <FIn label="Diagnosis" value={f.diagnosis} onChange={v=>upd("diagnosis",v)}/>
      <FIn label="Known Allergies" value={f.allergies} onChange={v=>upd("allergies",v)} placeholder="e.g. Penicillin, Aspirin — or None"/>
      <FIn label="Clinical Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Clinical notes and treatment observations…"/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",paddingTop:16,borderTop:`1px solid ${C.bo}`}}>
        <Btn ch="Cancel" v="outline" onClick={onClose}/>
        <Btn ch={initial?.id?"Save Changes":"Register Patient"} v="primary" onClick={()=>onSave({...f,doctor:doc?.name||"",dept:doc?.dept||""})}/>
      </div>
    </div>
  );
}

// ─── ADVANCED FILTER DROPDOWN ─────────────────────────────────────────────────
function FilterDropdown({ward,setWard,blood,setBlood,doctor,setDoctor,docs,onClear}){
  const wards=["All","Ward A","Ward B","Ward C","Ward D","ICU","—"];
  const bloods=["All","A+","A-","B+","B-","AB+","AB-","O+","O-"];
  return(
    <div style={{background:C.wh,border:`1.5px solid ${C.bo}`,borderRadius:14,padding:16,boxShadow:C.shm,minWidth:280}}>
      <div style={{fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.7,marginBottom:10}}>Advanced Filters</div>
      <div style={{marginBottom:12}}>
        <div style={{fontSize:11,fontWeight:700,color:C.sl,marginBottom:5}}>Ward</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
          {wards.map(w=><button key={w} onClick={()=>setWard(w)} style={{padding:"4px 10px",borderRadius:20,border:`1.5px solid ${ward===w?C.teal:C.bo}`,background:ward===w?C.teal:C.wh,color:ward===w?"#fff":C.sl,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{w}</button>)}
        </div>
      </div>
      <div style={{marginBottom:12}}>
        <div style={{fontSize:11,fontWeight:700,color:C.sl,marginBottom:5}}>Blood Type</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
          {bloods.map(b=><button key={b} onClick={()=>setBlood(b)} style={{padding:"4px 10px",borderRadius:20,border:`1.5px solid ${blood===b?C.teal:C.bo}`,background:blood===b?C.teal:C.wh,color:blood===b?"#fff":C.sl,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{b}</button>)}
        </div>
      </div>
      <div style={{marginBottom:12}}>
        <div style={{fontSize:11,fontWeight:700,color:C.sl,marginBottom:5}}>Doctor</div>
        <select value={doctor} onChange={e=>setDoctor(e.target.value)} style={{width:"100%",padding:"8px 12px",borderRadius:10,border:`1.5px solid ${C.bo}`,fontSize:12,outline:"none",background:C.tf,color:C.navy}}>
          <option value="">All Doctors</option>
          {docs.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <Btn ch="Clear Filters" v="danger" sz="sm" onClick={onClear}/>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Patients(){
  const {pats,setPats,docs,pays,toast}=useC();
  const [search,setSrch]=useState("");
  const [statusFilter,setStatus]=useState("All");
  const [wardFilter,setWard]=useState("All");
  const [bloodFilter,setBlood]=useState("All");
  const [doctorFilter,setDoctor]=useState("");
  const [showFilters,setShowFilters]=useState(false);
  const [sel,setSel]=useState(null);
  const [showAdd,setShowAdd]=useState(false);
  const [confirm,setConfirm]=useState(null);
  const [page,setPg]=useState(1);
  const PER=8;

  const STATUSES=["All","Admitted","Recovering","Critical","Outpatient","Surgery","Discharged"];

  const filtered=useMemo(()=>{
    return pats.filter(p=>{
      const q=search.toLowerCase();
      const matchSearch=[p.name,p.diagnosis,p.doctor,p.ward,p.id,p.email,p.room].join(" ").toLowerCase().includes(q);
      const matchStatus=statusFilter==="All"||p.status===statusFilter;
      const matchWard=wardFilter==="All"||p.ward===wardFilter;
      const matchBlood=bloodFilter==="All"||p.blood===bloodFilter;
      const matchDoctor=!doctorFilter||p.doctorId===doctorFilter;
      return matchSearch&&matchStatus&&matchWard&&matchBlood&&matchDoctor;
    });
  },[pats,search,statusFilter,wardFilter,bloodFilter,doctorFilter]);

  const paged=filtered.slice((page-1)*PER,page*PER);

  const activeFilters=[wardFilter!=="All"&&`Ward: ${wardFilter}`,bloodFilter!=="All"&&`Blood: ${bloodFilter}`,doctorFilter&&`Dr: ${docs.find(d=>d.id===doctorFilter)?.name?.split(" ").slice(-1)[0]}`].filter(Boolean);

  const save=(data)=>{
    if(data.id){setPats(p=>p.map(x=>x.id===data.id?{...x,...data}:x));toast("Patient record updated.","success");}
    else{setPats(p=>[{...data,id:"p"+Date.now(),vitals:[],labs:[],prescriptions:[],timeline:[],previousAdmissions:[]},...p]);toast("New patient registered.","success");}
    setShowAdd(false);setSel(null);
  };

  const discharge=(id)=>{
    setPats(p=>p.map(x=>x.id===id?{...x,status:"Discharged",ward:"—",room:"—"}:x));
    toast("Patient successfully discharged.","success");
    setConfirm(null);setSel(null);
  };

  // Stats
  const total=pats.length;
  const active=pats.filter(p=>["Admitted","Surgery","Critical","Recovering"].includes(p.status)).length;
  const critical=pats.filter(p=>p.status==="Critical").length;
  const discharged=pats.filter(p=>p.status==="Discharged").length;
  const avgAge=Math.round(pats.reduce((s,p)=>s+(p.age||0),0)/pats.length);

  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* ─ Header ─ */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <h2 style={{fontWeight:900,fontSize:22,color:C.navy,margin:0}}>Patient Registry</h2>
          <p style={{fontSize:13,color:C.mu,margin:"4px 0 0"}}>{total} patients on record · {active} currently active</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Btn ch="⬇ Export" v="outline" sz="sm" onClick={()=>toast("CSV export coming soon.","warn")}/>
          <Btn ch="+ Register Patient" v="primary" onClick={()=>{setSel(null);setShowAdd(true);}}/>
        </div>
      </div>

      {/* ─ Stats ─ */}
      <div style={{display:"flex",gap:14}}>
        <StatCard label="Total Patients" value={total} icon="👥" color={C.navy} sub={`Avg. age ${avgAge} yrs`}/>
        <StatCard label="Active Patients" value={active} icon="🏥" color={C.bl} sub="Admitted + Recovering"/>
        <StatCard label="Critical Cases" value={critical} icon="🚨" color={C.re} sub={critical>0?"Immediate attention":"All stable"}/>
        <StatCard label="Discharged" value={discharged} icon="✅" color={C.gr} sub="This admission cycle"/>
      </div>

      {/* ─ Filters + Table ─ */}
      <div style={card}>
        <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap",alignItems:"center"}}>
          {/* Search */}
          <Srch val={search} set={v=>{setSrch(v);setPg(1);}} ph="Search name, diagnosis, room, ID…" w={280}/>

          {/* Status pills */}
          <div style={{display:"flex",gap:5,flexWrap:"wrap",flex:1}}>
            {STATUSES.map(s=>{
              const cnt=s==="All"?pats.length:pats.filter(p=>p.status===s).length;
              return(
                <button key={s} onClick={()=>{setStatus(s);setPg(1);}} style={{
                  display:"flex",alignItems:"center",gap:4,padding:"5px 12px",borderRadius:20,
                  border:`1.5px solid ${statusFilter===s?C.teal:C.bo}`,
                  background:statusFilter===s?C.teal:C.wh,
                  color:statusFilter===s?"#fff":C.sl,
                  fontWeight:600,fontSize:11.5,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"
                }}>
                  {s}
                  <span style={{padding:"0 5px",borderRadius:10,background:statusFilter===s?"rgba(255,255,255,.25)":"#f0f4f7",fontSize:10.5,fontWeight:800,color:statusFilter===s?"#fff":C.mu}}>{cnt}</span>
                </button>
              );
            })}
          </div>

          {/* Advanced filters toggle */}
          <div style={{position:"relative"}}>
            <Btn
              ch={`⚙ Filters${activeFilters.length>0?` (${activeFilters.length})`:""}`}
              v={activeFilters.length>0?"ghost":"outline"} sz="sm"
              onClick={()=>setShowFilters(f=>!f)}
            />
            {showFilters&&(
              <div style={{position:"absolute",top:"calc(100% + 8px)",right:0,zIndex:100}}>
                <FilterDropdown ward={wardFilter} setWard={w=>{setWard(w);setPg(1);}} blood={bloodFilter} setBlood={b=>{setBlood(b);setPg(1);}} doctor={doctorFilter} setDoctor={d=>{setDoctor(d);setPg(1);}} docs={docs} onClear={()=>{setWard("All");setBlood("All");setDoctor("");setPg(1);setShowFilters(false);}}/>
              </div>
            )}
          </div>
        </div>

        {/* Active filter chips */}
        {activeFilters.length>0&&(
          <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}}>
            {activeFilters.map(f=>(
              <span key={f} style={{padding:"3px 10px",borderRadius:20,background:C.tb,color:C.teal,fontSize:11,fontWeight:700}}>
                {f}
              </span>
            ))}
            <button onClick={()=>{setWard("All");setBlood("All");setDoctor("");}} style={{padding:"3px 10px",borderRadius:20,background:"transparent",border:`1px solid ${C.bo}`,color:C.mu,fontSize:11,fontWeight:600,cursor:"pointer"}}>
              × Clear all
            </button>
          </div>
        )}

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
            <TH cols={["Patient","ID","Age / Gender","Blood","Location","Doctor","Nurse","Diagnosis","Status","Actions"]}/>
            <tbody>
              {paged.map(p=>{
                const isCritical=p.status==="Critical";
                const hasAlerts=(p.prescriptions||[]).some(rx=>rx.status==="Contraindicated");
                return(
                  <tr key={p.id}
                    onClick={()=>{setSel(p);}}
                    style={{borderBottom:`1px solid ${C.tf}`,cursor:"pointer",transition:"background .14s",background:isCritical?"#fff8f8":"transparent"}}
                    onMouseEnter={e=>e.currentTarget.style.background=isCritical?"#fde8e8":C.ow}
                    onMouseLeave={e=>e.currentTarget.style.background=isCritical?"#fff8f8":"transparent"}
                  >
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{position:"relative"}}>
                          <Av src={p.img} name={p.name} size={36}/>
                          {isCritical&&<span style={{position:"absolute",bottom:-1,right:-1,width:10,height:10,borderRadius:"50%",background:C.re,border:`1.5px solid ${C.wh}`}}/>}
                        </div>
                        <div>
                          <div style={{fontWeight:700,color:C.navy,fontSize:13}}>{p.name}</div>
                          <div style={{fontSize:11,color:C.mu}}>{p.email}</div>
                        </div>
                        {hasAlerts&&<span style={{fontSize:13}} title="Contraindicated medication">⚠️</span>}
                      </div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <span style={{color:C.mu,fontWeight:700,fontFamily:"monospace",fontSize:12}}>#{p.id.slice(1).padStart(5,"0")}</span>
                    </td>
                    <td style={{padding:"12px 14px",color:C.sl}}>
                      <div style={{fontWeight:600}}>{p.age} yrs</div>
                      <div style={{fontSize:11,color:C.mu}}>{p.gender}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <span style={{background:C.tb,color:C.teal,padding:"3px 9px",borderRadius:8,fontWeight:800,fontSize:12,whiteSpace:"nowrap"}}>{p.blood}</span>
                    </td>
                    <td style={{padding:"12px 14px",color:C.sl,fontSize:12}}>
                      <div style={{fontWeight:600,color:p.ward==="ICU"?C.re:C.navy}}>{p.room}</div>
                      <div style={{fontSize:11,color:C.mu}}>{p.ward}</div>
                    </td>
                    <td style={{padding:"12px 14px",color:C.sl,fontSize:12,maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                      {p.doctor.replace("Dr. ","")}
                    </td>
                    <td style={{padding:"12px 14px",color:C.sl,fontSize:12,maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                      {p.nurse||<span style={{color:C.gh}}>—</span>}
                    </td>
                    <td style={{padding:"12px 14px",color:C.sl,fontSize:12,maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={p.diagnosis}>
                      {p.diagnosis}
                    </td>
                    <td style={{padding:"12px 14px"}}><Badge s={p.status}/></td>
                    <td style={{padding:"12px 14px"}} onClick={e=>e.stopPropagation()}>
                      <div style={{display:"flex",gap:5}}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={()=>setSel(p)}/>
                        <Btn ch="Edit" v="outline" sz="sm" onClick={()=>{setSel(p);setShowAdd(true);}}/>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0&&(
                <tr><td colSpan={9} style={{textAlign:"center",padding:48,color:C.mu}}>
                  <div style={{fontSize:32,marginBottom:8}}>🔍</div>
                  <div style={{fontWeight:700,color:C.sl,marginBottom:4}}>No patients found</div>
                  <div style={{fontSize:12}}>Try adjusting your search or filters</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg}/>
      </div>

      {/* ─ Patient Detail Modal ─ */}
      {sel&&!showAdd&&(
        <Modal
          title="Patient Profile"
          sub={`Patient ID #${sel.id.slice(1).padStart(5,"0")} · Admitted ${sel.admitted}`}
          onClose={()=>setSel(null)}
          width={860}
        >
          <PatDetail
            pat={sel}
            onEdit={()=>setShowAdd(true)}
            onDischarge={()=>setConfirm({type:"discharge",id:sel.id,name:sel.name})}
            onClose={()=>setSel(null)}
          />
        </Modal>
      )}

      {/* ─ Add / Edit Modal ─ */}
      {showAdd&&(
        <Modal title={sel?.id?"Edit Patient Record":"Register New Patient"} onClose={()=>setShowAdd(false)} width={700}>
          <PatForm initial={sel||{}} docs={docs} onSave={save} onClose={()=>setShowAdd(false)}/>
        </Modal>
      )}

      {/* ─ Discharge Confirm ─ */}
      {confirm?.type==="discharge"&&(
        <Confirm
          title="Discharge Patient"
          msg={`Discharge ${confirm.name}? This will update their status to Discharged and clear their ward and room assignment.`}
          onOk={()=>discharge(confirm.id)}
          onCancel={()=>setConfirm(null)}
          v="amber"
        />
      )}
    </div>
  );
}
