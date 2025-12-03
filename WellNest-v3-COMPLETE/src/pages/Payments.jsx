import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn } from "../components/ui";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";

// ─── AMOUNT BADGE ────────────────────────────────────────────────────────────
const AmountBadge = ({ amount, color }) => (
  <span style={{ fontWeight:900, fontSize:15, color:color || C.navy }}>
    ${amount.toLocaleString()}
  </span>
);

// ─── PROGRESS BAR ────────────────────────────────────────────────────────────
const PayBar = ({ paid, total }) => {
  const pct = total > 0 ? Math.min(100, Math.round((paid/total)*100)) : 0;
  const col = pct === 100 ? C.gr : pct > 50 ? C.teal : pct > 0 ? C.am : C.re;
  return (
    <div style={{ minWidth:80 }}>
      <div style={{ height:6, background:C.bo, borderRadius:6, overflow:"hidden", marginBottom:2 }}>
        <div style={{ width:`${pct}%`, height:"100%", background:col, borderRadius:6, transition:"width .5s" }} />
      </div>
      <div style={{ fontSize:10, fontWeight:700, color:col, textAlign:"right" }}>{pct}%</div>
    </div>
  );
};

// ─── INVOICE DETAIL ──────────────────────────────────────────────────────────
function InvoiceDetail({ inv, onClose, onMarkPaid, onPartial, onDelete }) {
  const { pats } = useC();
  const [partialAmt, setPartialAmt] = useState("");
  const [showPartial, setShowPartial] = useState(false);
  const pat = pats.find(p => p.name === inv.patient);
  const balance = inv.amount - inv.paid;
  const pct = inv.amount > 0 ? Math.round((inv.paid/inv.amount)*100) : 0;
  const isOverdue = inv.status === "Overdue";
  const isPaid = inv.status === "Paid";

  const statusConfig = {
    Paid:    { icon:"✅", bg:C.gbg,    c:C.gr,   label:"Payment Complete" },
    Pending: { icon:"⏳", bg:C.abg,    c:C.am,   label:"Payment Pending" },
    Partial: { icon:"⚡", bg:C.bbg,    c:C.bl,   label:"Partially Paid" },
    Overdue: { icon:"🚨", bg:"#fde8e8",c:C.re,   label:"Payment Overdue" },
  };
  const sc = statusConfig[inv.status] || statusConfig.Pending;

  return (
    <div>
      {/* Status banner */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 16px", borderRadius:14, background:sc.bg, border:`1.5px solid ${sc.c}40`, marginBottom:18 }}>
        <span style={{ fontSize:24 }}>{sc.icon}</span>
        <div>
          <div style={{ fontWeight:800, color:sc.c, fontSize:14 }}>{sc.label}</div>
          <div style={{ fontSize:11, color:sc.c, opacity:.8 }}>{inv.id} · Issued {inv.date} · Due {inv.due}</div>
        </div>
        <div style={{ marginLeft:"auto", textAlign:"right" }}>
          <div style={{ fontWeight:900, fontSize:22, color:sc.c }}>${inv.amount.toLocaleString()}</div>
          {balance > 0 && <div style={{ fontSize:11, color:sc.c }}>Balance: ${balance.toLocaleString()}</div>}
        </div>
      </div>

      {/* Patient */}
      {pat && (
        <div style={{ display:"flex", gap:12, alignItems:"center", padding:"12px 14px", background:C.tf, borderRadius:12, marginBottom:16, border:`1px solid ${C.bo}` }}>
          <Av src={pat.img} name={pat.name} size={40} />
          <div>
            <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{pat.name}</div>
            <div style={{ fontSize:11, color:C.mu }}>{pat.age} yrs · {pat.gender} · 🩸 {pat.blood}</div>
            <div style={{ fontSize:11, color:C.mu }}>{pat.email} · {pat.phone}</div>
          </div>
          <Badge s={pat.status} />
        </div>
      )}

      {/* Invoice details */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px", marginBottom:16 }}>
        <IF label="Service" value={inv.service} />
        <IF label="Department" value={inv.dept || "—"} />
        <IF label="Invoice Date" value={inv.date} />
        <IF label="Due Date" value={<span style={{ color: isOverdue ? C.re : C.navy, fontWeight: isOverdue ? 700 : 400 }}>{inv.due}{isOverdue && " ⚠️ OVERDUE"}</span>} />
        <IF label="Payment Method" value={inv.method} />
        <IF label="Insurance" value={inv.insurance || "—"} />
      </div>

      {/* Payment breakdown */}
      <div style={{ background:C.tf, borderRadius:14, padding:"14px 16px", marginBottom:16, border:`1px solid ${C.bo}` }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.mu, textTransform:"uppercase", letterSpacing:.7, marginBottom:12 }}>Payment Breakdown</div>
        <div style={{ display:"flex", gap:12, marginBottom:12 }}>
          {[
            { label:"Total Billed", value:inv.amount, color:C.navy },
            { label:"Amount Paid", value:inv.paid, color:C.gr },
            { label:"Outstanding", value:balance, color:balance>0?C.re:C.gr },
          ].map(r => (
            <div key={r.label} style={{ flex:1, textAlign:"center", padding:"10px 8px", background:C.wh, borderRadius:10, border:`1px solid ${C.bo}` }}>
              <div style={{ fontWeight:900, fontSize:18, color:r.color }}>${r.value.toLocaleString()}</div>
              <div style={{ fontSize:10, color:C.mu, marginTop:2 }}>{r.label}</div>
            </div>
          ))}
        </div>
        <div style={{ marginBottom:4 }}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:C.mu, marginBottom:4 }}>
            <span>Payment progress</span>
            <span style={{ fontWeight:700, color: pct===100?C.gr:C.am }}>{pct}% collected</span>
          </div>
          <div style={{ height:10, background:C.bo, borderRadius:10, overflow:"hidden" }}>
            <div style={{ width:`${pct}%`, height:"100%", background: pct===100?C.gr:pct>50?C.teal:C.am, borderRadius:10, transition:"width .6s" }} />
          </div>
        </div>
      </div>

      {/* Notes */}
      {inv.notes && (
        <div style={{ background:C.abg, borderRadius:12, padding:"11px 14px", marginBottom:16, border:"1px solid #f5d98a" }}>
          <div style={{ fontSize:10.5, fontWeight:700, color:C.am, textTransform:"uppercase", letterSpacing:.7, marginBottom:4 }}>Notes</div>
          <div style={{ fontSize:13, color:C.navy }}>{inv.notes}</div>
        </div>
      )}

      {/* Partial payment input */}
      {showPartial && !isPaid && (
        <div style={{ background:C.tf, borderRadius:12, padding:"12px 14px", marginBottom:12, border:`1px solid ${C.bo}` }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.mu, marginBottom:8 }}>Record Partial Payment</div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ fontWeight:700, color:C.navy }}>$</span>
            <input
              type="number" value={partialAmt}
              onChange={e => setPartialAmt(e.target.value)}
              placeholder={`Max $${balance.toLocaleString()}`}
              max={balance} min={1}
              style={{ flex:1, padding:"8px 12px", borderRadius:10, border:`1.5px solid ${C.bo}`, fontSize:13, outline:"none", background:C.wh, color:C.navy }}
            />
            <Btn ch="Record" v="primary" sz="sm" onClick={() => {
              const amt = Math.min(Number(partialAmt), balance);
              if (amt > 0) { onPartial(inv.id, amt); setShowPartial(false); setPartialAmt(""); }
            }} />
            <Btn ch="Cancel" v="outline" sz="sm" onClick={() => setShowPartial(false)} />
          </div>
        </div>
      )}

      <div style={{ display:"flex", gap:8, justifyContent:"flex-end", paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Close" v="outline" onClick={onClose} />
        {!isPaid && (
          <>
            <Btn ch="💵 Partial" v="ghost" onClick={() => setShowPartial(v => !v)} />
            <Btn ch="✅ Mark Paid" v="primary" onClick={() => onMarkPaid(inv.id)} />
          </>
        )}
        <Btn ch="🗑 Delete" v="danger" onClick={() => onDelete(inv.id)} />
      </div>
    </div>
  );
}

