import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Btn, Av, Badge, Modal, Srch } from "../components";

const DAYS    = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const WEEK_DATES = ["15","16","17","18","19","20","21"]; // Jul 2028
const SHIFTS = ["07:00–11:00","08:00–12:00","09:00–13:00","10:00–14:00",
                "11:00–15:00","12:00–16:00","13:00–17:00","14:00–18:00","On Call","Night Shift"];

// ── Shift detail popup ─────────────────────────────────────────
function ShiftPopup({ doc, day, date, onClose, onToggle, goTo }) {
  const { appts } = useC();
  const on      = doc.sch?.[day];
  const dayAppts = appts.filter(a => a.doctorId === doc.id && a.date === `2028-07-${date}`);

  return (
    <div>
      {/* Doctor header */}
      <div style={{ display:"flex", gap:14, alignItems:"center",
        padding:"14px 16px", background:C.tf, borderRadius:14,
        border:`1px solid ${C.bo}`, marginBottom:18 }}>
        <div style={{ position:"relative" }}>
          <img src={doc.img} alt={doc.name}
            style={{ width:52, height:52, borderRadius:"50%", objectFit:"cover" }}/>
          <span style={{ position:"absolute", bottom:-2, right:-2, width:13, height:13,
            borderRadius:"50%", border:"2px solid white",
            background:doc.status==="Available"?C.gl:C.rl }}/>
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:15, color:C.navy }}>{doc.name}</div>
          <div style={{ fontSize:12, color:C.teal, fontWeight:600 }}>{doc.spec}</div>
          <div style={{ fontSize:11, color:C.mu }}>⭐ {doc.rating}/5 · {doc.pts} patients</div>
        </div>
        <Badge s={doc.status}/>
      </div>
      {/* Shift info */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:18 }}>
        {[
          ["Day",        day,                    "📅", on?C.navy:C.mu],
          ["Date",       `${date} Jul 2028`,     "🗓️", C.navy],
          ["Shift",      on?doc.shift:"Day Off",  "🕐", on?C.gr:C.sl],
          ["Status",     doc.status,              "🔵", doc.status==="Available"?C.gr:C.re],
        ].map(([l,v,ic,c])=>(
          <div key={l} style={{ background:C.tf, borderRadius:12, padding:"11px 14px", border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:20, marginBottom:4 }}>{ic}</div>
            <div style={{ fontWeight:700, fontSize:14, color:c }}>{v}</div>
            <div style={{ fontSize:11, color:C.mu }}>{l}</div>
          </div>
        ))}
      </div>
      {/* Appointments that day */}
      {dayAppts.length>0 && (
        <div style={{ marginBottom:18 }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.mu,
            textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>
            Appointments on {day} {date} Jul
          </div>
          {dayAppts.map(a=>(
            <div key={a.id} style={{ display:"flex", gap:10, alignItems:"center",
              padding:"10px 13px", borderRadius:11, border:`1px solid ${C.bo}`,
              marginBottom:8, background:C.ow }}>
              <span style={{ fontSize:18 }}>📅</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, fontSize:13, color:C.navy }}>{a.name}</div>
                <div style={{ fontSize:11, color:C.mu }}>{a.time} · {a.treatment}</div>
              </div>
              <Badge s={a.status}/>
            </div>
          ))}
        </div>
      )}
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Close"           v="outline" onClick={onClose}/>
        <Btn ch={on?"🔴 Mark Off":"🟢 Mark On"} v={on?"amber":"ghost"} onClick={()=>{onToggle(doc.id,day);onClose();}}/>
        <Btn ch="👤 Profile →"    v="primary" onClick={()=>goTo("/doctors")}/>
      </div>
    </div>
  );
}

