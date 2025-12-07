import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { C } from "../theme";
import { NAV } from "../data";
import { Srch, Av } from "./ui";
import { useC } from "../context/AppContext";

export default function Header({ search, setSearch, toast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const page = location.pathname.replace("/", "") || "dashboard";
  const [showN, setShowN] = useState(false);
  const { pats, inv, pays } = useC();

  const crit = pats.filter(p => p.status === "Critical").length;
  const lowInv = inv.filter(i => i.stock <= i.reorder).length;
  const overdue = pays.filter(p => p.status === "Overdue").length;

  const notifs = [
    ...(crit > 0 ? [{icon:"🚨",text:`${crit} critical patient${crit>1?"s":""} — immediate attention required`,time:"Live",urgent:true,link:"/patients"}] : []),
    ...(lowInv > 0 ? [{icon:"📦",text:`${lowInv} inventory item${lowInv>1?"s":""} below reorder threshold`,time:"Today",urgent:lowInv>3,link:"/inventory"}] : []),
    ...(overdue > 0 ? [{icon:"💳",text:`${overdue} invoice${overdue>1?"s":""} overdue — follow-up required`,time:"Today",urgent:true,link:"/payments"}] : []),
    {icon:"💊",text:"IV Cannula 18G stock below reorder threshold",time:"8 min ago",urgent:true,link:"/inventory"},
    {icon:"📅",text:"Dr. Ameena Karim has 3 appointments today",time:"2 hrs ago",urgent:false,link:"/appointments"},
  ];
  const urgentCount = notifs.filter(n=>n.urgent).length;

  return (
    <header style={{height:64,background:C.wh,borderBottom:`1px solid ${C.bo}`,display:"flex",alignItems:"center",padding:"0 28px",gap:14,position:"sticky",top:0,zIndex:50,boxShadow:"0 1px 8px rgba(0,90,80,.05)"}}>
      <div style={{fontWeight:800,fontSize:16,color:C.navy,minWidth:160}}>{NAV.find(n=>n.id===page)?.label||"Dashboard"}</div>
      <div style={{flex:1,maxWidth:420}}>
        <Srch val={search} set={setSearch} ph="Search patients, doctors, nurses…" w="100%"/>
      </div>
      <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
        {/* Quick actions */}
        <div style={{display:"flex",gap:6}}>
          {[{ic:"M12 4v16m8-8H4",tip:"New Patient",link:"/patients"},{ic:"M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",tip:"New Appointment",link:"/appointments"}].map(a=>(
            <button key={a.tip} title={a.tip} onClick={()=>navigate(a.link)} style={{width:36,height:36,borderRadius:10,background:C.tf,border:`1.5px solid ${C.bo}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .18s"}} onMouseEnter={e=>{e.currentTarget.style.background=C.tb;e.currentTarget.style.borderColor=C.tl;}} onMouseLeave={e=>{e.currentTarget.style.background=C.tf;e.currentTarget.style.borderColor=C.bo;}}>
              <svg width={15} height={15} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round"><path d={a.ic}/></svg>
            </button>
          ))}
        </div>

        {/* Notifications */}
        <div style={{position:"relative"}}>
          <button onClick={()=>setShowN(v=>!v)} style={{width:38,height:38,borderRadius:11,background:showN?C.tb:C.tf,border:`1.5px solid ${showN?C.tl:C.bo}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",transition:"all .2s"}}>
            <svg width={17} height={17} fill="none" stroke={showN?C.teal:C.mu} strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            {urgentCount > 0 && <span style={{position:"absolute",top:-4,right:-4,width:17,height:17,background:C.rl,borderRadius:"50%",fontSize:9,fontWeight:800,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid white"}}>{urgentCount}</span>}
          </button>
          {showN && (
            <div onClick={e=>e.stopPropagation()} style={{position:"absolute",right:0,top:"calc(100% + 10px)",width:360,background:C.wh,borderRadius:18,boxShadow:C.shl,border:`1px solid ${C.bo}`,zIndex:200,overflow:"hidden"}}>
              <div style={{padding:"16px 18px",borderBottom:`1px solid ${C.bo}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontWeight:800,fontSize:14,color:C.navy}}>Notifications</span>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  {urgentCount > 0 && <span style={{fontSize:10,fontWeight:700,color:C.re,background:C.rbg,padding:"2px 8px",borderRadius:20}}>{urgentCount} urgent</span>}
                  <button onClick={()=>setShowN(false)} style={{fontSize:11,color:C.teal,background:"none",border:"none",cursor:"pointer",fontWeight:700}}>Dismiss all</button>
                </div>
              </div>
              <div style={{maxHeight:320,overflowY:"auto"}}>
                {notifs.map((n,i)=>(
                  <div key={i} onClick={()=>{if(n.link){navigate(n.link);setShowN(false);}}} style={{display:"flex",gap:12,padding:"13px 18px",borderBottom:`1px solid ${C.tf}`,background:n.urgent?"rgba(239,68,68,.04)":"transparent",cursor:n.link?"pointer":"default",transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.tf}
                    onMouseLeave={e=>e.currentTarget.style.background=n.urgent?"rgba(239,68,68,.04)":"transparent"}>
                    <span style={{fontSize:18,flexShrink:0,marginTop:1}}>{n.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12.5,color:C.navy,lineHeight:1.5,fontWeight:n.urgent?600:400}}>{n.text}</div>
                      <div style={{fontSize:11,color:C.mu,marginTop:2}}>{n.time}</div>
                    </div>
                    {n.urgent && <span style={{fontSize:9,fontWeight:800,color:C.re,background:C.rbg,padding:"2px 7px",borderRadius:20,alignSelf:"flex-start",whiteSpace:"nowrap",marginTop:2}}>URGENT</span>}
                  </div>
                ))}
              </div>
              <div style={{padding:"12px 18px",textAlign:"center",borderTop:`1px solid ${C.bo}`}}>
                <button onClick={()=>setShowN(false)} style={{fontSize:12,color:C.teal,background:"none",border:"none",cursor:"pointer",fontWeight:700}}>View all notifications →</button>
              </div>
            </div>
          )}
        </div>

        {/* User */}
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"7px 13px",borderRadius:13,background:C.tf,border:`1.5px solid ${C.bo}`,cursor:"pointer",transition:"all .2s"}}
          onMouseEnter={e=>{e.currentTarget.style.background=C.tb;e.currentTarget.style.borderColor=C.tl;}}
          onMouseLeave={e=>{e.currentTarget.style.background=C.tf;e.currentTarget.style.borderColor=C.bo;}}>
          <Av src="https://i.pravatar.cc/36?img=20" name="Alfredo Westervelt" size={32}/>
          <div>
            <div style={{fontSize:12.5,fontWeight:700,color:C.navy,lineHeight:1.2}}>Alfredo Westervelt</div>
            <div style={{fontSize:10,color:C.teal,fontWeight:600}}>Administrator</div>
          </div>
          <svg width={13} height={13} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7"/></svg>
        </div>
      </div>
    </header>
  );
}
