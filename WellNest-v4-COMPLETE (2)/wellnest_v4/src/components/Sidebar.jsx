import { Link, useLocation } from "react-router-dom";
import { C } from "../theme";
import { NAV } from "../data";

export default function Sidebar({ msgCount }) {
  const location = useLocation();
  const active = location.pathname.replace("/", "") || "dashboard";

  const groups = [
    { label: "OVERVIEW", items: ["dashboard"] },
    { label: "CLINICAL", items: ["appointments","patients","doctors","nurses"] },
    { label: "OPERATIONS", items: ["departments","schedule","inventory"] },
    { label: "FINANCE & COMMS", items: ["payments","messages"] },
  ];

  return (
    <aside style={{width:238,minHeight:"100vh",background:C.gnv,padding:"0 0 24px",display:"flex",flexDirection:"column",position:"fixed",top:0,left:0,zIndex:100,boxShadow:"4px 0 24px rgba(0,0,0,.18)"}}>
      <div style={{padding:"20px 18px 16px",borderBottom:"1px solid rgba(255,255,255,.08)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:40,height:40,borderRadius:13,background:C.grd,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 12px rgba(0,184,169,.4)",flexShrink:0}}>
            <span style={{color:"#fff",fontWeight:900,fontSize:20}}>W</span>
          </div>
          <div>
            <div style={{fontWeight:900,fontSize:17,color:"#fff",letterSpacing:-.3}}>WellNest</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.35)",fontWeight:500}}>HMS v4.0 — 2028</div>
          </div>
        </div>
      </div>

      <nav style={{flex:1,padding:"10px 8px",overflowY:"auto"}}>
        {groups.map(g => {
          const groupItems = NAV.filter(n => g.items.includes(n.id));
          return (
            <div key={g.label} style={{marginBottom:8}}>
              <div style={{fontSize:9.5,fontWeight:800,color:"rgba(255,255,255,.25)",letterSpacing:1.4,padding:"8px 12px 4px",textTransform:"uppercase"}}>{g.label}</div>
              {groupItems.map(item => {
                const on = active === item.id;
                const isNew = item.id === "nurses";
                return (
                  <Link key={item.id} to={`/${item.id}`} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:11,margin:"1px 0",background:on?"rgba(0,184,169,.18)":"transparent",color:on?"#fff":"rgba(255,255,255,.5)",fontWeight:on?700:500,fontSize:13,transition:"all .18s",borderLeft:on?`3px solid ${C.teal}`:"3px solid transparent",textDecoration:"none",position:"relative"}}>
                    <svg width={17} height={17} fill="none" stroke="currentColor" strokeWidth={on?2:1.7} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0,opacity:on?1:.7}}>
                      <path d={item.ic}/>
                    </svg>
                    <span style={{flex:1}}>{item.label}</span>
                    {item.badge && msgCount > 0 && <span style={{background:C.rl,color:"#fff",borderRadius:"50%",width:18,height:18,fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{msgCount}</span>}
                    {isNew && <span style={{fontSize:9,fontWeight:800,background:"linear-gradient(135deg,#00B8A9,#007a73)",color:"#fff",padding:"2px 6px",borderRadius:8,letterSpacing:.3}}>NEW</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div style={{margin:"0 10px",padding:"13px 14px",borderRadius:13,background:"rgba(0,184,169,.1)",border:"1px solid rgba(0,184,169,.18)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
          <span style={{width:8,height:8,borderRadius:"50%",background:C.gl,display:"inline-block",boxShadow:`0 0 6px ${C.gl}`}}/>
          <span style={{fontSize:11,fontWeight:700,color:C.teal}}>System Online</span>
        </div>
        <div style={{fontSize:10,color:"rgba(255,255,255,.3)"}}>Last sync: just now · 🔒 Secure</div>
      </div>
    </aside>
  );
}