export default function Schedule() {
  const { docs, setDocs, appts } = useC();
  const navigate = useNavigate();
  const [search, setSrch]     = useState("");
  const [popup, setPopup]     = useState(null); // { doc, day, date }
  const [weekOffset, setWeekOffset] = useState(0);
  const [today] = useState("Thu");

  const filteredDocs = useMemo(()=>
    docs.filter(d=>[d.name,d.spec,d.dept].join(" ").toLowerCase().includes(search.toLowerCase()))
  ,[docs,search]);

  const weekStart = 15 + weekOffset * 7;
  const weekLabel = `${weekStart}–${weekStart+6} Jul 2028`;

  const toggleShift = (docId, day) => {
    setDocs(prev=>prev.map(d=>
      d.id===docId ? { ...d, sch:{ ...d.sch, [day]:!d.sch?.[d.sch&&day] } } : d
    ));
  };

  // Count doctors working each day
  const dayCounts = DAYS.map(d=>({
    day:d,
    count:docs.filter(doc=>doc.sch?.[d]).length,
    appts:appts.filter(a=>{
      const idx = DAYS.indexOf(d);
      return a.date===`2028-07-${weekStart+idx}`;
    }).length,
  }));

  // Stats
  const totalShifts     = docs.reduce((s,d)=>s+DAYS.filter(day=>d.sch?.[day]).length,0);
  const availableToday  = docs.filter(d=>d.sch?.[today]).length;
  const avgShifts       = (totalShifts/docs.length).toFixed(1);
  const weekendWorkers  = docs.filter(d=>d.sch?.["Sat"]||d.sch?.["Sun"]).length;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Doctors Schedule</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>Week of {weekLabel}</p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn ch="‹ Previous" v="outline" onClick={()=>setWeekOffset(w=>w-1)}/>
          <Btn ch="Today"      v="ghost"   onClick={()=>setWeekOffset(0)}/>
          <Btn ch="Next ›"     v="outline" onClick={()=>setWeekOffset(w=>w+1)}/>
          <Btn ch="📅 Book Appt" v="primary" onClick={()=>navigate("/appointments")}/>
        </div>
      </div>

      {/* ── Stats tiles ── */}
      <div style={{ display:"flex", gap:12 }}>
        {[
          { l:"On Duty Today",  v:availableToday,         c:C.gr,   bg:C.gbg,  ic:"🟢" },
          { l:"Total Shifts",   v:totalShifts,            c:C.navy, bg:C.tb,   ic:"📋" },
          { l:"Avg Shifts/Dr",  v:avgShifts,              c:C.teal, bg:C.tf,   ic:"📊" },
          { l:"Weekend Staff",  v:weekendWorkers,          c:C.am,   bg:C.abg,  ic:"🗓️" },
          { l:"Today's Appts",  v:dayCounts.find(d=>d.day===today)?.appts||0, c:C.bl, bg:C.bbg, ic:"📅" },
        ].map(s=>(
          <div key={s.l} style={{ ...card, flex:1, padding:"14px 16px", borderTop:`4px solid ${s.c}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:s.bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{s.ic}</div>
              <div>
                <div style={{ fontWeight:800, fontSize:20, color:s.c, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{s.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Legend + search ── */}
      <div style={{ display:"flex", gap:20, alignItems:"center", flexWrap:"wrap" }}>
        <Srch val={search} set={setSrch} ph="Search doctor, specialty…" w={260}/>
        <div style={{ display:"flex", gap:16, fontSize:12, color:C.mu }}>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:20, height:14, background:C.teal, borderRadius:4, display:"inline-block" }}/>
            Active Shift
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:20, height:14, background:C.tb, borderRadius:4,
              display:"inline-block", border:`1px solid ${C.tl}` }}/>
            Today
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ fontSize:13 }}>—</span> Day Off
          </div>
        </div>
      </div>

      {/* ── Schedule grid ── */}
      <div style={{ ...card, overflowX:"auto", padding:0 }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr>
              <th style={{ textAlign:"left", padding:"14px 18px", color:C.mu,
                fontWeight:700, fontSize:11, textTransform:"uppercase", letterSpacing:.6,
                borderBottom:`2px solid ${C.bo}`, minWidth:240, background:C.ow }}>Doctor</th>
              {DAYS.map((d,i)=>{
                const isToday = d===today;
                const dateNum = weekStart+i;
                const dayApptCount = appts.filter(a=>a.date===`2028-07-${dateNum}`).length;
                return (
                  <th key={d} style={{ textAlign:"center", padding:"12px 8px",
                    color:isToday?C.teal:C.mu, fontWeight:700, fontSize:11,
                    textTransform:"uppercase", letterSpacing:.6,
                    borderBottom:`2px solid ${C.bo}`, minWidth:100,
                    background:isToday?C.tb:C.ow }}>
                    {d}
                    <div style={{ fontWeight:500, fontSize:10, opacity:.85, marginTop:2 }}>
                      {dateNum} Jul
                    </div>
                    {dayApptCount>0 && (
                      <div style={{ marginTop:3 }}>
                        <span style={{ background:C.teal, color:"#fff",
                          borderRadius:20, padding:"1px 6px", fontSize:9, fontWeight:700 }}>
                          {dayApptCount} appt{dayApptCount>1?"s":""}
                        </span>
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filteredDocs.map(doc=>(
              <tr key={doc.id} style={{ borderBottom:`1px solid ${C.tf}` }}
                onMouseEnter={e=>e.currentTarget.style.background=C.ow}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                {/* Doctor info cell */}
                <td style={{ padding:"13px 18px", cursor:"pointer" }}
                  onClick={()=>navigate("/doctors")}>
                  <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                    <div style={{ position:"relative" }}>
                      <Av src={doc.img} name={doc.name} size={38}/>
                      <span style={{ position:"absolute", bottom:0, right:0, width:10, height:10,
                        borderRadius:"50%", border:"2px solid white",
                        background:doc.status==="Available"?C.gl:C.rl }}/>
                    </div>
                    <div>
                      <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{doc.name}</div>
                      <div style={{ fontSize:11, color:C.teal, fontWeight:600 }}>{doc.spec}</div>
                      <div style={{ fontSize:10, color:C.mu }}>
                        {DAYS.filter(d=>doc.sch?.[d]).length} days/week
                      </div>
                    </div>
                  </div>
                </td>
                {/* Day cells */}
                {DAYS.map((d,i)=>{
                  const on   = doc.sch?.[d];
                  const isToday = d===today;
                  const dateNum = weekStart+i;
                  const dayAppts = appts.filter(a=>a.doctorId===doc.id&&a.date===`2028-07-${dateNum}`);
                  return (
                    <td key={d} style={{ textAlign:"center", padding:"10px 6px",
                      background:isToday?"rgba(0,184,169,0.04)":"transparent" }}>
                      <div onClick={()=>setPopup({doc,day:d,date:String(dateNum)})}
                        style={{ display:"inline-flex", flexDirection:"column",
                          alignItems:"center", gap:3, cursor:"pointer",
                          transition:"transform .15s" }}
                        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.08)"}
                        onMouseLeave={e=>e.currentTarget.style.transform=""}>
                        {on ? (
                          <div style={{ background:C.grd, color:"#fff", borderRadius:10,
                            padding:"6px 8px", fontSize:11, fontWeight:700,
                            minWidth:72, boxShadow:`0 2px 8px ${C.teal}40` }}>
                            {doc.shift.split("–")[0]}
                            <div style={{ fontSize:9, opacity:.85, fontWeight:500 }}>
                              {doc.shift.split("–")[1]}
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize:16, color:C.gh }}>—</span>
                        )}
                        {dayAppts.length>0 && (
                          <span style={{ background:C.navy, color:"#fff",
                            borderRadius:20, padding:"1px 6px", fontSize:9, fontWeight:700 }}>
                            {dayAppts.length} appt{dayAppts.length>1?"s":""}
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            {filteredDocs.length===0 && (
              <tr><td colSpan={8} style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                No doctors match your search.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Day summary cards ── */}
      <div style={{ display:"flex", gap:12 }}>
        {dayCounts.map(({ day, count, appts:cnt }) => {
          const isToday = day===today;
          const barColor = count>=6?C.gr:count>=4?C.teal:count>=2?C.am:C.re;
          return (
            <div key={day} style={{ ...card, flex:1, padding:"13px 10px", textAlign:"center",
              borderTop:`3px solid ${isToday?C.teal:barColor}`,
              background:isToday?C.tb:C.wh, transition:"all .2s" }}
              onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
              onMouseLeave={e=>e.currentTarget.style.boxShadow=C.sh}>
              <div style={{ fontSize:12, fontWeight:700, color:isToday?C.teal:C.mu, marginBottom:3 }}>{day}</div>
              <div style={{ fontWeight:800, fontSize:22, color:barColor, lineHeight:1 }}>{count}</div>
              <div style={{ fontSize:10, color:C.mu, marginTop:1 }}>doctors</div>
              {cnt>0 && (
                <div style={{ marginTop:4, fontSize:10, fontWeight:700,
                  color:C.teal, background:C.tb, borderRadius:20, padding:"1px 6px" }}>
                  {cnt} appt{cnt>1?"s":""}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Shift popup modal ── */}
      {popup && (
        <Modal
          title={`${popup.doc.name} — ${popup.day} ${popup.date} Jul`}
          sub={popup.doc.spec}
          onClose={()=>setPopup(null)} width={520}>
          <ShiftPopup
            doc={popup.doc} day={popup.day} date={popup.date}
            onClose={()=>setPopup(null)}
            onToggle={(docId,day)=>toggleShift(docId,day)}
            goTo={path=>{setPopup(null);navigate(path);}}
          />
        </Modal>
      )}
    </div>
  );
}
