import { useState, useMemo } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { C, card, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, Av, FIn } from "../components";

const STATUSES = ["All","Paid","Pending","Partial","Overdue","Cancelled"];
const METHODS  = ["Card","Cash","Insurance","Bank Transfer"];
const PER = 8;

const emptyPay = () => ({
  patient:"", patientId:"", date:"2028-07-21", due:"2028-08-21",
  amount:0, paid:0, service:"", status:"Pending",
  method:"Card", insurance:"—", notes:"",
});

const REV_TREND = [
  {d:"Jan",rev:18200,exp:12400},{d:"Feb",rev:21000,exp:14200},{d:"Mar",rev:19500,exp:13100},
  {d:"Apr",rev:23800,exp:15600},{d:"May",rev:26100,exp:16200},{d:"Jun",rev:24400,exp:15900},
  {d:"Jul",rev:28600,exp:17400},
];

export default function Payments() {
  const { pays, setPays, pats, toast } = useC();

  const [q,       setQ]       = useState("");
  const [statusF, setStatusF] = useState("All");
  const [methodF, setMethodF] = useState("All");
  const [page,    setPage]    = useState(1);
  const [sel,     setSel]     = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTgt,  setDelTgt]  = useState(null);
  const [f,       setF]       = useState(emptyPay());

  const upd = (k,v) => setF(p=>({...p,[k]:v}));

  const metrics = useMemo(()=>({
    total:    pays.reduce((s,p)=>s+p.amount,0),
    collected:pays.reduce((s,p)=>s+p.paid,0),
    outstanding:pays.reduce((s,p)=>s+(p.amount-p.paid),0),
    overdue:  pays.filter(p=>p.status==="Overdue").reduce((s,p)=>s+(p.amount-p.paid),0),
  }),[pays]);

  const statusCounts = useMemo(()=>{
    const m={All:pays.length};
    STATUSES.slice(1).forEach(s=>{m[s]=pays.filter(p=>p.status===s).length;});
    return m;
  },[pays]);

  const filtered = useMemo(()=>pays.filter(p=>{
    if(q&&![p.patient,p.id,p.service].some(x=>(x||"").toLowerCase().includes(q.toLowerCase())))return false;
    if(statusF!=="All"&&p.status !==statusF)return false;
    if(methodF!=="All"&&p.method !==methodF)return false;
    return true;
  }).sort((a,b)=>b.date.localeCompare(a.date)),[pays,q,statusF,methodF]);

  const paged = filtered.slice((page-1)*PER,page*PER);

  const byServiceChart = useMemo(()=>{
    const m={};
    pays.forEach(p=>{const s=p.service.split(" ").slice(0,2).join(" ");m[s]=(m[s]||0)+p.amount;});
    return Object.entries(m).map(([svc,total])=>({svc,total})).sort((a,b)=>b.total-a.total).slice(0,6);
  },[pays]);

  const save = ()=>{
    const pay={...f,id:editing?.id||`INV-${String(Date.now()).slice(-4)}`,amount:parseFloat(f.amount)||0,paid:parseFloat(f.paid)||0};
    if(editing){setPays(ps=>ps.map(p=>p.id===editing.id?pay:p));if(sel?.id===editing.id)setSel(pay);toast("Invoice updated");}
    else{setPays(ps=>[...ps,pay]);toast("Invoice created");}
    setShowAdd(false);setEditing(null);setF(emptyPay());
  };

  const openEdit = p=>{setEditing(p);setF({...p});setShowAdd(true);setSel(null);};
  const delPay   = ()=>{setPays(ps=>ps.filter(p=>p.id!==delTgt.id));if(sel?.id===delTgt.id)setSel(null);toast("Invoice removed","warn");setDelTgt(null);};

  const markPaid = id=>{
    setPays(ps=>ps.map(p=>{if(p.id!==id)return p;return{...p,paid:p.amount,status:"Paid"};}));
    if(sel?.id===id)setSel(s=>({...s,paid:s.amount,status:"Paid"}));
    toast("Marked as fully paid");
  };

  const exportCSV = ()=>{
    const hdr=["ID","Patient","Date","Due","Service","Amount","Paid","Status","Method","Insurance"];
    const rows=filtered.map(p=>[p.id,p.patient,p.date,p.due,p.service,p.amount,p.paid,p.status,p.method,p.insurance||"—"]);
    const csv=[hdr,...rows].map(r=>r.map(x=>`"${x||""}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv);a.download="payments.csv";a.click();
    toast("CSV exported");
  };

  const collectionRate = metrics.total>0?Math.round((metrics.collected/metrics.total)*100):0;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Overdue banner */}
      {pays.filter(p=>p.status==="Overdue").length>0&&(
        <div style={{background:C.rbg,border:`1px solid #f5b8b8`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>⚠️</span>
          <span style={{fontSize:13,fontWeight:700,color:C.re}}>
            {pays.filter(p=>p.status==="Overdue").length} overdue invoice{pays.filter(p=>p.status==="Overdue").length>1?"s":""} — total ${metrics.overdue.toLocaleString()} outstanding
          </span>
          <Btn ch="Show Overdue" v="danger" sz="sm" onClick={()=>setStatusF("Overdue")} style={{marginLeft:"auto"}}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Total Billed",    value:`$${metrics.total.toLocaleString()}`,       icon:"🧾",color:C.teal},
          {label:"Collected",       value:`$${metrics.collected.toLocaleString()}`,   icon:"✅",color:C.gr},
          {label:"Outstanding",     value:`$${metrics.outstanding.toLocaleString()}`, icon:"⏳",color:C.am},
          {label:"Collection Rate", value:`${collectionRate}%`,                        icon:"📈",color:C.bl},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-16,right:-16,width:70,height:70,borderRadius:"50%",background:`${s.color}15`}}/>
            <div style={{width:38,height:38,borderRadius:11,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:10}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:24,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11.5,color:C.mu,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Collection rate bar */}
      <div style={card}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy}}>Overall Collection Rate</div>
          <span style={{fontSize:14,fontWeight:800,color:collectionRate>=80?C.gr:collectionRate>=60?C.am:C.re}}>{collectionRate}%</span>
        </div>
        <div style={{height:12,background:C.tb,borderRadius:8,overflow:"hidden"}}>
          <div style={{width:`${collectionRate}%`,height:"100%",background:collectionRate>=80?C.gr:collectionRate>=60?C.am:C.re,borderRadius:8,transition:"width .6s"}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:11,color:C.mu}}>
          <span>$0</span><span>Target: 90%</span><span>${metrics.total.toLocaleString()}</span>
        </div>
      </div>

      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:18}}>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Revenue & Expenses — 2028</div>
          <ResponsiveContainer width="100%" height={175}>
            <AreaChart data={REV_TREND}>
              <defs>
                <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.teal} stopOpacity={.18}/><stop offset="95%" stopColor={C.teal} stopOpacity={0}/></linearGradient>
                <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.navy} stopOpacity={.12}/><stop offset="95%" stopColor={C.navy} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="d" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Area type="monotone" dataKey="rev" stroke={C.teal} fill="url(#gR)" strokeWidth={2.5} name="Revenue"/>
              <Area type="monotone" dataKey="exp" stroke={C.navy} fill="url(#gE)" strokeWidth={2} strokeDasharray="5 4" name="Expenses"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Revenue by Service</div>
          <ResponsiveContainer width="100%" height={175}>
            <BarChart data={byServiceChart} barSize={22} layout="vertical">
              <XAxis type="number" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/>
              <YAxis type="category" dataKey="svc" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} width={80}/>
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="total" fill={C.teal} radius={[0,5,5,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Controls + Table */}
      <div style={card}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:16}}>
          <Srch val={q} set={v=>{setQ(v);setPage(1);}} ph="Search patient, invoice ID, service…" w={270}/>
          <select value={methodF} onChange={e=>{setMethodF(e.target.value);setPage(1);}} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            <option>All</option>
            {METHODS.map(m=><option key={m}>{m}</option>)}
          </select>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <Btn ch="📥 Export CSV" v="outline" sz="sm" onClick={exportCSV}/>
            <Btn ch="+ New Invoice" v="primary" sz="sm" onClick={()=>{setEditing(null);setF(emptyPay());setShowAdd(true);}}/>
          </div>
        </div>

        {/* Status chips */}
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {STATUSES.map(s=>{
            const col=s==="Paid"?C.gr:s==="Overdue"?C.re:s==="Partial"?C.bl:s==="Pending"?C.am:s==="Cancelled"?C.sl:C.teal;
            return(
              <button key={s} onClick={()=>{setStatusF(s);setPage(1);}}
                style={{padding:"6px 16px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:statusF===s?col:C.tf,color:statusF===s?"#fff":C.sl,transition:"all .18s"}}>
                {s} ({statusCounts[s]||filtered.length})
              </button>
            );
          })}
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:920}}>
            <thead><tr style={{background:C.tf}}>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Invoice</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Patient</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Service</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Amount</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Progress</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Due Date</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Status</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Actions</th>
            </tr></thead>
            <tbody>
              {paged.map((p,i)=>{
                const pct=p.amount>0?Math.round((p.paid/p.amount)*100):0;
                const barCol=pct===100?C.gr:p.status==="Overdue"?C.re:C.teal;
                const pat=pats.find(x=>x.id===p.patientId);
                return(
                  <tr key={p.id} style={{borderBottom:`1px solid ${C.tf}`,background:p.status==="Overdue"?`${C.rbg}44`:i%2===0?C.wh:C.ow,transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.tb}
                    onMouseLeave={e=>e.currentTarget.style.background=p.status==="Overdue"?`${C.rbg}44`:i%2===0?C.wh:C.ow}>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.teal}}>{p.id}</div>
                      <div style={{fontSize:11,color:C.mu}}>{p.date}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <Av src={pat?.img} name={p.patient} size={32}/>
                        <span style={{fontWeight:600,fontSize:13,color:C.navy}}>{p.patient}</span>
                      </div>
                    </td>
                    <td style={{padding:"12px 14px",fontSize:13,color:C.sl,maxWidth:160}}>
                      <div style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.service}</div>
                      <div style={{fontSize:11,color:C.mu}}>{p.method}{p.insurance&&p.insurance!=="—"?` · ${p.insurance}`:""}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontWeight:800,fontSize:14,color:C.navy}}>${p.amount.toLocaleString()}</div>
                      <div style={{fontSize:11,color:C.mu}}>Paid: ${p.paid.toLocaleString()}</div>
                    </td>
                    <td style={{padding:"12px 14px",minWidth:120}}>
                      <div style={{height:7,background:C.bo,borderRadius:6,overflow:"hidden",marginBottom:4}}>
                        <div style={{width:`${pct}%`,height:"100%",background:barCol,borderRadius:6,transition:"width .4s"}}/>
                      </div>
                      <span style={{fontSize:11,fontWeight:700,color:barCol}}>{pct}%</span>
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontSize:12.5,color:p.status==="Overdue"?C.re:C.navy,fontWeight:p.status==="Overdue"?700:500}}>{p.due}</div>
                    </td>
                    <td style={{padding:"12px 14px"}}><Badge s={p.status}/></td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",gap:5}}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={()=>setSel(p)}/>
                        {p.status!=="Paid"&&<Btn ch="Pay" v="green" sz="sm" onClick={()=>markPaid(p.id)}/>}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0&&<tr><td colSpan={8} style={{padding:"40px",textAlign:"center",color:C.mu}}>No invoices match filters.</td></tr>}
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
        <Modal title={sel.id} sub={`${sel.patient} · ${sel.service}`} onClose={()=>setSel(null)} width={560}>
          <div style={{background:sel.status==="Overdue"?`linear-gradient(135deg,#7f1d1d,#b91c1c)`:C.gnv,borderRadius:14,padding:"16px 20px",marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontWeight:800,fontSize:22,color:"#fff"}}>${sel.amount.toLocaleString()}</div>
                <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginTop:2}}>{sel.service}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <Badge s={sel.status}/>
                <div style={{fontSize:11,color:"rgba(255,255,255,.6)",marginTop:6}}>Due: {sel.due}</div>
              </div>
            </div>
            <div style={{marginTop:12,height:10,background:"rgba(255,255,255,.2)",borderRadius:6,overflow:"hidden"}}>
              <div style={{width:`${sel.amount>0?Math.round((sel.paid/sel.amount)*100):0}%`,height:"100%",background:sel.status==="Paid"?C.gl:"#fff",borderRadius:6}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:11,color:"rgba(255,255,255,.6)"}}>
              <span>Paid: ${sel.paid.toLocaleString()}</span>
              <span>Outstanding: ${(sel.amount-sel.paid).toLocaleString()}</span>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <IF label="Invoice ID"  value={sel.id}/>
            <IF label="Patient"     value={sel.patient}/>
            <IF label="Issue Date"  value={sel.date}/>
            <IF label="Due Date"    value={sel.due}/>
            <IF label="Method"      value={sel.method}/>
            <IF label="Insurance"   value={sel.insurance||"—"}/>
          </div>
          {sel.notes&&<div style={{background:C.tf,borderRadius:11,padding:"12px 14px",border:`1px solid ${C.bo}`,fontSize:13,color:C.navy,marginBottom:16,lineHeight:1.6}}>{sel.notes}</div>}
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {sel.status!=="Paid"&&<Btn ch="✅ Mark Paid" v="green" onClick={()=>{markPaid(sel.id);setSel(s=>({...s,paid:s.amount,status:"Paid"}));}}/>}
            <Btn ch="✏️ Edit" v="outline" onClick={()=>openEdit(sel)}/>
            <Btn ch="🗑️ Delete" v="danger" onClick={()=>{setSel(null);setDelTgt(sel);}} style={{marginLeft:"auto"}}/>
          </div>
        </Modal>
      )}

      {/* Form */}
      {showAdd&&(
        <Modal title={editing?"Edit Invoice":"New Invoice"} onClose={()=>{setShowAdd(false);setEditing(null);}} width={620}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <FIn label="Patient Name" value={f.patient} onChange={v=>upd("patient",v)} req opts={[""].concat(pats.map(p=>p.name))}/>
            <FIn label="Service" value={f.service} onChange={v=>upd("service",v)} req placeholder="e.g. Cardiology Workup"/>
            <FIn label="Amount ($)" value={f.amount} onChange={v=>upd("amount",v)} type="number"/>
            <FIn label="Paid ($)" value={f.paid} onChange={v=>upd("paid",v)} type="number"/>
            <FIn label="Issue Date" value={f.date} onChange={v=>upd("date",v)} type="date"/>
            <FIn label="Due Date" value={f.due} onChange={v=>upd("due",v)} type="date"/>
            <FIn label="Status" value={f.status} onChange={v=>upd("status",v)} opts={["Paid","Pending","Partial","Overdue","Cancelled"]}/>
            <FIn label="Method" value={f.method} onChange={v=>upd("method",v)} opts={METHODS}/>
            <FIn label="Insurance" value={f.insurance} onChange={v=>upd("insurance",v)} placeholder="e.g. BlueCross or —" col="1 / -1"/>
            <FIn label="Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Billing notes…" col="1 / -1"/>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn ch="Cancel" v="outline" onClick={()=>{setShowAdd(false);setEditing(null);}}/>
            <Btn ch={editing?"Save Changes":"Create Invoice"} v="primary" onClick={save} dis={!f.patient.trim()||!f.service.trim()}/>
          </div>
        </Modal>
      )}
      {delTgt&&<Confirm title="Delete Invoice" msg={`Delete invoice ${delTgt.id} for ${delTgt.patient}? This cannot be undone.`} onOk={delPay} onCancel={()=>setDelTgt(null)}/>}
    </div>
  );
}
