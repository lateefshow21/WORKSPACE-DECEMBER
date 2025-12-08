import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, IF, Pager, TH, FIn } from "../components";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell,
} from "recharts";

const METHODS   = ["Card","Cash","Insurance","Bank Transfer","Cheque"];
const SERVICES  = ["Consultation","Lab Work","Imaging","Surgery","Emergency","Physiotherapy","Medication","ICU","Cardiology Workup","Neurology + Imaging","Other"];
const INSURERS  = ["BlueCross","Aetna","UnitedHealth","Cigna","Humana","Anthem","Medicare","—"];

// ── Revenue over time (mock) ───────────────────────────────────
const REV_DATA = [
  { d:"Jul 10", income:460,  exp:140 }, { d:"Jul 15", income:1200, exp:320 },
  { d:"Jul 17", income:180,  exp:80  }, { d:"Jul 18", income:320,  exp:100 },
  { d:"Jul 19", income:850,  exp:200 }, { d:"Jul 20", income:2630, exp:540 },
  { d:"Jul 21", income:3800, exp:900 },
];

// ── Invoice detail modal ───────────────────────────────────────
function InvDetail({ inv, onClose, onMarkPaid, onRecordPartial, goTo }) {
  const { pats } = useC();
  const [tab, setTab]         = useState("details");
  const [partialAmt, setAmt]  = useState("");
  const pat   = pats.find(p=>p.id===inv.patientId);
  const bal   = inv.amount - inv.paid;
  const pctPd = inv.amount>0 ? Math.round((inv.paid/inv.amount)*100) : 0;

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", gap:16, alignItems:"flex-start",
        paddingBottom:18, borderBottom:`1px solid ${C.bo}`, marginBottom:18 }}>
        <div style={{ width:54, height:54, borderRadius:16,
          background:inv.status==="Paid"?C.gbg:inv.status==="Overdue"?C.rbg:C.abg,
          display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, flexShrink:0 }}>
          💳
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:18, color:C.navy }}>{inv.id}</div>
          <div style={{ fontSize:13, color:C.teal, fontWeight:700, marginTop:2 }}>{inv.service}</div>
          <div style={{ display:"flex", gap:6, marginTop:6 }}>
            <Badge s={inv.status} sz="md"/>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:C.tb, color:C.teal }}>{inv.method}</span>
          </div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontWeight:800, fontSize:24, color:C.navy }}>${inv.amount.toLocaleString()}</div>
          <div style={{ fontSize:12, color:bal>0?C.re:C.gr, fontWeight:700 }}>
            {bal>0?`$${bal.toLocaleString()} due`:"Fully paid"}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.bo}`, marginBottom:20 }}>
        {["details","payment","patient"].map(t=>{
          const labels = { details:"📄 Details", payment:"💰 Payment", patient:"👤 Patient" };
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

      {/* Details */}
      {tab==="details" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px", marginBottom:16 }}>
            <IF label="Patient"        value={<span style={{ color:C.teal, fontWeight:700, cursor:"pointer" }} onClick={()=>goTo("/patients")}>{inv.patient} ↗</span>}/>
            <IF label="Service"        value={inv.service}/>
            <IF label="Invoice Date"   value={inv.date}/>
            <IF label="Due Date"       value={<span style={{ color:inv.status==="Overdue"?C.re:C.sl, fontWeight:inv.status==="Overdue"?700:400 }}>{inv.due}{inv.status==="Overdue"?" ⚠️":""}</span>}/>
            <IF label="Amount"         value={<span style={{ fontWeight:800, color:C.navy }}>${inv.amount.toLocaleString()}</span>}/>
            <IF label="Paid"           value={<span style={{ fontWeight:800, color:C.gr }}>${inv.paid.toLocaleString()}</span>}/>
            <IF label="Balance"        value={<span style={{ fontWeight:800, color:bal>0?C.re:C.gr }}>${bal.toLocaleString()}</span>}/>
            <IF label="Method"         value={inv.method}/>
            <IF label="Insurance"      value={inv.insurance||"—"}/>
            <IF label="Status"         value={<Badge s={inv.status}/>}/>
          </div>
          {/* Progress bar */}
          <div style={{ marginBottom:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between",
              fontSize:11, fontWeight:700, color:C.mu, marginBottom:6 }}>
              <span>Payment Progress</span>
              <span style={{ color:C.teal }}>{pctPd}%</span>
            </div>
            <div style={{ height:10, borderRadius:5, background:C.bo, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${pctPd}%`, borderRadius:5,
                background:pctPd===100?C.gl:`linear-gradient(90deg,${C.teal},${C.td})`,
                transition:"width 1s" }}/>
            </div>
          </div>
          {inv.notes && (
            <div style={{ background:C.abg, borderRadius:12, padding:"12px 16px",
              border:"1px solid #f5d98a", marginBottom:16 }}>
              <div style={{ fontSize:10.5, fontWeight:700, color:C.am,
                textTransform:"uppercase", letterSpacing:.8, marginBottom:5 }}>Notes</div>
              <div style={{ fontSize:13, color:C.navy, lineHeight:1.7 }}>{inv.notes}</div>
            </div>
          )}
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
            paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
            <Btn ch="Close" v="outline" onClick={onClose}/>
            {inv.status!=="Paid" && <Btn ch="✅ Mark as Paid" v="primary" onClick={()=>onMarkPaid(inv.id)}/>}
          </div>
        </div>
      )}

      {/* Payment */}
      {tab==="payment" && (
        <div>
          {/* Summary */}
          <div style={{ display:"flex", gap:10, marginBottom:20 }}>
            {[
              ["Total Billed",`$${inv.amount.toLocaleString()}`,C.navy,C.tb],
              ["Amount Paid", `$${inv.paid.toLocaleString()}`, C.gr, C.gbg],
              ["Balance Due", `$${bal.toLocaleString()}`, bal>0?C.re:C.gr, bal>0?C.rbg:C.gbg],
            ].map(([l,v,c,bg])=>(
              <div key={l} style={{ flex:1, background:bg, borderRadius:12,
                padding:"12px 14px", border:`1px solid ${c}22` }}>
                <div style={{ fontWeight:800, fontSize:18, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:3 }}>{l}</div>
              </div>
            ))}
          </div>
          {inv.status!=="Paid" && bal>0 && (
            <div style={{ background:C.tf, borderRadius:14, padding:"16px 18px",
              border:`1px solid ${C.bo}`, marginBottom:16 }}>
              <div style={{ fontSize:11, fontWeight:700, color:C.mu,
                textTransform:"uppercase", letterSpacing:.8, marginBottom:12 }}>Record Partial Payment</div>
              <div style={{ display:"flex", gap:10, alignItems:"flex-end" }}>
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:11, fontWeight:700, color:C.mu,
                    display:"block", marginBottom:5 }}>Amount ($)</label>
                  <input type="number" value={partialAmt}
                    onChange={e=>setAmt(e.target.value)}
                    placeholder={`Max: $${bal.toLocaleString()}`}
                    style={{ width:"100%", padding:"10px 14px", borderRadius:12,
                      border:`1.5px solid ${C.bo}`, fontSize:13, outline:"none",
                      background:C.wh, color:C.navy, boxSizing:"border-box" }}/>
                </div>
                <Btn ch="Record Payment" v="primary"
                  onClick={()=>{
                    const amt = Math.min(Number(partialAmt)||0, bal);
                    if(amt>0){ onRecordPartial(inv.id,amt); setAmt(""); }
                  }}/>
              </div>
            </div>
          )}
          {inv.status==="Paid" && (
            <div style={{ background:C.gbg, borderRadius:12, padding:"14px 18px",
              border:`1px solid ${C.gl}22`, textAlign:"center" }}>
              <div style={{ fontSize:24, marginBottom:6 }}>✅</div>
              <div style={{ fontWeight:700, color:C.gr }}>Invoice fully paid</div>
              <div style={{ fontSize:12, color:C.mu, marginTop:2 }}>No outstanding balance.</div>
            </div>
          )}
        </div>
      )}

      {/* Patient */}
      {tab==="patient" && (
        <div>
          {pat ? (
            <div>
              <div style={{ display:"flex", gap:14, alignItems:"center",
                padding:"14px 16px", background:C.tf, borderRadius:14,
                border:`1px solid ${C.bo}`, marginBottom:16 }}>
                <img src={pat.img} alt={pat.name}
                  style={{ width:52, height:52, borderRadius:"50%", objectFit:"cover" }}/>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:800, fontSize:15, color:C.navy }}>{pat.name}</div>
                  <div style={{ fontSize:12, color:C.teal, fontWeight:600 }}>{pat.diagnosis}</div>
                  <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>
                    {pat.ward} · {pat.room} · {pat.phone}
                  </div>
                </div>
                <Badge s={pat.status}/>
              </div>
              <div style={{ display:"flex", justifyContent:"flex-end" }}>
                <Btn ch="Full Patient Record →" v="primary" sz="sm" onClick={()=>goTo("/patients")}/>
              </div>
            </div>
          ) : (
            <div style={{ textAlign:"center", padding:30, color:C.mu }}>Patient record not found.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ── New invoice form ───────────────────────────────────────────
function InvForm({ onSave, onClose }) {
  const { pats } = useC();
  const [f, setF] = useState({
    patient:"", patientId:"", date:new Date().toISOString().slice(0,10),
    due:"", amount:"", service:"", method:"Card", insurance:"—", notes:""
  });
  const upd = (k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Patient"      value={f.patientId} onChange={v=>{
          const p=pats.find(x=>x.id===v);
          upd("patientId",v); if(p) upd("patient",p.name);
        }} opts={[{v:"",l:"Select patient…"},...pats.map(p=>({v:p.id,l:p.name}))]} req/>
        <FIn label="Service"      value={f.service}   onChange={v=>upd("service",v)}   opts={["", ...SERVICES]} req/>
        <FIn label="Invoice Date" value={f.date}      onChange={v=>upd("date",v)}      type="date"/>
        <FIn label="Due Date"     value={f.due}       onChange={v=>upd("due",v)}       type="date"/>
        <FIn label="Amount ($)"   value={f.amount}    onChange={v=>upd("amount",v)}    type="number" req/>
        <FIn label="Method"       value={f.method}    onChange={v=>upd("method",v)}    opts={METHODS}/>
        <FIn label="Insurance"    value={f.insurance} onChange={v=>upd("insurance",v)} opts={INSURERS}/>
      </div>
      <FIn label="Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Additional billing notes…"/>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel"          v="outline" onClick={onClose}/>
        <Btn ch="💳 Create Invoice" v="primary" onClick={()=>onSave({ ...f, amount:Number(f.amount) })}/>
      </div>
    </div>
  );
}

