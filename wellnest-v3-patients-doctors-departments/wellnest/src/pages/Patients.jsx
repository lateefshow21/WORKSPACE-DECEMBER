import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn } from "../components";

// ── Per-patient vitals ────────────────────────────────────────
const VITALS = {
  p1:  { bp:"142/88", hr:82,  temp:37.1, o2:97, trend:"stable"    },
  p2:  { bp:"118/76", hr:74,  temp:36.8, o2:99, trend:"stable"    },
  p3:  { bp:"88/54",  hr:118, temp:38.2, o2:91, trend:"critical"  },
  p4:  { bp:"110/70", hr:90,  temp:37.6, o2:96, trend:"improving" },
  p5:  { bp:"116/74", hr:72,  temp:36.9, o2:99, trend:"stable"    },
  p6:  { bp:"120/80", hr:68,  temp:36.6, o2:99, trend:"stable"    },
  p7:  { bp:"108/68", hr:96,  temp:38.4, o2:95, trend:"improving" },
  p8:  { bp:"128/82", hr:78,  temp:36.7, o2:98, trend:"stable"    },
  p9:  { bp:"110/72", hr:88,  temp:37.0, o2:99, trend:"recovering"},
  p10: { bp:"120/78", hr:70,  temp:36.5, o2:99, trend:"stable"    },
};

// ── Per-patient activity timeline ─────────────────────────────
const TIMELINE = {
  p1: [
    { t:"2028-07-20 11:00", icon:"💊", ev:"Amlodipine 5mg administered",           tag:"Medication" },
    { t:"2028-07-20 09:00", icon:"🩺", ev:"BP reading: 142/88 mmHg recorded",      tag:"Vitals"     },
    { t:"2028-07-19 14:00", icon:"🔬", ev:"Blood panel results reviewed by doctor", tag:"Lab"        },
    { t:"2028-07-18 10:00", icon:"🏥", ev:"Admitted to Ward B, Room B-204",         tag:"Admission"  },
  ],
  p2: [
    { t:"2028-07-20 10:00", icon:"🦴", ev:"Physiotherapy session completed",        tag:"Therapy"    },
    { t:"2028-07-19 15:00", icon:"🔬", ev:"X-ray images uploaded to portal",        tag:"Imaging"    },
    { t:"2028-07-19 09:00", icon:"🏥", ev:"Admitted to Ward A, Room A-102",         tag:"Admission"  },
  ],
  p3: [
    { t:"2028-07-20 12:30", icon:"🚨", ev:"CRITICAL — BP dropped to 88/54 mmHg",   tag:"Alert"      },
    { t:"2028-07-20 11:00", icon:"💉", ev:"IV amiodarone infusion started",          tag:"Medication" },
    { t:"2028-07-20 10:00", icon:"❤️",  ev:"Continuous ECG monitoring activated",    tag:"Monitoring" },
    { t:"2028-07-20 08:00", icon:"🏥", ev:"Emergency transfer to ICU-3",            tag:"Transfer"   },
  ],
  p4: [
    { t:"2028-07-20 09:00", icon:"💨", ev:"Nebuliser therapy — morning dose given", tag:"Therapy"    },
    { t:"2028-07-19 18:00", icon:"🌡️", ev:"Temp 37.6°C, improving from 38.1°C",    tag:"Vitals"     },
    { t:"2028-07-17 11:00", icon:"🏥", ev:"Admitted to Ward C, Room C-310",         tag:"Admission"  },
  ],
  p5: [
    { t:"2028-07-20 14:00", icon:"🔬", ev:"Patch test confirmed fragrance allergy", tag:"Lab"        },
    { t:"2028-07-20 10:00", icon:"💊", ev:"Betamethasone cream prescribed",         tag:"Medication" },
    { t:"2028-07-20 09:00", icon:"🏥", ev:"Outpatient visit — Dermatology clinic",  tag:"Visit"      },
  ],
  p6: [
    { t:"2028-07-10 14:00", icon:"🚪", ev:"Discharged — topiramate 50mg prescribed",tag:"Discharge"  },
    { t:"2028-07-10 11:00", icon:"🧠", ev:"MRI results: no new lesions found",      tag:"Imaging"    },
    { t:"2028-07-07 09:00", icon:"🏥", ev:"Admitted for cluster migraine episode",  tag:"Admission"  },
  ],
  p7: [
    { t:"2028-07-20 10:00", icon:"🌡️", ev:"Temperature 38.4°C — trending down",    tag:"Vitals"     },
    { t:"2028-07-20 08:00", icon:"💉", ev:"IV fluids 1L/8h started",                tag:"Medication" },
    { t:"2028-07-20 07:00", icon:"🏥", ev:"Admitted to Ward A, Room A-108",         tag:"Admission"  },
  ],
  p8: [
    { t:"2028-07-20 09:00", icon:"❤️",  ev:"Post-stent vitals stable — reviewed",   tag:"Vitals"     },
    { t:"2028-07-19 11:00", icon:"💊", ev:"Aspirin 100mg + atorvastatin 40mg given",tag:"Medication" },
    { t:"2028-07-15 08:00", icon:"⚕️", ev:"Coronary stent placement — successful",  tag:"Surgery"    },
  ],
  p9: [
    { t:"2028-07-21 15:00", icon:"⚕️", ev:"Appendectomy completed successfully",    tag:"Surgery"    },
    { t:"2028-07-21 08:00", icon:"💊", ev:"Pre-operative medications administered",  tag:"Medication" },
    { t:"2028-07-21 07:00", icon:"🏥", ev:"Admitted — surgical preparation started",tag:"Admission"  },
  ],
  p10:[
    { t:"2028-07-20 15:00", icon:"👁️", ev:"IOP reading: 18 mmHg — well controlled", tag:"Vitals"     },
    { t:"2028-07-19 10:00", icon:"💊", ev:"Timolol 0.5% eye drops administered",    tag:"Medication" },
    { t:"2028-07-19 09:00", icon:"🏥", ev:"Outpatient check — Ophthalmology",       tag:"Visit"      },
  ],
};

