import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { C, card, CHART_AGE, CHART_REV, CHART_PIE, CAL } from "../shared";
import { useC } from "../shared";
import { Btn, Badge, Av } from "../components";

const SC = ({label,value,change,sub,pos,icon,color,onClick}) => (
  <div onClick={onClick} style={{...card,flex:1,minWidth:0,position:"relative",overflow:"hidden",cursor:onClick?"pointer":"default",transition:"transform .18s,box-shadow .18s"}}
    onMouseEnter={e=>{if(onClick){e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=C.shm;}}}
    onMouseLeave={e=>{if(onClick){e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=C.sh;}}}>
    <div style={{position:"absolute",top:-20,right:-20,width:80,height:80,borderRadius:"50%",background:`${color||C.teal}15`,pointerEvents:"none"}}/>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
      <div style={{width:42,height:42,borderRadius:13,background:`${color||C.teal}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{icon}</div>
      {change&&<span style={{fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:20,background:pos?C.gbg:C.rbg,color:pos?C.gr:C.re}}>{pos?"↑":"↓"} {change}</span>}
    </div>
    <div style={{fontWeight:800,fontSize:28,color:C.navy,marginBottom:3,lineHeight:1}}>{value}</div>
    <div style={{fontSize:12,color:C.mu,fontWeight:500}}>{label}</div>
    {sub&&<div style={{fontSize:11,color:C.gh,marginTop:3}}>{sub}</div>}
  </div>
);

export default function Dashboard() {
  const [selDay,setSelDay] = useState(21);
  const {docs,pats,nurses,pays,appts,tasks,depts} = useC();
  const navigate = useNavigate();

  const crit      = pats.filter(p=>p.status==="Critical");
  const onDuty    = nurses?.filter(n=>n.status==="On Duty").length||0;
  const todayAppts= appts.filter(a=>a.date==="2028-07-21").length;
  const overdue   = pays.filter(p=>p.status==="Overdue").length;
  const pendTasks = tasks?.filter(t=>t.status==="Due"||t.status==="In Progress").length||0;

  const wds = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const calDays = Array.from({length:35},(_,i)=>{const d=i-1;return d<1||d>31?null:d;});

  const bedData = useMemo(()=>depts?.map(d=>({
    dept: d.name.split(" ")[0],
    occupied: d.occupied,
    free: d.beds - d.occupied,
  }))||[],[depts]);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:22}}>

      {/* Critical alerts */}
      {crit.length>0&&(
        <div style={{background:C.rbg,border:`1px solid #f5b8b8`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:22}}>🚨</span>
          <div style={{flex:1}}>
            <span style={{fontSize:13,fontWeight:800,color:C.re}}>{crit.length} Critical Alert{crit.length>1?"s":""} — </span>
            <span style={{fontSize:13,color:C.re}}>{crit.map(p=>`${p.name} (${p.room})`).join(", ")} require immediate attention</span>
          </div>
          <Btn ch="View Patients →" v="danger" sz="sm" onClick={()=>navigate("/patients")}/>
        </div>
      )}

      {/* Pending nurse tasks alert */}
      {pendTasks>0&&(
        <div style={{background:C.abg,border:`1px solid #f5d98a`,borderRadius:14,padding:"11px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>📋</span>
          <span style={{fontSize:13,fontWeight:700,color:C.am}}>{pendTasks} nurse task{pendTasks>1?"s":""} pending or overdue</span>
          <Btn ch="View Nurses →" v="amber" sz="sm" onClick={()=>navigate("/nurses")} style={{marginLeft:"auto"}}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
        <SC label="Total Patients"   value={pats.length}    change="+3.78%" sub="vs yesterday"        pos icon="👤"  color={C.bl}   onClick={()=>navigate("/patients")}/>
        <SC label="Appointments"     value={todayAppts}     change="+1.4%"  sub="Today's schedule"    pos icon="📅"  color={C.am}   onClick={()=>navigate("/appointments")}/>
        <SC label="Nurses On Duty"   value={onDuty}         sub={`${nurses?.length||0} total nurses`}  icon="👩‍⚕️" color={C.teal} onClick={()=>navigate("/nurses")}/>
        <SC label="Overdue Invoices" value={overdue}        sub="Requires follow-up"                       icon="🧾"  color={C.re}   onClick={()=>navigate("/payments")}/>
      </div>

      {/* Charts row 1 */}
      <div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:18}}>
        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div><div style={{fontWeight:700,fontSize:15,color:C.navy}}>Patient Overview</div><div style={{fontSize:11,color:C.mu}}>by Age Stage · Last 8 Days</div></div>
            <Btn ch="View All →" v="ghost" sz="sm" onClick={()=>navigate("/patients")}/>
          </div>
          <div style={{display:"flex",gap:14,marginBottom:10}}>
            {[["Child",C.tl],["Adult",C.teal],["Elderly",C.navy]].map(([l,c])=>(
              <span key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:C.sl}}>
                <span style={{width:10,height:10,borderRadius:2,background:c,display:"inline-block"}}/>{l}
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={CHART_AGE} barSize={9} barGap={2}>
              <XAxis dataKey="d" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="Child"   fill={C.tl}   radius={[4,4,0,0]}/>
              <Bar dataKey="Adult"   fill={C.teal}  radius={[4,4,0,0]}/>
              <Bar dataKey="Elderly" fill={C.navy}  radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{fontWeight:700,fontSize:15,color:C.navy}}>Revenue Overview</div>
            <Btn ch="Payments →" v="ghost" sz="sm" onClick={()=>navigate("/payments")}/>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={CHART_REV}>
              <defs>
                <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.navy} stopOpacity={.14}/><stop offset="95%" stopColor={C.navy} stopOpacity={0}/></linearGradient>
                <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.teal} stopOpacity={.14}/><stop offset="95%" stopColor={C.teal} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="d" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <Tooltip formatter={v=>`$${v}`} contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Area type="monotone" dataKey="Income"  stroke={C.navy} fill="url(#gI)" strokeWidth={2.5}/>
              <Area type="monotone" dataKey="Expense" stroke={C.teal} fill="url(#gE)" strokeWidth={2} strokeDasharray="5 4"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{display:"grid",gridTemplateColumns:"200px 1fr 1fr",gap:18}}>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:2}}>Patient Mix</div>
          <div style={{fontSize:11,color:C.mu,marginBottom:10}}>by Department</div>
          <div style={{position:"relative",display:"flex",justifyContent:"center"}}>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={CHART_PIE} dataKey="v" cx="50%" cy="50%" innerRadius={42} outerRadius={65} paddingAngle={3}>
                  {CHART_PIE.map((d,i)=><Cell key={i} fill={d.color}/>)}
                </Pie>
                <Tooltip formatter={v=>`${v}%`} contentStyle={{borderRadius:10,fontSize:12}}/>
              </PieChart>
            </ResponsiveContainer>
            <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",textAlign:"center",pointerEvents:"none"}}>
              <div style={{fontSize:10,color:C.mu}}>Total</div>
              <div style={{fontWeight:800,fontSize:20,color:C.navy}}>{pats.length}</div>
            </div>
          </div>
          {CHART_PIE.map(d=>(
            <div key={d.name} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
              <div style={{display:"flex",alignItems:"center",gap:6,fontSize:11.5,color:C.sl}}>
                <span style={{width:8,height:8,borderRadius:2,background:d.color,display:"inline-block"}}/>{d.name}
              </div>
              <span style={{fontSize:12,fontWeight:700,color:C.navy}}>{d.v}%</span>
            </div>
          ))}
        </div>

        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontWeight:700,fontSize:14,color:C.navy}}>Doctors on Duty</div>
            <Btn ch="Full Schedule →" v="ghost" sz="sm" onClick={()=>navigate("/schedule")}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {docs.slice(0,5).map(doc=>(
              <div key={doc.id} style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{position:"relative",flexShrink:0}}>
                  <Av src={doc.img} name={doc.name} size={40}/>
                  <span style={{position:"absolute",bottom:1,right:1,width:11,height:11,borderRadius:"50%",background:doc.status==="Available"?C.gl:C.rl,border:"2px solid white"}}/>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:700,fontSize:13,color:C.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{doc.name}</div>
                  <div style={{fontSize:11,color:C.mu}}>{doc.spec} · {doc.shift}</div>
                </div>
                <Badge s={doc.status}/>
              </div>
            ))}
          </div>
          <div style={{marginTop:14,paddingTop:12,borderTop:`1px solid ${C.bo}`,display:"flex",gap:10}}>
            <Btn ch="All Doctors →" v="outline" sz="sm" onClick={()=>navigate("/doctors")}/>
            <Btn ch="All Nurses →" v="ghost" sz="sm" onClick={()=>navigate("/nurses")}/>
          </div>
        </div>

        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontWeight:700,fontSize:14,color:C.navy}}>Reports & Alerts</div>
            <span style={{width:22,height:22,background:C.rbg,borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:C.re}}>{crit.length+2}</span>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {[
              ["🚨","Critical patient — Ocean Jane Lupre (ICU-3)","Now",true,"/patients"],
              ["🚨","Critical patient — Rosa Iglesias (D-404)","Now",true,"/patients"],
              ["💊","IV Cannula 18G — below reorder threshold","8 min ago",true,"/inventory"],
              ["📋",`Invoice INV-0048 (Omar Ali) 8 days overdue`,"1 hr ago",false,"/payments"],
              ["👩‍⚕️","Nurse Yemi Adeyinka on leave — cover needed","2 hrs ago",false,"/nurses"],
            ].map(([ic,t,a,urg,link])=>(
              <div key={t} onClick={()=>navigate(link)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:urg?`${C.rbg}88`:C.tf,borderRadius:11,border:`1px solid ${urg?"#f5b8b8":C.bo}`,cursor:"pointer",transition:"transform .15s"}}
                onMouseEnter={e=>e.currentTarget.style.transform="translateX(3px)"}
                onMouseLeave={e=>e.currentTarget.style.transform=""}>
                <div style={{width:34,height:34,borderRadius:10,background:urg?C.rbg:C.tb,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{ic}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:12,color:C.navy}}>{t}</div>
                  <div style={{fontSize:11,color:C.mu}}>{a}</div>
                </div>
                <svg width={13} height={13} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bed Occupancy by Dept */}
      <div style={card}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div><div style={{fontWeight:700,fontSize:15,color:C.navy}}>Bed Occupancy by Department</div><div style={{fontSize:11,color:C.mu}}>Live capacity overview</div></div>
          <Btn ch="Departments →" v="ghost" sz="sm" onClick={()=>navigate("/departments")}/>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {depts?.map(d=>{
            const pct=Math.round((d.occupied/d.beds)*100);
            const col=pct>90?C.rl:pct>70?C.am:C.teal;
            return(
              <div key={d.id} style={{display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:130,fontSize:12.5,fontWeight:600,color:C.navy,flexShrink:0}}>{d.name}</div>
                <div style={{flex:1,height:10,background:C.tb,borderRadius:6,overflow:"hidden"}}>
                  <div style={{width:`${pct}%`,height:"100%",background:col,borderRadius:6,transition:"width .5s"}}/>
                </div>
                <div style={{fontSize:12,fontWeight:700,color:col,minWidth:56,textAlign:"right"}}>{d.occupied}/{d.beds}</div>
                <div style={{fontSize:11,color:C.mu,minWidth:34,textAlign:"right"}}>{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Calendar + Recent Activity */}
      <div style={{display:"grid",gridTemplateColumns:"320px 1fr",gap:18}}>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Calendar — July 2028</div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <button style={{background:"none",border:"none",cursor:"pointer",color:C.mu,fontSize:18,padding:"2px 8px"}}>‹</button>
            <span style={{fontWeight:700,fontSize:13,color:C.navy}}>July 2028</span>
            <button style={{background:"none",border:"none",cursor:"pointer",color:C.mu,fontSize:18,padding:"2px 8px"}}>›</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,marginBottom:4}}>
            {wds.map(d=><div key={d} style={{textAlign:"center",fontSize:10,color:C.mu,fontWeight:700,padding:"4px 0"}}>{d}</div>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
            {calDays.map((d,i)=>(
              <div key={i} onClick={()=>d&&setSelDay(d)}
                style={{textAlign:"center",padding:"7px 2px",borderRadius:9,fontSize:12.5,cursor:d?"pointer":"default",fontWeight:d===selDay?700:400,background:d===selDay?C.teal:d===21?"rgba(0,184,169,.15)":"transparent",color:d===selDay?"#fff":d===21?C.teal:d?C.sl:C.gh,border:d===21&&d!==selDay?`1px solid ${C.tl}`:"1px solid transparent"}}>
                {d||""}
              </div>
            ))}
          </div>
          <div style={{marginTop:14,borderTop:`1px solid ${C.bo}`,paddingTop:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{fontWeight:700,fontSize:12,color:C.navy}}>{selDay} July — Events</div>
              <Btn ch="+ Add" v="primary" sz="sm"/>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {CAL.map(ev=>(
                <div key={ev.t} style={{background:ev.bg,borderRadius:9,padding:"7px 12px",cursor:"pointer"}}>
                  <div style={{fontWeight:700,fontSize:11.5,color:ev.tc}}>{ev.title}</div>
                  <div style={{fontSize:10.5,color:ev.tc,opacity:.75}}>{ev.dur}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:16}}>Recent Activity Feed</div>
          <div style={{display:"flex",flexDirection:"column",gap:0}}>
            {[
              ["🚨","Critical alert — Rosa Iglesias (D-404) cardiac event","Now","Alert"],
              ["💉","Nurse Marcus Webb: Amiodarone infusion started for Ocean Lupre","10:55 AM","Clinical"],
              ["🏥","Felix Mueller discharged — Room 205 clear","08:30 AM","Discharge"],
              ["🛏️","Lea Rousseau admitted to Room A-108 — influenza","09:15 AM","Admission"],
              ["💊","Nurse Patricia Cole: Morning medications given to Caren Simpson","08:10 AM","Clinical"],
              ["📋","Camila Alvarez: Pre-op labs completed — cleared for surgery","07:45 AM","Lab"],
              ["🧾","INV-0053 (Rosa Iglesias) escalated to billing — 7 days overdue","Yesterday","Finance"],
              ["👩‍⚕️","Nurse Yemi Adeyinka commenced leave — Cardiology coverage arranged","Yesterday","Admin"],
            ].map(([ic,t,tm,tag])=>{
              const tagCol={Alert:C.re,Clinical:C.teal,Discharge:C.sl,Admission:C.bl,Lab:C.pu,Finance:C.am,Admin:C.gr}[tag]||C.teal;
              return(
                <div key={t} style={{display:"flex",gap:12,alignItems:"flex-start",padding:"11px 0",borderBottom:`1px solid ${C.tf}`}}>
                  <div style={{width:36,height:36,borderRadius:11,background:tag==="Alert"?C.rbg:C.tb,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{ic}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:C.navy,lineHeight:1.5,fontWeight:500}}>{t}</div>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginTop:3}}>
                      <span style={{fontSize:11,color:C.mu}}>{tm}</span>
                      <span style={{fontSize:10,fontWeight:700,padding:"1px 7px",borderRadius:20,background:`${tagCol}18`,color:tagCol}}>{tag}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
