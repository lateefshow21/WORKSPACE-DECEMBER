import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { C, card, SCFG } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, FIn } from "../components";

const CATS    = ["All","Medication","Equipment","Supplies","Consumables","PPE","Diagnostics"];
const STATUSES= ["All","In Stock","Low Stock","Out of Stock","Ordered"];
const UNITS   = ["tablets","capsules","vials","pcs","boxes","rolls","pairs","sets","units","L","ml","kg","g"];
const PER = 8;

const emptyItem = () => ({
  name:"", category:"Supplies", unit:"pcs", stock:0,
  reorder:10, ordered:0, supplier:"", cost:0,
  expiry:"", status:"In Stock", location:"Pharmacy", notes:"",
});

export default function Inventory() {
  const { inv, setInv, toast } = useC();

  const [q,       setQ]       = useState("");
  const [catF,    setCatF]    = useState("All");
  const [statusF, setStatusF] = useState("All");
  const [page,    setPage]    = useState(1);
  const [sel,     setSel]     = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTgt,  setDelTgt]  = useState(null);
  const [f,       setF]       = useState(emptyItem());

  const upd = (k,v) => setF(p=>({...p,[k]:v}));

  const metrics = useMemo(()=>({
    total:   inv.length,
    low:     inv.filter(i=>i.status==="Low Stock").length,
    out:     inv.filter(i=>i.status==="Out of Stock").length,
    ordered: inv.filter(i=>i.status==="Ordered").length,
    totalVal:inv.reduce((s,i)=>s+(i.cost*i.stock),0),
  }),[inv]);

  const filtered = useMemo(()=>inv.filter(i=>{
    if(q&&![i.name,i.category,i.supplier,i.location].some(x=>(x||"").toLowerCase().includes(q.toLowerCase())))return false;
    if(catF   !=="All"&&i.category!==catF)  return false;
    if(statusF!=="All"&&i.status  !==statusF)return false;
    return true;
  }).sort((a,b)=>{
    if(a.status==="Out of Stock"&&b.status!=="Out of Stock")return -1;
    if(a.status==="Low Stock"   &&b.status==="In Stock")    return -1;
    return a.name.localeCompare(b.name);
  }),[inv,q,catF,statusF]);

  const paged = filtered.slice((page-1)*PER,page*PER);

  const catChart = useMemo(()=>{
    const m={};inv.forEach(i=>{m[i.category]=(m[i.category]||0)+1;});
    const cols={Medication:C.teal,Equipment:C.bl,Supplies:C.gr,Consumables:C.am,PPE:C.pu,Diagnostics:C.navy};
    return Object.entries(m).map(([name,v])=>({name,v,color:cols[name]||C.sl}));
  },[inv]);

  const stockChart = useMemo(()=>{
    const m={};inv.forEach(i=>{m[i.status]=(m[i.status]||0)+1;});
    const cols={"In Stock":C.gr,"Low Stock":C.am,"Out of Stock":C.re,Ordered:C.bl};
    return Object.entries(m).map(([name,v])=>({name,v,color:cols[name]||C.sl}));
  },[inv]);

  const save=()=>{
    const item={...f,id:editing?.id||`i${Date.now()}`,stock:parseInt(f.stock)||0,reorder:parseInt(f.reorder)||10,ordered:parseInt(f.ordered)||0,cost:parseFloat(f.cost)||0};
    if(editing){setInv(is=>is.map(i=>i.id===editing.id?item:i));if(sel?.id===editing.id)setSel(item);toast("Item updated");}
    else{setInv(is=>[...is,item]);toast("Item added to inventory");}
    setShowAdd(false);setEditing(null);setF(emptyItem());
  };

  const openEdit=i=>{setEditing(i);setF({...i});setShowAdd(true);setSel(null);};
  const delItem=()=>{setInv(is=>is.filter(i=>i.id!==delTgt.id));if(sel?.id===delTgt.id)setSel(null);toast("Item removed","warn");setDelTgt(null);};

  const reorder=(id)=>{
    setInv(is=>is.map(i=>{if(i.id!==id)return i;return{...i,status:"Ordered",ordered:i.reorder*2};}));
    if(sel?.id===id)setSel(s=>({...s,status:"Ordered",ordered:s.reorder*2}));
    toast("Reorder placed");
  };

  const receive=(id)=>{
    setInv(is=>is.map(i=>{if(i.id!==id)return i;const ns=i.stock+i.ordered;return{...i,stock:ns,ordered:0,status:ns>i.reorder?"In Stock":"Low Stock"};}));
    if(sel?.id===id)setSel(s=>{const ns=s.stock+s.ordered;return{...s,stock:ns,ordered:0,status:ns>s.reorder?"In Stock":"Low Stock"};});
    toast("Stock received");
  };

  const exportCSV=()=>{
    const hdr=["ID","Name","Category","Stock","Unit","Reorder","Status","Supplier","Cost","Location","Expiry"];
    const rows=filtered.map(i=>[i.id,i.name,i.category,i.stock,i.unit,i.reorder,i.status,i.supplier,i.cost,i.location,i.expiry||"—"]);
    const csv=[hdr,...rows].map(r=>r.map(x=>`"${x||""}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv);a.download="inventory.csv";a.click();
    toast("CSV exported");
  };

  const StatusDot=({s})=>{
    const cf=SCFG[s]||{c:C.sl,bg:"#eceff1"};
    return <span style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:cf.bg,color:cf.c,display:"inline-flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}><span style={{width:6,height:6,borderRadius:"50%",background:cf.c}}/>{s}</span>;
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>

      {/* Alerts */}
      {(metrics.out>0||metrics.low>0)&&(
        <div style={{background:C.rbg,border:`1px solid #f5b8b8`,borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:20}}>🚨</span>
          <span style={{fontSize:13,fontWeight:700,color:C.re}}>
            {metrics.out>0?`${metrics.out} item${metrics.out>1?"s":""} out of stock`:""}
            {metrics.out>0&&metrics.low>0?" · ":""}
            {metrics.low>0?`${metrics.low} item${metrics.low>1?"s":""} critically low`:""}
          </span>
          <Btn ch="Show Issues" v="danger" sz="sm" onClick={()=>setStatusF("Out of Stock")} style={{marginLeft:"auto"}}/>
        </div>
      )}

      {/* Stat tiles */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12}}>
        {[
          {label:"Total Items",  value:metrics.total,                    icon:"📦",color:C.teal},
          {label:"In Stock",     value:inv.filter(i=>i.status==="In Stock").length, icon:"✅",color:C.gr},
          {label:"Low Stock",    value:metrics.low,                      icon:"⚠️",color:C.am},
          {label:"Out of Stock", value:metrics.out,                      icon:"❌",color:C.re},
          {label:"Stock Value",  value:`$${Math.round(metrics.totalVal/1000)}k`, icon:"💰",color:C.bl},
        ].map(s=>(
          <div key={s.label} style={{...card,position:"relative",overflow:"hidden",padding:18}}>
            <div style={{position:"absolute",top:-14,right:-14,width:60,height:60,borderRadius:"50%",background:`${s.color}15`}}/>
            <div style={{width:34,height:34,borderRadius:10,background:`${s.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,marginBottom:8}}>{s.icon}</div>
            <div style={{fontWeight:800,fontSize:22,color:C.navy,lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11,color:C.mu,marginTop:3}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:4}}>Items by Category</div>
          <div style={{fontSize:11,color:C.mu,marginBottom:10}}>Distribution across categories</div>
          <div style={{display:"flex",justifyContent:"center"}}>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={catChart} dataKey="v" cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3}>
                  {catChart.map((d,i)=><Cell key={i} fill={d.color}/>)}
                </Pie>
                <Tooltip contentStyle={{borderRadius:10,fontSize:12}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",marginTop:6}}>
            {catChart.map(d=>(
              <div key={d.name} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.sl}}>
                <span style={{width:8,height:8,borderRadius:2,background:d.color}}/>{d.name} <strong style={{color:C.navy}}>({d.v})</strong>
              </div>
            ))}
          </div>
        </div>
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,color:C.navy,marginBottom:14}}>Stock Level Status</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={stockChart} barSize={36}>
              <XAxis dataKey="name" tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.mu}} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.bo}`,fontSize:12}}/>
              <Bar dataKey="v" radius={[6,6,0,0]} fill={C.teal}>
                {stockChart.map((d,i)=>(
                  <Cell key={i} fill={d.color}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Controls + Table */}
      <div style={card}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:16}}>
          <Srch val={q} set={v=>{setQ(v);setPage(1);}} ph="Search item, supplier, location…" w={260}/>
          <select value={catF} onChange={e=>{setCatF(e.target.value);setPage(1);}} style={{padding:"9px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,background:C.tf,color:C.navy,outline:"none"}}>
            {CATS.map(c=><option key={c}>{c}</option>)}
          </select>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <Btn ch="📥 Export CSV" v="outline" sz="sm" onClick={exportCSV}/>
            <Btn ch="+ Add Item" v="primary" sz="sm" onClick={()=>{setEditing(null);setF(emptyItem());setShowAdd(true);}}/>
          </div>
        </div>

        {/* Status chips */}
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {STATUSES.map(s=>{
            const col=s==="In Stock"?C.gr:s==="Low Stock"?C.am:s==="Out of Stock"?C.re:s==="Ordered"?C.bl:C.teal;
            return(
              <button key={s} onClick={()=>{setStatusF(s);setPage(1);}}
                style={{padding:"6px 16px",borderRadius:20,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,fontFamily:"inherit",background:statusF===s?col:C.tf,color:statusF===s?"#fff":C.sl,transition:"all .18s"}}>
                {s} ({s==="All"?inv.length:inv.filter(i=>i.status===s).length})
              </button>
            );
          })}
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
            <thead><tr style={{background:C.tf}}>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Item</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Category</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Stock Level</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Supplier</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Cost</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Location</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Status</th>
              <th style={{textAlign:"left",padding:"11px 14px",color:C.mu,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:.6,borderBottom:`1.5px solid ${C.bo}`}}>Actions</th>
            </tr></thead>
            <tbody>
              {paged.map((item,i)=>{
                const pct=item.reorder>0?Math.min(100,Math.round((item.stock/item.reorder)*100)):100;
                const barCol=item.status==="Out of Stock"?C.re:item.status==="Low Stock"?C.am:C.gr;
                return(
                  <tr key={item.id} style={{borderBottom:`1px solid ${C.tf}`,background:item.status==="Out of Stock"?`${C.rbg}44`:item.status==="Low Stock"?`${C.abg}44`:i%2===0?C.wh:C.ow,transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.tb}
                    onMouseLeave={e=>e.currentTarget.style.background=item.status==="Out of Stock"?`${C.rbg}44`:item.status==="Low Stock"?`${C.abg}44`:i%2===0?C.wh:C.ow}>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy}}>{item.name}</div>
                      {item.expiry&&<div style={{fontSize:11,color:C.mu}}>Exp: {item.expiry}</div>}
                    </td>
                    <td style={{padding:"12px 14px"}}>
                      <span style={{fontSize:12,fontWeight:600,padding:"3px 10px",borderRadius:20,background:C.tb,color:C.td}}>{item.category}</span>
                    </td>
                    <td style={{padding:"12px 14px",minWidth:140}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                        <span style={{fontWeight:800,fontSize:15,color:C.navy}}>{item.stock}</span>
                        <span style={{fontSize:11,color:C.mu}}>{item.unit}</span>
                      </div>
                      <div style={{height:6,background:C.bo,borderRadius:6,overflow:"hidden"}}>
                        <div style={{width:`${pct}%`,height:"100%",background:barCol,borderRadius:6,transition:"width .4s"}}/>
                      </div>
                      <div style={{fontSize:10,color:C.mu,marginTop:2}}>Reorder at: {item.reorder}</div>
                    </td>
                    <td style={{padding:"12px 14px",fontSize:12.5,color:C.sl}}>{item.supplier}</td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{fontWeight:700,fontSize:13,color:C.navy}}>${item.cost}</div>
                      <div style={{fontSize:11,color:C.mu}}>per {item.unit}</div>
                    </td>
                    <td style={{padding:"12px 14px",fontSize:12.5,color:C.sl}}>{item.location}</td>
                    <td style={{padding:"12px 14px"}}><StatusDot s={item.status}/></td>
                    <td style={{padding:"12px 14px"}}>
                      <div style={{display:"flex",gap:5}}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={()=>setSel(item)}/>
                        {(item.status==="Low Stock"||item.status==="Out of Stock")&&
                          <Btn ch="Reorder" v="amber" sz="sm" onClick={()=>reorder(item.id)}/>}
                        {item.status==="Ordered"&&
                          <Btn ch="Receive" v="green" sz="sm" onClick={()=>receive(item.id)}/>}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0&&<tr><td colSpan={8} style={{padding:"40px",textAlign:"center",color:C.mu}}>No items match filters.</td></tr>}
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
        <Modal title={sel.name} sub={`${sel.category} · ${sel.location}`} onClose={()=>setSel(null)} width={540}>
          <div style={{background:sel.status==="Out of Stock"?`linear-gradient(135deg,#7f1d1d,#b91c1c)`:sel.status==="Low Stock"?`linear-gradient(135deg,#78350f,#b45309)`:C.gnv,borderRadius:14,padding:"16px 20px",marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div>
                <div style={{fontWeight:800,fontSize:22,color:"#fff"}}>{sel.stock} <span style={{fontSize:14,fontWeight:400,opacity:.7}}>{sel.unit}</span></div>
                <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginTop:2}}>Current stock level</div>
              </div>
              <StatusDot s={sel.status}/>
            </div>
            {sel.ordered>0&&<div style={{marginTop:8,fontSize:12,color:"rgba(255,255,255,.7)"}}>📦 {sel.ordered} {sel.unit} on order</div>}
            <div style={{marginTop:10,height:8,background:"rgba(255,255,255,.2)",borderRadius:6,overflow:"hidden"}}>
              <div style={{width:`${Math.min(100,sel.reorder>0?Math.round((sel.stock/sel.reorder)*100):100)}%`,height:"100%",background:"rgba(255,255,255,.7)",borderRadius:6}}/>
            </div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.5)",marginTop:4}}>Reorder threshold: {sel.reorder} {sel.unit}</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <IF label="Category"  value={sel.category}/>
            <IF label="Location"  value={sel.location}/>
            <IF label="Supplier"  value={sel.supplier}/>
            <IF label="Unit Cost" value={`$${sel.cost} per ${sel.unit}`}/>
            <IF label="Total Value" value={`$${(sel.cost*sel.stock).toLocaleString()}`}/>
            <IF label="Expiry"    value={sel.expiry||"—"}/>
          </div>
          {sel.notes&&<div style={{background:C.tf,borderRadius:11,padding:"12px 14px",border:`1px solid ${C.bo}`,fontSize:13,color:C.navy,marginBottom:16,lineHeight:1.6}}>{sel.notes}</div>}
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {(sel.status==="Low Stock"||sel.status==="Out of Stock")&&<Btn ch="📦 Place Reorder" v="amber" onClick={()=>reorder(sel.id)}/>}
            {sel.status==="Ordered"&&<Btn ch="✅ Receive Stock" v="green" onClick={()=>receive(sel.id)}/>}
            <Btn ch="✏️ Edit" v="outline" onClick={()=>openEdit(sel)}/>
            <Btn ch="🗑️ Delete" v="danger" onClick={()=>{setSel(null);setDelTgt(sel);}} style={{marginLeft:"auto"}}/>
          </div>
        </Modal>
      )}

      {/* Form */}
      {showAdd&&(
        <Modal title={editing?"Edit Item":"Add Item"} onClose={()=>{setShowAdd(false);setEditing(null);}} width={620}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            <FIn label="Item Name" value={f.name} onChange={v=>upd("name",v)} req placeholder="e.g. Paracetamol 500mg"/>
            <FIn label="Category" value={f.category} onChange={v=>upd("category",v)} opts={CATS.slice(1)}/>
            <FIn label="Stock" value={f.stock} onChange={v=>upd("stock",v)} type="number"/>
            <FIn label="Unit" value={f.unit} onChange={v=>upd("unit",v)} opts={UNITS}/>
            <FIn label="Reorder Level" value={f.reorder} onChange={v=>upd("reorder",v)} type="number"/>
            <FIn label="Unit Cost ($)" value={f.cost} onChange={v=>upd("cost",v)} type="number"/>
            <FIn label="Supplier" value={f.supplier} onChange={v=>upd("supplier",v)} placeholder="Supplier name"/>
            <FIn label="Status" value={f.status} onChange={v=>upd("status",v)} opts={STATUSES.slice(1)}/>
            <FIn label="Location" value={f.location} onChange={v=>upd("location",v)} placeholder="e.g. Pharmacy, ICU"/>
            <FIn label="Expiry Date" value={f.expiry} onChange={v=>upd("expiry",v)} type="date"/>
            <FIn label="Notes" value={f.notes} onChange={v=>upd("notes",v)} ta placeholder="Storage notes…" col="1 / -1"/>
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn ch="Cancel" v="outline" onClick={()=>{setShowAdd(false);setEditing(null);}}/>
            <Btn ch={editing?"Save Changes":"Add Item"} v="primary" onClick={save} dis={!f.name.trim()}/>
          </div>
        </Modal>
      )}
      {delTgt&&<Confirm title="Remove Item" msg={`Remove "${delTgt.name}" from inventory? This cannot be undone.`} onOk={delItem} onCancel={()=>setDelTgt(null)}/>}
    </div>
  );
}