// ── Main Payments page ─────────────────────────────────────────
export default function Payments() {
  const { pays, setPays, toast } = useC();
  const navigate = useNavigate();

  const [search, setSrch]   = useState("");
  const [filter, setFilter] = useState("All");
  const [sel, setSel]       = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [page, setPg]       = useState(1);
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const PER = 8;

  const statuses = ["All","Paid","Pending","Partial","Overdue"];

  const filtered = useMemo(()=>{
    let list = pays.filter(p=>
      (filter==="All"||p.status===filter) &&
      [p.patient,p.id,p.service,p.method].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    return [...list].sort((a,b)=>{
      const va = sortBy==="amount"?a.amount : sortBy==="balance"?(a.amount-a.paid) : a.date;
      const vb = sortBy==="amount"?b.amount : sortBy==="balance"?(b.amount-b.paid) : b.date;
      return sortDir==="asc" ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });
  },[pays,filter,search,sortBy,sortDir]);

  const paged = filtered.slice((page-1)*PER, page*PER);

  const totals = useMemo(()=>({
    total:    pays.reduce((s,p)=>s+p.amount,0),
    collected:pays.filter(p=>p.status==="Paid").reduce((s,p)=>s+p.paid,0),
    pending:  pays.filter(p=>["Pending","Partial"].includes(p.status)).reduce((s,p)=>s+(p.amount-p.paid),0),
    overdue:  pays.filter(p=>p.status==="Overdue").reduce((s,p)=>s+p.amount,0),
    partial:  pays.filter(p=>p.status==="Partial").reduce((s,p)=>s+(p.amount-p.paid),0),
  }),[pays]);

  const markPaid = id => {
    setPays(prev=>prev.map(p=>p.id===id?{...p,status:"Paid",paid:p.amount}:p));
    toast("Invoice marked as paid.","success");
    setSel(prev=>prev?{...prev,status:"Paid",paid:prev.amount}:null);
  };

  const recordPartial = (id, amt) => {
    setPays(prev=>prev.map(p=>{
      if(p.id!==id) return p;
      const newPaid = p.paid + amt;
      const status  = newPaid >= p.amount ? "Paid" : "Partial";
      return { ...p, paid:newPaid, status };
    }));
    toast(`$${amt.toLocaleString()} payment recorded.`,"success");
    setSel(prev=>prev?{...prev, paid:prev.paid+amt, status:prev.paid+amt>=prev.amount?"Paid":"Partial"}:null);
  };

  const save = data => {
    setPays(prev=>[{ ...data, id:`INV-${Date.now().toString().slice(-4)}`, paid:0, status:"Pending" },...prev]);
    toast("Invoice created.","success"); setShowAdd(false);
  };

  const exportCSV = () => {
    const hdr = ["Invoice","Patient","Date","Due","Service","Amount","Paid","Balance","Method","Insurance","Status"];
    const rows = pays.map(p=>[p.id,p.patient,p.date,p.due,p.service,p.amount,p.paid,p.amount-p.paid,p.method,p.insurance,p.status]);
    const csv  = [hdr,...rows].map(r=>r.join(",")).join("\n");
    const el = document.createElement("a");
    el.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv);
    el.download = "wellnest-payments.csv"; el.click();
  };

  // Pie breakdown
  const pieData = [
    { name:"Paid",    v:totals.collected, color:C.gr   },
    { name:"Pending", v:totals.pending,   color:C.am   },
    { name:"Overdue", v:totals.overdue,   color:C.re   },
  ].filter(d=>d.v>0);

  const overduePays = pays.filter(p=>p.status==="Overdue");

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Payments & Invoices</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {pays.length} invoices · ${totals.total.toLocaleString()} total billed · ${totals.collected.toLocaleString()} collected
          </p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn ch="📤 Export CSV"  v="outline" onClick={exportCSV}/>
          <Btn ch="💳 New Invoice" v="primary"  onClick={()=>setShowAdd(true)}/>
        </div>
      </div>

      {/* ── Overdue banner ── */}
      {overduePays.length>0 && (
        <div style={{ background:C.rbg, border:`1.5px solid #f5b8b8`,
          borderRadius:14, padding:"12px 20px",
          display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:22 }}>🚨</span>
          <div>
            <div style={{ fontWeight:700, fontSize:13, color:C.re }}>
              {overduePays.length} Overdue Invoice{overduePays.length>1?"s":""} — ${totals.overdue.toLocaleString()} outstanding
            </div>
            <div style={{ fontSize:12, color:C.re, opacity:.8 }}>
              {overduePays.map(p=>`${p.patient} (${p.id})`).join(" · ")}
            </div>
          </div>
          <Btn ch="View Overdue →" v="danger" sz="sm" style={{ marginLeft:"auto" }}
            onClick={()=>{setFilter("Overdue");setPg(1);}}/>
        </div>
      )}

      {/* ── Stats tiles ── */}
      <div style={{ display:"flex", gap:12 }}>
        {[
          ["Total Billed","$"+totals.total.toLocaleString(),     C.navy, "💰", C.tb],
          ["Collected",   "$"+totals.collected.toLocaleString(), C.gr,   "✅", C.gbg],
          ["Pending",     "$"+totals.pending.toLocaleString(),   C.am,   "⏳", C.abg],
          ["Overdue",     "$"+totals.overdue.toLocaleString(),   C.re,   "🚨", C.rbg],
        ].map(([l,v,c,ic,bg])=>(
          <div key={l} style={{ ...card, flex:1, padding:"16px 18px", borderLeft:`4px solid ${c}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{ic}</div>
              <div>
                <div style={{ fontWeight:800, fontSize:20, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:3 }}>{l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:16 }}>
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Revenue vs Expenditure</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={REV_DATA} margin={{ top:5,right:5,bottom:5,left:-10 }}>
              <defs>
                <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.teal}  stopOpacity={0.25}/>
                  <stop offset="95%" stopColor={C.teal}  stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.re} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={C.re} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
              <XAxis dataKey="d" tick={{ fontSize:10, fill:C.mu }}/>
              <YAxis tick={{ fontSize:10, fill:C.mu }}/>
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
              <Area type="monotone" dataKey="income" stroke={C.teal} fill="url(#gInc)" strokeWidth={2} name="Income"/>
              <Area type="monotone" dataKey="exp"    stroke={C.re}   fill="url(#gExp)" strokeWidth={2} name="Expenses"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ ...card, padding:20, display:"flex", flexDirection:"column", justifyContent:"center" }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Revenue Split</div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={pieData} dataKey="v" nameKey="name"
                cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                paddingAngle={4} stroke="none">
                {pieData.map((d,i)=><Cell key={i} fill={d.color}/>)}
              </Pie>
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{ borderRadius:10, fontSize:12 }}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexDirection:"column", gap:4, marginTop:8 }}>
            {pieData.map(d=>(
              <div key={d.name} style={{ display:"flex", alignItems:"center", gap:8, fontSize:11 }}>
                <span style={{ width:10, height:10, borderRadius:"50%", background:d.color, flexShrink:0 }}/>
                <span style={{ color:C.mu }}>{d.name}</span>
                <span style={{ fontWeight:700, color:C.navy, marginLeft:"auto" }}>${d.v.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div style={card}>
        <div style={{ display:"flex", gap:12, marginBottom:18, flexWrap:"wrap", alignItems:"center" }}>
          <Srch val={search} set={v=>{setSrch(v);setPg(1);}} ph="Search patient, invoice, service…" w={280}/>
          <div style={{ display:"flex", gap:4 }}>
            {statuses.map(s=>(
              <button key={s} onClick={()=>{setFilter(s);setPg(1);}}
                style={{ padding:"6px 12px", borderRadius:20,
                  border:`1.5px solid ${filter===s?C.teal:C.bo}`,
                  background:filter===s?C.teal:C.wh,
                  color:filter===s?"#fff":C.sl,
                  fontWeight:600, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>
                {s} <span style={{ fontSize:10, opacity:.65 }}>({s==="All"?pays.length:pays.filter(p=>p.status===s).length})</span>
              </button>
            ))}
          </div>
          <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ fontSize:12, color:C.mu }}>Sort:</span>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
              style={{ fontSize:12, border:`1px solid ${C.bo}`, borderRadius:8,
                padding:"5px 8px", background:C.tf, color:C.navy, outline:"none" }}>
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="balance">Balance</option>
            </select>
            <button onClick={()=>setSortDir(d=>d==="asc"?"desc":"asc")}
              style={{ width:30, height:30, borderRadius:8, border:`1px solid ${C.bo}`,
                background:C.tf, cursor:"pointer", fontSize:13, fontWeight:700 }}>
              {sortDir==="asc"?"↑":"↓"}
            </button>
          </div>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <TH cols={["Invoice","Patient","Date","Due","Service","Amount","Paid","Balance","Status",""]}/>
            <tbody>
              {paged.map(p=>{
                const bal = p.amount - p.paid;
                const pct = p.amount>0?Math.round((p.paid/p.amount)*100):0;
                return (
                  <tr key={p.id} onClick={()=>setSel(p)}
                    style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer", transition:"background .14s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=C.ow}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <td style={{ padding:"12px 12px", fontWeight:700, color:C.teal }}>{p.id}</td>
                    <td style={{ padding:"12px 12px", fontWeight:600, color:C.navy }}>
                      {p.patient}
                    </td>
                    <td style={{ padding:"12px 12px", color:C.sl, fontSize:12 }}>{p.date}</td>
                    <td style={{ padding:"12px 12px", fontSize:12,
                      color:p.status==="Overdue"?C.re:C.sl,
                      fontWeight:p.status==="Overdue"?700:400 }}>
                      {p.due}{p.status==="Overdue"?" ⚠️":""}
                    </td>
                    <td style={{ padding:"12px 12px", color:C.sl, fontSize:12 }}>{p.service}</td>
                    <td style={{ padding:"12px 12px", fontWeight:700, color:C.navy }}>${p.amount.toLocaleString()}</td>
                    <td style={{ padding:"12px 12px", fontWeight:700, color:C.gr }}>${p.paid.toLocaleString()}</td>
                    <td style={{ padding:"12px 12px" }}>
                      <div style={{ fontWeight:700, color:bal>0?C.re:C.gr, fontSize:13 }}>
                        ${bal.toLocaleString()}
                      </div>
                      {p.status==="Partial" && (
                        <div style={{ height:4, borderRadius:2, background:C.bo,
                          overflow:"hidden", marginTop:4, width:60 }}>
                          <div style={{ height:"100%", width:`${pct}%`,
                            background:C.teal, borderRadius:2 }}/>
                        </div>
                      )}
                    </td>
                    <td style={{ padding:"12px 12px" }}><Badge s={p.status}/></td>
                    <td style={{ padding:"12px 12px" }} onClick={e=>e.stopPropagation()}>
                      {p.status!=="Paid" && (
                        <Btn ch="Mark Paid" v="ghost" sz="sm" onClick={()=>markPaid(p.id)}/>
                      )}
                    </td>
                  </tr>
                );
              })}
              {paged.length===0 && (
                <tr><td colSpan={10} style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                  No invoices found.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg}/>
      </div>

      {/* ── Modals ── */}
      {sel && (
        <Modal title={`Invoice ${sel.id}`} sub={`${sel.patient} · ${sel.service}`}
          onClose={()=>setSel(null)} width={620}>
          <InvDetail
            inv={sel}
            onClose={()=>setSel(null)}
            onMarkPaid={markPaid}
            onRecordPartial={recordPartial}
            goTo={path=>{setSel(null);navigate(path);}}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal title="New Invoice" sub="Create a new billing record"
          onClose={()=>setShowAdd(false)} width={580}>
          <InvForm onSave={save} onClose={()=>setShowAdd(false)}/>
        </Modal>
      )}
    </div>
  );
}