const TAG_C = {
  Alert:     { bg:C.rbg,    c:C.re   }, Admission: { bg:C.bbg, c:C.bl   },
  Medication:{ bg:"#ede9fe",c:"#5b21b6"},Therapy:  { bg:C.gbg, c:C.gr   },
  Vitals:    { bg:C.tb,     c:C.teal }, Lab:       { bg:C.abg, c:C.am   },
  Imaging:   { bg:C.abg,    c:C.am   }, Monitoring:{ bg:C.rbg, c:C.re   },
  Transfer:  { bg:C.bbg,    c:C.bl   }, Surgery:   { bg:"#ede9fe",c:"#5b21b6"},
  Discharge: { bg:"#eceff1",c:C.sl   }, Visit:     { bg:C.gbg, c:C.gr   },
};

// ── Vital card ────────────────────────────────────────────────
function VCard({ label, value, icon, ok, unit="" }) {
  return (
    <div style={{ background:ok?C.tf:C.rbg, borderRadius:14, padding:"14px 16px",
      border:`1.5px solid ${ok?C.bo:"#f5b8b8"}`, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:-12, right:-12, width:52, height:52,
        borderRadius:"50%", background:`${ok?C.teal:C.re}10` }}/>
      <div style={{ fontSize:22, marginBottom:6 }}>{icon}</div>
      <div style={{ fontWeight:800, fontSize:19, color:ok?C.navy:C.re, lineHeight:1, marginBottom:3 }}>
        {value}{unit}
      </div>
      <div style={{ fontSize:11, color:ok?C.mu:C.re, fontWeight:600 }}>{label}</div>
      {!ok && <div style={{ fontSize:10, color:C.re, fontWeight:700, marginTop:4 }}>⚠️ Abnormal</div>}
    </div>
  );
}