// ─── INVOICE FORM ─────────────────────────────────────────────────────────────
function InvForm({ onSave, onClose }) {
  const { pats } = useC();
  const [f, setF] = useState({
    patient:"", date:new Date().toISOString().slice(0,10),
    due:"", amount:"", service:"", method:"Card", insurance:"", notes:"", dept:""
  });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const pat = pats.find(p => p.name === f.patient);

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <FIn label="Patient" value={f.patient} onChange={v => { upd("patient", v); const p = pats.find(x=>x.name===v); if(p) upd("insurance", p.insurance?.provider||""); }} req opts={["",...pats.map(p=>p.name)]} />
        <FIn label="Service" value={f.service} onChange={v => upd("service", v)} req opts={["","Consultation","Lab Work","Imaging","Surgery","Emergency","Physiotherapy","Medication","ICU","Post-Op Care","Other"]} />
        <FIn label="Department" value={f.dept} onChange={v => upd("dept", v)} opts={["","General Medicine","Cardiology","Orthopedics","Pediatrics","Dermatology","Neurology","General Surgery","Ophthalmology","Oncology"]} />
        <FIn label="Invoice Date" value={f.date} onChange={v => upd("date", v)} type="date" />
        <FIn label="Due Date" value={f.due} onChange={v => upd("due", v)} type="date" />
        <FIn label="Amount ($)" value={f.amount} onChange={v => upd("amount", v)} type="number" />
        <FIn label="Payment Method" value={f.method} onChange={v => upd("method", v)} opts={["Card","Cash","Insurance","Bank Transfer"]} />
        <FIn label="Insurance Provider" value={f.insurance} onChange={v => upd("insurance", v)} placeholder="Provider name or —" />
      </div>

      {/* Patient insurance preview */}
      {pat?.insurance && pat.insurance.provider !== "Self-Pay" && (
        <div style={{ padding:"10px 14px", background:C.tb, borderRadius:10, marginBottom:12, border:`1px solid ${C.tl}`, fontSize:12 }}>
          <span style={{ fontWeight:700, color:C.teal }}>🛡️ Insurance on file: </span>
          <span style={{ color:C.navy }}>{pat.insurance.provider} · {pat.insurance.coverage} coverage</span>
        </div>
      )}

      <FIn label="Notes" value={f.notes} onChange={v => upd("notes", v)} ta placeholder="Payment notes, insurance details, special circumstances…" />

      <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch="Create Invoice" v="primary" onClick={() => {
          if (!f.patient || !f.service || !f.amount) { alert("Fill required fields."); return; }
          onSave({ ...f, amount:Number(f.amount) });
        }} />
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Payments() {
  const { pays, setPays, pats, toast } = useC();
  const [search, setSrch] = useState("");
  const [filter, setFilter] = useState("All");
  const [methodFilter, setMethod] = useState("All");
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [page, setPg] = useState(1);
  const PER = 8;

  const statuses = ["All","Paid","Pending","Partial","Overdue"];
  const methods  = ["All","Card","Cash","Insurance","Bank Transfer"];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return pays.filter(p => {
      const matchSearch = [p.patient, p.id, p.service, p.dept || ""].join(" ").toLowerCase().includes(q);
      const matchStatus = filter === "All" || p.status === filter;
      const matchMethod = methodFilter === "All" || p.method === methodFilter;
      return matchSearch && matchStatus && matchMethod;
    });
  }, [pays, search, filter, methodFilter]);

  const paged = filtered.slice((page-1)*PER, page*PER);

  // Financial totals
  const totals = useMemo(() => ({
    billed:    pays.reduce((s,p) => s+p.amount, 0),
    collected: pays.filter(p=>p.status==="Paid").reduce((s,p) => s+p.paid, 0),
    pending:   pays.filter(p=>["Pending","Partial"].includes(p.status)).reduce((s,p) => s+(p.amount-p.paid), 0),
    overdue:   pays.filter(p=>p.status==="Overdue").reduce((s,p) => s+p.amount, 0),
    partial:   pays.filter(p=>p.status==="Partial").reduce((s,p) => s+p.paid, 0),
  }), [pays]);

  const collectionRate = totals.billed > 0 ? Math.round((totals.collected/totals.billed)*100) : 0;

  // Method breakdown for pie
  const methodData = useMemo(() => {
    const acc = {};
    pays.forEach(p => { acc[p.method] = (acc[p.method] || 0) + p.amount; });
    return Object.entries(acc).map(([name, value]) => ({ name, value }));
  }, [pays]);
  const PIE_COLORS = [C.teal, C.am, C.bl, C.pu];

  // Revenue area chart (mock trend)
  const revenueData = [
    { d:"Jul 14", collected:1200, billed:1800 },
    { d:"Jul 15", collected:3400, billed:4200 },
    { d:"Jul 16", collected:2100, billed:2800 },
    { d:"Jul 17", collected:4600, billed:5200 },
    { d:"Jul 18", collected:3800, billed:4400 },
    { d:"Jul 19", collected:2900, billed:3300 },
    { d:"Jul 20", collected:5200, billed:6100 },
    { d:"Jul 21", collected:4100, billed:4800 },
  ];

  const markPaid = (id) => {
    setPays(prev => prev.map(p => p.id === id ? { ...p, status:"Paid", paid:p.amount } : p));
    toast("Payment marked as fully paid.", "success");
    setSel(prev => prev?.id === id ? { ...prev, status:"Paid", paid:prev.amount } : prev);
  };

  const recordPartial = (id, amount) => {
    setPays(prev => prev.map(p => {
      if (p.id !== id) return p;
      const newPaid = p.paid + amount;
      return { ...p, paid:newPaid, status: newPaid >= p.amount ? "Paid" : "Partial" };
    }));
    toast(`$${amount.toLocaleString()} recorded.`, "success");
    setSel(prev => {
      if (!prev || prev.id !== id) return prev;
      const newPaid = prev.paid + amount;
      return { ...prev, paid:newPaid, status: newPaid >= prev.amount ? "Paid" : "Partial" };
    });
  };

  const deleteInv = (id) => {
    setPays(p => p.filter(x => x.id !== id));
    toast("Invoice deleted.", "success");
    setConfirm(null); setSel(null);
  };

  const save = (data) => {
    setPays(prev => [{
      ...data,
      id:`INV-${String(Date.now()).slice(-4)}`,
      paid:0, status:"Pending"
    }, ...prev]);
    toast("Invoice created.", "success");
    setShowAdd(false);
  };

  const overdueCount = pays.filter(p => p.status === "Overdue").length;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:900, fontSize:22, color:C.navy, margin:0 }}>Payments & Invoices</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {pays.length} invoices · ${totals.billed.toLocaleString()} total billed · {collectionRate}% collected
            {overdueCount > 0 && <span style={{ color:C.re, fontWeight:800, marginLeft:8 }}>🚨 {overdueCount} overdue</span>}
          </p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn ch="⬇ Export" v="outline" sz="sm" onClick={() => toast("CSV ready.", "success")} />
          <Btn ch="+ New Invoice" v="primary" onClick={() => setShowAdd(true)} />
        </div>
      </div>

      {/* Financial KPI cards */}
      <div style={{ display:"flex", gap:14 }}>
        {[
          { label:"Total Billed",    value:`$${totals.billed.toLocaleString()}`,     color:C.navy, icon:"💰", bg:C.tb },
          { label:"Collected",       value:`$${totals.collected.toLocaleString()}`,   color:C.gr,   icon:"✅", bg:C.gbg },
          { label:"Pending Balance", value:`$${totals.pending.toLocaleString()}`,     color:C.am,   icon:"⏳", bg:C.abg },
          { label:"Overdue",         value:`$${totals.overdue.toLocaleString()}`,     color:C.re,   icon:"🚨", bg:"#fde8e8" },
          { label:"Collection Rate", value:`${collectionRate}%`,                      color:collectionRate>75?C.gr:collectionRate>50?C.am:C.re, icon:"📊", bg:C.ow },
        ].map(s => (
          <div key={s.label} style={{ ...card, flex:1, padding:"14px 16px", borderLeft:`4px solid ${s.color}`, minWidth:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{s.icon}</div>
              <div>
                <div style={{ fontWeight:900, fontSize:19, color:s.color, lineHeight:1 }}>{s.value}</div>
                <div style={{ fontSize:10.5, color:C.mu, fontWeight:600, marginTop:2 }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:14 }}>
        {/* Revenue trend */}
        <div style={card}>
          <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:14 }}>Revenue Trend (This Week)</div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={revenueData} margin={{ top:5, right:0, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.teal} stopOpacity={0.3}/><stop offset="95%" stopColor={C.teal} stopOpacity={0}/></linearGradient>
                <linearGradient id="gb2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.am} stopOpacity={0.2}/><stop offset="95%" stopColor={C.am} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
              <XAxis dataKey="d" tick={{ fontSize:9, fill:C.mu }} />
              <YAxis tick={{ fontSize:9, fill:C.mu }} tickFormatter={v=>`$${(v/1000).toFixed(1)}k`} />
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{ fontSize:11, borderRadius:8, border:`1px solid ${C.bo}` }} />
              <Area type="monotone" dataKey="billed"    stroke={C.am}   fill="url(#gb2)"  strokeWidth={1.5} strokeDasharray="4 2" name="Billed" />
              <Area type="monotone" dataKey="collected" stroke={C.teal} fill="url(#gb)"   strokeWidth={2}   name="Collected" />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:12, marginTop:8, fontSize:11, color:C.mu }}>
            <span><span style={{ display:"inline-block", width:10, height:3, background:C.teal, marginRight:4, borderRadius:2, verticalAlign:"middle" }}/>Collected</span>
            <span><span style={{ display:"inline-block", width:10, height:3, background:C.am, borderStyle:"dashed", marginRight:4, borderRadius:2, verticalAlign:"middle" }}/>Billed</span>
          </div>
        </div>

        {/* Payment method breakdown */}
        <div style={card}>
          <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:12 }}>By Payment Method</div>
          <ResponsiveContainer width="100%" height={110}>
            <PieChart>
              <Pie data={methodData} dataKey="value" cx="50%" cy="50%" innerRadius={28} outerRadius={50} paddingAngle={3}>
                {methodData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % 4]} />)}
              </Pie>
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{ fontSize:11, borderRadius:8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexDirection:"column", gap:5, marginTop:6 }}>
            {methodData.map((d, i) => (
              <div key={d.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:PIE_COLORS[i%4] }} />
                  <span style={{ fontSize:11, color:C.sl }}>{d.name}</span>
                </div>
                <span style={{ fontSize:11, fontWeight:700, color:C.navy }}>${d.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Overdue alert */}
      {overdueCount > 0 && (
        <div style={{ background:"#fff5f5", border:`1.5px solid #fca5a5`, borderRadius:14, padding:"12px 16px", display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:22 }}>🚨</span>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:800, color:C.re, fontSize:13 }}>{overdueCount} Overdue Invoice{overdueCount>1?"s":""}</div>
            <div style={{ fontSize:12, color:C.re, opacity:.8 }}>
              ${totals.overdue.toLocaleString()} outstanding — requires immediate follow-up
            </div>
          </div>
          <Btn ch="View Overdue" v="danger" sz="sm" onClick={() => setFilter("Overdue")} />
        </div>
      )}

      {/* Table */}
      <div style={card}>
        <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search patient, invoice, service…" w={260} />

          {/* Status filters */}
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {statuses.map(s => {
              const cnt = s === "All" ? pays.length : pays.filter(p=>p.status===s).length;
              const sc = { Paid:C.gr, Pending:C.am, Partial:C.bl, Overdue:C.re, All:C.teal }[s];
              return (
                <button key={s} onClick={() => { setFilter(s); setPg(1); }} style={{
                  display:"flex", alignItems:"center", gap:4, padding:"5px 11px", borderRadius:20,
                  border:`1.5px solid ${filter===s?sc:C.bo}`,
                  background: filter===s?sc:C.wh,
                  color: filter===s?"#fff":C.sl,
                  fontWeight:600, fontSize:11.5, cursor:"pointer", fontFamily:"inherit", transition:"all .15s"
                }}>
                  {s}
                  <span style={{ padding:"0 5px", borderRadius:10, background: filter===s?"rgba(255,255,255,.25)":"#f0f4f7", fontSize:10.5, fontWeight:800, color:filter===s?"#fff":C.mu }}>{cnt}</span>
                </button>
              );
            })}
          </div>

          {/* Method filter */}
          <select value={methodFilter} onChange={e => { setMethod(e.target.value); setPg(1); }} style={{ padding:"6px 12px", borderRadius:10, border:`1.5px solid ${C.bo}`, fontSize:12, color:C.navy, background:C.tf, cursor:"pointer", fontFamily:"inherit" }}>
            {methods.map(m => <option key={m}>{m}</option>)}
          </select>

          <Btn ch="⬇ Export" v="outline" sz="sm" style={{ marginLeft:"auto" }} onClick={() => toast("Export ready.", "success")} />
        </div>

        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <TH cols={["Invoice","Patient","Service","Date","Due","Total","Paid","Balance","Method","Status","Actions"]} />
            <tbody>
              {paged.map(p => {
                const pat = pats.find(x => x.name === p.patient);
                const balance = p.amount - p.paid;
                const isOverdue = p.status === "Overdue";
                return (
                  <tr key={p.id}
                    onClick={() => setSel(p)}
                    style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer", transition:"background .14s", background: isOverdue ? "#fff9f9" : "transparent" }}
                    onMouseEnter={e => e.currentTarget.style.background = isOverdue ? "#fde8e8" : C.ow}
                    onMouseLeave={e => e.currentTarget.style.background = isOverdue ? "#fff9f9" : "transparent"}>
                    <td style={{ padding:"11px 12px" }}>
                      <div style={{ fontWeight:800, color:C.teal, fontFamily:"monospace", fontSize:12 }}>{p.id}</div>
                    </td>
                    <td style={{ padding:"11px 12px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        {pat && <Av src={pat.img} name={p.patient} size={28} />}
                        <div style={{ fontWeight:600, color:C.navy, fontSize:12 }}>{p.patient}</div>
                      </div>
                    </td>
                    <td style={{ padding:"11px 12px", color:C.sl, fontSize:12, maxWidth:130, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.service}</td>
                    <td style={{ padding:"11px 12px", color:C.sl, fontSize:12 }}>{p.date}</td>
                    <td style={{ padding:"11px 12px", fontSize:12 }}>
                      <span style={{ color:isOverdue?C.re:C.sl, fontWeight:isOverdue?700:400 }}>
                        {p.due}{isOverdue&&" ⚠️"}
                      </span>
                    </td>
                    <td style={{ padding:"11px 12px" }}><AmountBadge amount={p.amount} /></td>
                    <td style={{ padding:"11px 12px" }}><AmountBadge amount={p.paid} color={C.gr} /></td>
                    <td style={{ padding:"11px 12px" }}>
                      <div>
                        <AmountBadge amount={balance} color={balance>0?C.re:C.gr} />
                        <PayBar paid={p.paid} total={p.amount} />
                      </div>
                    </td>
                    <td style={{ padding:"11px 12px" }}>
                      <span style={{ background:C.tb, color:C.teal, padding:"2px 8px", borderRadius:8, fontSize:11, fontWeight:600 }}>{p.method}</span>
                    </td>
                    <td style={{ padding:"11px 12px" }}><Badge s={p.status} /></td>
                    <td style={{ padding:"11px 12px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display:"flex", gap:5 }}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={() => setSel(p)} />
                        {p.status !== "Paid" && <Btn ch="Paid" v="green" sz="sm" onClick={() => markPaid(p.id)} />}
                        <Btn ch="✕" v="danger" sz="sm" onClick={() => setConfirm({ id:p.id, name:p.patient })} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr><td colSpan={11} style={{ textAlign:"center", padding:48, color:C.mu }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>💳</div>
                  <div style={{ fontWeight:700, color:C.sl }}>No invoices found</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>

      {/* Modals */}
      {sel && !showAdd && (
        <Modal title={`Invoice ${sel.id}`} sub={`${sel.patient} · ${sel.service}`} onClose={() => setSel(null)} width={680}>
          <InvoiceDetail
            inv={sel}
            onClose={() => setSel(null)}
            onMarkPaid={markPaid}
            onPartial={recordPartial}
            onDelete={id => setConfirm({ id, name:sel.patient })}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal title="New Invoice" onClose={() => setShowAdd(false)} width={620}>
          <InvForm onSave={save} onClose={() => setShowAdd(false)} />
        </Modal>
      )}
      {confirm && (
        <Confirm
          title="Delete Invoice"
          msg={`Delete invoice for ${confirm.name}? This cannot be undone.`}
          onOk={() => deleteInv(confirm.id)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