// ── Patient detail drawer (modal) ─────────────────────────────
function PatDetail({ pat:p, tab, setTab, onEdit, onDischarge, onClose, goTo }) {
  const { appts, pays } = useC();
  const ptAppts   = appts.filter(a => a.patientId === p.id);
  const ptPays    = pays.filter(x => x.patientId === p.id);
  const vit       = VITALS[p.id] || VITALS.p1;
  const timeline  = TIMELINE[p.id] || [];

  const billed  = ptPays.reduce((s,x)=>s+x.amount,0);
  const paid    = ptPays.reduce((s,x)=>s+x.paid,0);
  const balance = billed - paid;

  const trendMeta = {
    critical:  { c:C.re,   icon:"🔴" },
    improving: { c:C.teal, icon:"📈" },
    stable:    { c:C.gr,   icon:"✅" },
    recovering:{ c:C.am,   icon:"🔄" },
  }[vit.trend] || { c:C.gr, icon:"✅" };

  const TABS = ["overview","vitals","appointments","billing","timeline","notes"];

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display:"flex", gap:16, alignItems:"flex-start",
        paddingBottom:18, borderBottom:`1px solid ${C.bo}`, marginBottom:18 }}>
        <div style={{ position:"relative" }}>
          <Av src={p.img} name={p.name} size={76}/>
          <span style={{ position:"absolute", bottom:2, right:2, width:16, height:16,
            borderRadius:"50%", border:"2.5px solid white",
            background: p.status==="Critical"?C.rl : p.status==="Discharged"?C.gh : C.gl }}/>
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:20, color:C.navy, marginBottom:5 }}>{p.name}</div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:6 }}>
            <Badge s={p.status} sz="md"/>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:C.tb, color:C.teal }}>{p.blood}</span>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:C.ow, color:C.sl }}>{p.gender} · {p.age} yrs</span>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:`${trendMeta.c}18`, color:trendMeta.c }}>
              {trendMeta.icon} {vit.trend}
            </span>
          </div>
          <div style={{ fontSize:12, color:C.mu }}>{p.email} · {p.phone}</div>
          <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>
            🏥 {p.ward!=="—" ? `${p.ward} · ${p.room}` : "Not currently admitted"} ·{" "}
            <span style={{ color:C.teal, fontWeight:600, cursor:"pointer" }} onClick={()=>goTo("/doctors")}>{p.doctor} ↗</span>
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
          <Btn ch="✏️ Edit"       v="outline" sz="sm" onClick={onEdit}/>
          {p.status!=="Discharged" && <Btn ch="🚪 Discharge" v="amber" sz="sm" onClick={onDischarge}/>}
          <Btn ch="📅 Book Appt"  v="ghost"   sz="sm" onClick={()=>goTo("/appointments")}/>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.bo}`, marginBottom:20, overflowX:"auto" }}>
        {TABS.map(t => {
          const labels = { overview:"👤 Overview", vitals:"🩺 Vitals", appointments:"📅 Appointments",
                           billing:"💳 Billing", timeline:"📋 Timeline", notes:"📝 Notes" };
          return (
            <button key={t} onClick={()=>setTab(t)} style={{ padding:"9px 16px", border:"none",
              cursor:"pointer", fontWeight:700, fontSize:12.5, fontFamily:"inherit",
              background:"transparent", whiteSpace:"nowrap",
              color:tab===t?C.teal:C.mu,
              borderBottom:tab===t?`2.5px solid ${C.teal}`:"2.5px solid transparent",
              transition:"all .2s" }}>
              {labels[t]}
            </button>
          );
        })}
      </div>

      {/* ── OVERVIEW ── */}
      {tab==="overview" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 28px", marginBottom:20 }}>
            <div>
              <div style={{ fontSize:10.5, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Personal</div>
              <IF label="Date of Birth"  value={p.dob}/>
              <IF label="Blood Type"     value={<span style={{ fontWeight:700, color:C.teal }}>{p.blood}</span>}/>
              <IF label="Phone"          value={p.phone}/>
              <IF label="Email"          value={p.email}/>
              <IF label="Allergies"      value={<span style={{ color:p.allergies&&p.allergies!=="None"?C.re:C.gr, fontWeight:700 }}>{p.allergies||"None"}</span>}/>
            </div>
            <div>
              <div style={{ fontSize:10.5, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Admission</div>
              <IF label="Admitted"         value={p.admitted}/>
              <IF label="Ward · Room"      value={`${p.ward} · ${p.room}`}/>
              <IF label="Attending Doctor" value={p.doctor}/>
              <IF label="Diagnosis"        value={<span style={{ fontWeight:700, color:C.navy }}>{p.diagnosis}</span>}/>
              <IF label="Height · Weight"  value={`${p.height||"—"} · ${p.weight||"—"}`}/>
            </div>
          </div>
          {/* Quick stats */}
          <div style={{ display:"flex", gap:10 }}>
            {[
              ["Appointments", ptAppts.length, C.teal, C.tb, "📅"],
              ["Invoices",     ptPays.length,  C.navy, C.bbg,"💳"],
              ["Balance Due",  `$${balance.toLocaleString()}`, balance>0?C.re:C.gr, balance>0?C.rbg:C.gbg, "💰"],
              ["Days Admitted",
                p.admitted&&p.admitted!=="—"
                  ? Math.max(0,Math.ceil((new Date("2028-07-21")-new Date(p.admitted))/86400000))
                  : "—",
                C.am, C.abg, "📆"],
            ].map(([l,v,c,bg,ic])=>(
              <div key={l} style={{ flex:1, background:bg, borderRadius:12, padding:"12px 14px", border:`1px solid ${c}22` }}>
                <div style={{ fontSize:16, marginBottom:4 }}>{ic}</div>
                <div style={{ fontWeight:800, fontSize:18, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── VITALS ── */}
      {tab==="vitals" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
            <VCard label="Blood Pressure" value={vit.bp}   icon="💓" ok={!vit.bp.startsWith("8")&&!vit.bp.startsWith("17")}/>
            <VCard label="Heart Rate"     value={vit.hr}   icon="❤️"  ok={vit.hr<100&&vit.hr>50} unit=" bpm"/>
            <VCard label="Temperature"    value={vit.temp} icon="🌡️" ok={vit.temp<37.8}          unit="°C"/>
            <VCard label="O₂ Saturation"  value={vit.o2}   icon="🫁" ok={vit.o2>=95}              unit="%"/>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
            <VCard label="Height" value={p.height||"—"} icon="📏" ok={true}/>
            <VCard label="Weight" value={p.weight||"—"} icon="⚖️" ok={true}/>
          </div>
          <div style={{ background:C.tf, borderRadius:14, padding:"14px 18px", border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:10.5, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:8 }}>Clinical Notes</div>
            <div style={{ fontSize:13, color:C.navy, lineHeight:1.8 }}>{p.notes||"No clinical notes recorded."}</div>
          </div>
        </div>
      )}

      {/* ── APPOINTMENTS ── */}
      {tab==="appointments" && (
        <div>
          {ptAppts.length===0
            ? (<div style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                <div style={{ fontSize:38, marginBottom:10 }}>📅</div>
                <div style={{ fontWeight:700, fontSize:14, marginBottom:10 }}>No appointments yet</div>
                <Btn ch="Book Appointment →" v="primary" sz="sm" onClick={()=>goTo("/appointments")}/>
              </div>)
            : ptAppts.map(a=>(
              <div key={a.id} style={{ display:"flex", gap:12, padding:"13px 16px",
                borderRadius:13, border:`1px solid ${C.bo}`, marginBottom:10,
                alignItems:"center", background:C.ow, transition:"box-shadow .2s" }}
                onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
                onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                <div style={{ width:44, height:44, borderRadius:12, flexShrink:0,
                  background:a.status==="Confirmed"?C.gbg:a.status==="Cancelled"?C.rbg:C.abg,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📅</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{a.treatment}</div>
                  <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>
                    {a.date} · {a.time} · <span style={{ color:C.teal }}>{a.doctor}</span>
                  </div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <Badge s={a.status}/>
                  <Badge s={a.priority}/>
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* ── BILLING ── */}
      {tab==="billing" && (
        <div>
          <div style={{ display:"flex", gap:10, marginBottom:16 }}>
            {[["Billed",`$${billed.toLocaleString()}`,C.navy,C.tb],
              ["Paid",`$${paid.toLocaleString()}`,C.gr,C.gbg],
              ["Balance",`$${balance.toLocaleString()}`,balance>0?C.re:C.gr,balance>0?C.rbg:C.gbg]
            ].map(([l,v,c,bg])=>(
              <div key={l} style={{ flex:1, background:bg, borderRadius:12, padding:"12px 14px", border:`1px solid ${c}22` }}>
                <div style={{ fontWeight:800, fontSize:18, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:3 }}>{l}</div>
              </div>
            ))}
          </div>
          {ptPays.length===0
            ? <div style={{ textAlign:"center", padding:30, color:C.mu }}>No invoices on record.</div>
            : ptPays.map(inv=>(
              <div key={inv.id} style={{ display:"flex", gap:12, padding:"13px 16px",
                borderRadius:13, border:`1px solid ${C.bo}`, marginBottom:10,
                alignItems:"center", background:C.ow }}>
                <div style={{ width:44, height:44, borderRadius:12, flexShrink:0,
                  background:inv.status==="Paid"?C.gbg:C.rbg,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>💳</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{inv.service}</div>
                  <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>{inv.id} · Due {inv.due}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontWeight:800, fontSize:14, color:C.navy, marginBottom:4 }}>${inv.amount.toLocaleString()}</div>
                  <Badge s={inv.status}/>
                </div>
              </div>
            ))
          }
          <div style={{ marginTop:12, display:"flex", justifyContent:"flex-end" }}>
            <Btn ch="All Invoices →" v="ghost" sz="sm" onClick={()=>goTo("/payments")}/>
          </div>
        </div>
      )}

      {/* ── TIMELINE ── */}
      {tab==="timeline" && (
        <div style={{ position:"relative", paddingLeft:28 }}>
          <div style={{ position:"absolute", left:11, top:0, bottom:0, width:2, background:C.bo }}/>
          {timeline.length===0
            ? <div style={{ textAlign:"center", padding:30, color:C.mu }}>No activity on record.</div>
            : timeline.map((ev,i)=>{
              const tc = TAG_C[ev.tag]||{ bg:C.tb, c:C.teal };
              return (
                <div key={i} style={{ position:"relative", marginBottom:16 }}>
                  <div style={{ position:"absolute", left:-17, top:10, width:12, height:12,
                    borderRadius:"50%", background:tc.c,
                    border:"2px solid white", boxShadow:`0 0 0 2px ${tc.c}40` }}/>
                  <div style={{ background:C.ow, borderRadius:13, padding:"12px 16px",
                    border:`1px solid ${C.bo}`, transition:"box-shadow .2s" }}
                    onMouseEnter={e=>e.currentTarget.style.boxShadow=C.sh}
                    onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:3 }}>
                      <span style={{ fontSize:18 }}>{ev.icon}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:C.navy, flex:1 }}>{ev.ev}</span>
                      <span style={{ fontSize:10, fontWeight:700, padding:"2px 8px",
                        borderRadius:20, background:tc.bg, color:tc.c }}>{ev.tag}</span>
                    </div>
                    <div style={{ fontSize:11, color:C.mu, marginLeft:28 }}>{ev.t}</div>
                  </div>
                </div>
              );
            })
          }
        </div>
      )}

      {/* ── NOTES ── */}
      {tab==="notes" && (
        <div>
          <div style={{ background:C.rbg, borderRadius:12, padding:"10px 14px",
            marginBottom:14, border:"1px solid #f5b8b8", display:"flex", gap:8 }}>
            <span style={{ fontSize:18, flexShrink:0 }}>🚨</span>
            <div>
              <div style={{ fontSize:12, fontWeight:700, color:C.re }}>Known Allergies</div>
              <div style={{ fontSize:13, color:C.navy }}>{p.allergies||"None recorded"}</div>
            </div>
          </div>
          <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:8 }}>Clinical Notes</div>
          <textarea defaultValue={p.notes} rows={7} placeholder="Add clinical notes…"
            style={{ width:"100%", padding:"12px 16px", borderRadius:12,
              border:`1.5px solid ${C.bo}`, fontSize:13, outline:"none",
              background:C.tf, fontFamily:"inherit", color:C.navy,
              lineHeight:1.7, boxSizing:"border-box", resize:"vertical" }}/>
          <div style={{ marginTop:12, display:"flex", gap:10, justifyContent:"flex-end" }}>
            <Btn ch="🖨️ Print" v="outline" sz="sm" onClick={()=>window.print()}/>
            <Btn ch="💾 Save Notes" v="primary" sz="sm"/>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Add / Edit form ───────────────────────────────────────────
function PatForm({ initial, docs, onSave, onClose }) {
  const [f, setF] = useState({
    name:"", dob:"", gender:"Female", blood:"A+", phone:"", email:"",
    ward:"", room:"", doctorId:"", diagnosis:"", allergies:"",
    height:"", weight:"", notes:"", status:"Admitted",
    ...initial
  });
  const upd = (k,v) => setF(p=>({...p,[k]:v}));
  const doc = docs.find(d=>d.id===f.doctorId);

  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Personal Information</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Full Name"     value={f.name}     onChange={v=>upd("name",v)}     req/>
        <FIn label="Date of Birth" value={f.dob}      onChange={v=>upd("dob",v)}      type="date"/>
        <FIn label="Gender"        value={f.gender}   onChange={v=>upd("gender",v)}   opts={["Female","Male","Other"]}/>
        <FIn label="Blood Type"    value={f.blood}    onChange={v=>upd("blood",v)}    opts={["A+","A-","B+","B-","AB+","AB-","O+","O-"]}/>
        <FIn label="Phone"         value={f.phone}    onChange={v=>upd("phone",v)}/>
        <FIn label="Email"         value={f.email}    onChange={v=>upd("email",v)}    type="email"/>
      </div>
      <div style={{ height:1, background:C.bo, margin:"4px 0 16px" }}/>
      <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Admission & Clinical</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Ward"    value={f.ward}     onChange={v=>upd("ward",v)}     opts={["","Ward A","Ward B","Ward C","Ward D","ICU","—"]}/>
        <FIn label="Room"    value={f.room}     onChange={v=>upd("room",v)}     placeholder="e.g. B-204"/>
        <FIn label="Doctor"  value={f.doctorId} onChange={v=>upd("doctorId",v)} opts={[{v:"",l:"Select doctor…"},...docs.map(d=>({v:d.id,l:d.name}))]}/>
        <FIn label="Status"  value={f.status}   onChange={v=>upd("status",v)}   opts={["Admitted","Recovering","Critical","Outpatient","Surgery","Discharged"]}/>
        <FIn label="Height"  value={f.height}   onChange={v=>upd("height",v)}   placeholder="e.g. 165cm"/>
        <FIn label="Weight"  value={f.weight}   onChange={v=>upd("weight",v)}   placeholder="e.g. 68kg"/>
      </div>
      <FIn label="Diagnosis" value={f.diagnosis} onChange={v=>upd("diagnosis",v)} req/>
      <FIn label="Allergies" value={f.allergies} onChange={v=>upd("allergies",v)} placeholder="e.g. Penicillin, Aspirin or None"/>
      <FIn label="Clinical Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Relevant clinical observations…"/>
      {doc && (
        <div style={{ display:"flex", gap:12, alignItems:"center", padding:"11px 14px",
          background:C.tf, borderRadius:12, marginBottom:16, border:`1px solid ${C.bo}` }}>
          <Av src={doc.img} name={doc.name} size={38}/>
          <div>
            <div style={{ fontWeight:700, fontSize:13, color:C.navy }}>{doc.name}</div>
            <div style={{ fontSize:11, color:C.mu }}>{doc.spec} · {doc.shift}</div>
          </div>
          <Badge s={doc.status}/>
        </div>
      )}
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose}/>
        <Btn ch={initial?.id?"💾 Save Changes":"➕ Add Patient"} v="primary" onClick={()=>onSave({...f,doctor:doc?.name||""})}/>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function Patients() {
  const { pats, setPats, docs, toast } = useC();
  const navigate = useNavigate();

  const [search, setSrch]       = useState("");
  const [filter, setFilter]     = useState("All");
  const [viewMode, setViewMode] = useState("table");
  const [sel, setSel]           = useState(null);
  const [showAdd, setShowAdd]   = useState(false);
  const [confirm, setConfirm]   = useState(null);
  const [tab, setTab]           = useState("overview");
  const [page, setPg]           = useState(1);
  const [sortBy, setSortBy]     = useState("name");
  const [sortDir, setSortDir]   = useState("asc");
  const PER = 8;

  const statuses = ["All","Admitted","Recovering","Critical","Outpatient","Surgery","Discharged"];

  const filtered = useMemo(()=>{
    let list = pats.filter(p=>
      (filter==="All"||p.status===filter) &&
      [p.name,p.diagnosis,p.doctor,p.ward,p.room,p.blood]
        .join(" ").toLowerCase().includes(search.toLowerCase())
    );
    return [...list].sort((a,b)=>{
      const va = sortBy==="age"?a.age : sortBy==="status"?a.status : a.name;
      const vb = sortBy==="age"?b.age : sortBy==="status"?b.status : b.name;
      return sortDir==="asc"
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  },[pats,filter,search,sortBy,sortDir]);

  const paged = filtered.slice((page-1)*PER, page*PER);

  const save = data => {
    if(data.id){ setPats(p=>p.map(x=>x.id===data.id?data:x)); toast("Patient record updated.","success"); }
    else { setPats(p=>[{...data,id:"p"+Date.now()},...p]); toast("New patient added.","success"); }
    setShowAdd(false); setSel(null);
  };

  const discharge = id => {
    setPats(p=>p.map(x=>x.id===id?{...x,status:"Discharged",ward:"—",room:"—"}:x));
    toast("Patient discharged.","success");
    setConfirm(null); setSel(null);
  };

  const exportCSV = () => {
    const hdr = ["Name","ID","DOB","Age","Gender","Blood","Ward","Room","Doctor","Diagnosis","Status"];
    const rows = pats.map(p=>[p.name,p.id,p.dob,p.age,p.gender,p.blood,p.ward,p.room,p.doctor,p.diagnosis,p.status]);
    const csv = [hdr,...rows].map(r=>r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv);
    a.download = "wellnest-patients.csv"; a.click();
  };

  const STATS = [
    { l:"Total",      v:pats.length,                                                  c:C.navy,  bg:C.tb,   ic:"👥", key:"All"       },
    { l:"Admitted",   v:pats.filter(p=>["Admitted","Surgery","Critical"].includes(p.status)).length, c:C.bl, bg:C.bbg, ic:"🏥", key:"Admitted" },
    { l:"Recovering", v:pats.filter(p=>p.status==="Recovering").length,               c:C.gr,    bg:C.gbg,  ic:"💚", key:"Recovering" },
    { l:"Critical",   v:pats.filter(p=>p.status==="Critical").length,                 c:C.re,    bg:C.rbg,  ic:"🚨", key:"Critical"  },
    { l:"Outpatient", v:pats.filter(p=>p.status==="Outpatient").length,               c:C.teal,  bg:C.tf,   ic:"🏃", key:"Outpatient"},
    { l:"Discharged", v:pats.filter(p=>p.status==="Discharged").length,               c:C.sl,    bg:"#eceff1",ic:"🚪",key:"Discharged"},
  ];

  const criticals = pats.filter(p=>p.status==="Critical");

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Page header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Patients</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {pats.length} total · {pats.filter(p=>p.status==="Critical").length} critical · {pats.filter(p=>["Admitted","Surgery"].includes(p.status)).length} admitted
          </p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn ch="📤 Export CSV" v="outline" onClick={exportCSV}/>
          <Btn ch="➕ Add Patient" v="primary" onClick={()=>{setSel(null);setShowAdd(true);}}/>
        </div>
      </div>

      {/* ── Critical banner ── */}
      {criticals.length>0 && (
        <div style={{ background:C.rbg, border:`1.5px solid #f5b8b8`, borderRadius:14,
          padding:"12px 20px", display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:22 }}>🚨</span>
          <div>
            <div style={{ fontWeight:700, fontSize:13, color:C.re }}>Critical Patients Require Immediate Attention</div>
            <div style={{ fontSize:12, color:C.re, opacity:.8 }}>{criticals.map(p=>p.name).join(" · ")}</div>
          </div>
          <Btn ch="View Critical →" v="danger" sz="sm" style={{ marginLeft:"auto" }} onClick={()=>{setFilter("Critical");setPg(1);}}/>
        </div>
      )}

      {/* ── Stats tiles ── */}
      <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
        {STATS.map(s=>(
          <div key={s.l} onClick={()=>{setFilter(s.key);setPg(1);}}
            style={{ ...card, flex:"1 1 130px", padding:"14px 16px", cursor:"pointer",
              borderTop:`4px solid ${s.c}`, transition:"all .2s",
              outline: filter===s.key?`2px solid ${s.c}`:"none" }}
            onMouseEnter={e=>e.currentTarget.style.boxShadow=C.shm}
            onMouseLeave={e=>e.currentTarget.style.boxShadow=C.sh}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:s.bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{s.ic}</div>
              <div>
                <div style={{ fontWeight:800, fontSize:22, color:s.c, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{s.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main table/cards card ── */}
      <div style={card}>
        {/* Toolbar */}
        <div style={{ display:"flex", gap:12, marginBottom:18, flexWrap:"wrap", alignItems:"center" }}>
          <Srch val={search} set={v=>{setSrch(v);setPg(1);}} ph="Search name, diagnosis, doctor, room…" w={300}/>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {statuses.map(s=>{
              const cnt = s==="All"?pats.length:pats.filter(p=>p.status===s).length;
              return (
                <button key={s} onClick={()=>{setFilter(s);setPg(1);}}
                  style={{ padding:"6px 12px", borderRadius:20,
                    border:`1.5px solid ${filter===s?C.teal:C.bo}`,
                    background:filter===s?C.teal:C.wh,
                    color:filter===s?"#fff":C.sl,
                    fontWeight:600, fontSize:12, cursor:"pointer", fontFamily:"inherit", transition:"all .15s" }}>
                  {s} <span style={{ opacity:.65, fontSize:10 }}>({cnt})</span>
                </button>
              );
            })}
          </div>
          {/* Sort + view controls */}
          <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ fontSize:12, color:C.mu }}>Sort:</span>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
              style={{ fontSize:12, border:`1px solid ${C.bo}`, borderRadius:8,
                padding:"5px 8px", background:C.tf, color:C.navy, outline:"none" }}>
              <option value="name">Name</option>
              <option value="age">Age</option>
              <option value="status">Status</option>
            </select>
            <button onClick={()=>setSortDir(d=>d==="asc"?"desc":"asc")}
              style={{ width:32, height:32, borderRadius:8, border:`1px solid ${C.bo}`,
                background:C.tf, cursor:"pointer", fontSize:14, fontWeight:700 }}>
              {sortDir==="asc"?"↑":"↓"}
            </button>
            {[["table","☰"],["cards","⊞"]].map(([v,ic])=>(
              <button key={v} onClick={()=>setViewMode(v)}
                style={{ width:32, height:32, borderRadius:8,
                  border:`1.5px solid ${viewMode===v?C.teal:C.bo}`,
                  background:viewMode===v?C.teal:C.wh,
                  color:viewMode===v?"#fff":C.sl, cursor:"pointer", fontSize:15 }}>{ic}</button>
            ))}
          </div>
        </div>

        {/* ── TABLE ── */}
        {viewMode==="table" && (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <TH cols={["Patient","ID","Age","Blood","Room · Ward","Doctor","Diagnosis","Status",""]}/>
              <tbody>
                {paged.map(p=>(
                  <tr key={p.id}
                    onClick={()=>{setSel(p);setTab("overview");}}
                    style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer", transition:"background .14s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=C.ow}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        <div style={{ position:"relative" }}>
                          <Av src={p.img} name={p.name} size={38}/>
                          {p.status==="Critical" && (
                            <span style={{ position:"absolute", top:-3, right:-3,
                              width:11, height:11, borderRadius:"50%",
                              background:C.rl, border:"2px solid white" }}/>
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{p.name}</div>
                          <div style={{ fontSize:11, color:C.mu }}>{p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:"12px 14px", color:C.mu, fontWeight:600, fontSize:11 }}>
                      #{p.id.slice(1).padStart(4,"0")}
                    </td>
                    <td style={{ padding:"12px 14px", color:C.sl }}>
                      <div style={{ fontWeight:600 }}>{p.age} yrs</div>
                      <div style={{ fontSize:11, color:C.mu }}>{p.dob}</div>
                    </td>
                    <td style={{ padding:"12px 14px" }}>
                      <span style={{ background:C.tb, color:C.teal, padding:"3px 9px", borderRadius:8, fontWeight:800, fontSize:12 }}>{p.blood}</span>
                    </td>
                    <td style={{ padding:"12px 14px", fontSize:12 }}>
                      <div style={{ fontWeight:600, color:C.navy }}>{p.room}</div>
                      <div style={{ color:C.mu }}>{p.ward}</div>
                    </td>
                    <td style={{ padding:"12px 14px", color:C.teal, fontSize:12, fontWeight:600 }}>{p.doctor}</td>
                    <td style={{ padding:"12px 14px", color:C.sl, fontSize:12,
                      maxWidth:150, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.diagnosis}</td>
                    <td style={{ padding:"12px 14px" }}><Badge s={p.status}/></td>
                    <td style={{ padding:"12px 14px" }} onClick={e=>e.stopPropagation()}>
                      <Btn ch="View" v="ghost" sz="sm" onClick={()=>{setSel(p);setTab("overview");}}/>
                    </td>
                  </tr>
                ))}
                {paged.length===0 && (
                  <tr><td colSpan={9} style={{ textAlign:"center", padding:"40px 20px", color:C.mu }}>
                    <div style={{ fontSize:34, marginBottom:8 }}>🔍</div>
                    <div style={{ fontWeight:700 }}>No patients match your search</div>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── CARDS ── */}
        {viewMode==="cards" && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:14 }}>
            {paged.map(p=>{
              const vit = VITALS[p.id];
              return (
                <div key={p.id}
                  onClick={()=>{setSel(p);setTab("overview");}}
                  style={{ background:p.status==="Critical"?"#fff8f8":C.ow,
                    borderRadius:16, padding:16,
                    border:`1.5px solid ${p.status==="Critical"?"#f5b8b8":C.bo}`,
                    cursor:"pointer", transition:"all .22s" }}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=C.shm;}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="none";}}>
                  <div style={{ display:"flex", gap:12, alignItems:"flex-start", marginBottom:12 }}>
                    <Av src={p.img} name={p.name} size={48}/>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:700, fontSize:14, color:C.navy,
                        overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.name}</div>
                      <div style={{ fontSize:11, color:C.mu }}>
                        {p.gender} · {p.age} yrs · <span style={{ fontWeight:700, color:C.teal }}>{p.blood}</span>
                      </div>
                      <div style={{ marginTop:5 }}><Badge s={p.status}/></div>
                    </div>
                  </div>
                  <div style={{ fontSize:12, color:C.sl, marginBottom:10, lineHeight:1.8 }}>
                    <div>🩺 <span style={{ color:C.teal, fontWeight:600 }}>{p.doctor}</span></div>
                    <div>💊 {p.diagnosis}</div>
                    {p.room!=="—" && <div>🛏️ {p.room} · {p.ward}</div>}
                  </div>
                  {vit && (
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                      {[["❤️",vit.hr+" bpm", vit.hr>100||vit.hr<50],
                        ["🌡️",vit.temp+"°C", vit.temp>37.8],
                        ["🫁",vit.o2+"%",    vit.o2<95]
                      ].map(([ic,v,alert])=>(
                        <span key={ic} style={{ fontSize:11, fontWeight:700, padding:"2px 7px",
                          borderRadius:8, background:alert?C.rbg:C.gbg, color:alert?C.re:C.gr }}>
                          {ic} {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {paged.length===0 && (
              <div style={{ gridColumn:"1/-1", textAlign:"center", padding:40, color:C.mu }}>
                No patients match your filters.
              </div>
            )}
          </div>
        )}

        <Pager page={page} total={filtered.length} per={PER} set={setPg}/>
      </div>

      {/* ── MODALS ── */}
      {sel && (
        <Modal title="Patient Record"
          sub={`ID #${sel.id.slice(1).padStart(4,"0")} · ${sel.diagnosis}`}
          onClose={()=>setSel(null)} width={780}>
          <PatDetail
            pat={sel} tab={tab} setTab={setTab}
            onEdit={()=>setShowAdd(true)}
            onDischarge={()=>setConfirm({type:"discharge",id:sel.id,name:sel.name})}
            onClose={()=>setSel(null)}
            goTo={path=>{setSel(null);navigate(path);}}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal
          title={sel?"Edit Patient":"Add New Patient"}
          sub={sel?`Editing: ${sel.name}`:"Fill in the patient details below"}
          onClose={()=>setShowAdd(false)} width={700}>
          <PatForm initial={sel||{}} docs={docs} onSave={save} onClose={()=>setShowAdd(false)}/>
        </Modal>
      )}
      {confirm?.type==="discharge" && (
        <Confirm
          title="Discharge Patient"
          msg={`Discharge ${confirm.name}? This will clear their ward and room assignment.`}
          onOk={()=>discharge(confirm.id)}
          onCancel={()=>setConfirm(null)}
          v="amber"/>
      )}
    </div>
  );
}
