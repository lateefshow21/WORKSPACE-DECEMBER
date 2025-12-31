import { useState, useMemo } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, IF, Pager, TH, PBar, FIn } from "../components";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell,
} from "recharts";

const CATS = ["All","PPE","Medication","Consumables","Equipment","Diagnostics"];
const UNITS = ["pcs","pairs","tabs","caps","boxes","rolls","units","vials","sachets"];
const CAT_COLORS = {
  PPE:"#00B8A9", Medication:"#1565c0", Consumables:"#c47a0a",
  Equipment:"#5b21b6", Diagnostics:"#1b7a4e",
};

// Per-item usage history (mock)
const ITEM_USAGE = {
  i1:  [{ d:"Jul",  u:220 },{ d:"Jun", u:180 },{ d:"May", u:200 },{ d:"Apr", u:190 }],
  i2:  [{ d:"Jul",  u:80  },{ d:"Jun", u:100 },{ d:"May", u:90  },{ d:"Apr", u:110 }],
  i3:  [{ d:"Jul",  u:65  },{ d:"Jun", u:70  },{ d:"May", u:80  },{ d:"Apr", u:60  }],
  i4:  [{ d:"Jul",  u:500 },{ d:"Jun", u:620 },{ d:"May", u:580 },{ d:"Apr", u:540 }],
  i5:  [{ d:"Jul",  u:80  },{ d:"Jun", u:90  },{ d:"May", u:100 },{ d:"Apr", u:85  }],
  i6:  [{ d:"Jul",  u:40  },{ d:"Jun", u:35  },{ d:"May", u:45  },{ d:"Apr", u:38  }],
  i7:  [{ d:"Jul",  u:2   },{ d:"Jun", u:1   },{ d:"May", u:3   },{ d:"Apr", u:2   }],
  i8:  [{ d:"Jul",  u:1   },{ d:"Jun", u:0   },{ d:"May", u:2   },{ d:"Apr", u:1   }],
  i9:  [{ d:"Jul",  u:15  },{ d:"Jun", u:18  },{ d:"May", u:12  },{ d:"Apr", u:14  }],
  i10: [{ d:"Jul",  u:100 },{ d:"Jun", u:90  },{ d:"May", u:110 },{ d:"Apr", u:95  }],
};

// ── Item detail modal ──────────────────────────────────────────
function ItemDetail({ item, onClose, onEdit, onReorder }) {
  const [tab, setTab] = useState("details");
  const low     = item.stock <= item.reorder;
  const pct     = Math.min(100, Math.round((item.stock / (item.reorder * 3)) * 100));
  const usage   = ITEM_USAGE[item.id] || [];
  const totalVal = (item.stock * item.cost).toFixed(2);
  const daysLeft = usage.length>0 ? Math.round(item.stock / (usage[0].u / 30)) : null;

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", gap:16, alignItems:"flex-start",
        paddingBottom:18, borderBottom:`1px solid ${C.bo}`, marginBottom:18 }}>
        <div style={{ width:54, height:54, borderRadius:16, flexShrink:0,
          background:`${CAT_COLORS[item.cat]||C.teal}18`,
          display:"flex", alignItems:"center", justifyContent:"center", fontSize:26 }}>
          {item.cat==="PPE"?"🧤":item.cat==="Medication"?"💊":item.cat==="Consumables"?"🩹":item.cat==="Equipment"?"🔬":"🧪"}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:18, color:C.navy }}>{item.name}</div>
          <div style={{ display:"flex", gap:6, marginTop:5, flexWrap:"wrap" }}>
            <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
              background:`${CAT_COLORS[item.cat]}18`, color:CAT_COLORS[item.cat]||C.teal }}>
              {item.cat}
            </span>
            <Badge s={low?"Low Stock":"In Stock"} sz="md"/>
            {daysLeft !== null && (
              <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
                background:daysLeft<30?C.rbg:C.gbg, color:daysLeft<30?C.re:C.gr }}>
                ~{daysLeft} days supply
              </span>
            )}
          </div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontWeight:800, fontSize:22, color:low?C.re:C.navy }}>
            {item.stock.toLocaleString()}
          </div>
          <div style={{ fontSize:11, color:C.mu }}>{item.unit} in stock</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.bo}`, marginBottom:20 }}>
        {["details","stock","usage"].map(t=>{
          const labels = { details:"📋 Details", stock:"📦 Stock", usage:"📊 Usage" };
          return (
            <button key={t} onClick={()=>setTab(t)} style={{ padding:"9px 18px", border:"none",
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

      {/* Details tab */}
      {tab==="details" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px", marginBottom:16 }}>
            <IF label="Category"      value={item.cat}/>
            <IF label="Supplier"      value={item.supplier}/>
            <IF label="Unit"          value={item.unit}/>
            <IF label="Unit Cost"     value={`$${item.cost.toFixed(2)}`}/>
            <IF label="Reorder At"    value={`${item.reorder.toLocaleString()} ${item.unit}`}/>
            <IF label="Total Value"   value={<span style={{ fontWeight:800, color:C.navy }}>${totalVal}</span>}/>
            <IF label="Last Ordered"  value={item.ordered}/>
            <IF label="Expiry"        value={<span style={{ color:item.expiry!=="N/A"?C.am:C.sl }}>{item.expiry}</span>}/>
          </div>
          {low && (
            <div style={{ background:C.rbg, borderRadius:12, padding:"12px 16px",
              border:"1px solid #f5b8b8", marginBottom:16,
              display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:20 }}>⚠️</span>
              <div>
                <div style={{ fontWeight:700, fontSize:13, color:C.re }}>Low Stock Alert</div>
                <div style={{ fontSize:12, color:C.re }}>
                  Current {item.stock} {item.unit} is below reorder threshold of {item.reorder} {item.unit}.
                </div>
              </div>
            </div>
          )}
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
            paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
            <Btn ch="Close"         v="outline" onClick={onClose}/>
            <Btn ch="✏️ Edit"        v="ghost"   onClick={onEdit}/>
            {low && <Btn ch="🔄 Reorder Now" v="primary" onClick={()=>onReorder(item.id)}/>}
          </div>
        </div>
      )}

      {/* Stock tab */}
      {tab==="stock" && (
        <div>
          <div style={{ display:"flex", gap:10, marginBottom:18 }}>
            {[
              ["In Stock",     `${item.stock.toLocaleString()} ${item.unit}`, low?C.re:C.gr,   low?C.rbg:C.gbg],
              ["Reorder Level",`${item.reorder.toLocaleString()} ${item.unit}`,C.am,  C.abg],
              ["Total Value",  `$${totalVal}`,                                 C.navy, C.tb],
            ].map(([l,v,c,bg])=>(
              <div key={l} style={{ flex:1, background:bg, borderRadius:12,
                padding:"12px 14px", border:`1px solid ${c}22` }}>
                <div style={{ fontWeight:800, fontSize:15, color:c, lineHeight:1 }}>{v}</div>
                <div style={{ fontSize:11, color:C.mu, marginTop:3 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:11,
              fontWeight:700, color:C.mu, marginBottom:6 }}>
              <span>Stock Level</span>
              <span style={{ color:low?C.re:C.teal }}>{pct}%</span>
            </div>
            <div style={{ height:12, borderRadius:6, background:C.bo, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${pct}%`, borderRadius:6,
                background:low?"#e53935":C.teal, transition:"width 1s" }}/>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:C.mu, marginTop:4 }}>
              <span>0</span>
              <span style={{ color:C.am }}>⚠️ Reorder: {item.reorder}</span>
              <span>Target: {item.reorder*3}</span>
            </div>
          </div>
          {/* Bed map style visual */}
          <div style={{ background:C.tf, borderRadius:14, padding:"14px 16px", border:`1px solid ${C.bo}` }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.mu,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>Stock Visual</div>
            <div style={{ display:"flex", gap:3, flexWrap:"wrap" }}>
              {Array.from({ length:Math.min(item.reorder*3,60) }).map((_,i)=>{
                const hasStock = i < Math.min(item.stock, item.reorder*3);
                const isReorder = i === item.reorder;
                return (
                  <div key={i} style={{ width:18, height:18, borderRadius:4,
                    background:hasStock?(i<item.reorder?C.re:C.teal):"#eceff1",
                    border:isReorder?`2px solid ${C.am}`:`1px solid transparent`,
                    opacity:hasStock?1:0.4, flexShrink:0 }}/>
                );
              })}
            </div>
            <div style={{ display:"flex", gap:14, marginTop:10, fontSize:11, color:C.mu }}>
              <span style={{ display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ width:10, height:10, background:C.teal, borderRadius:2, display:"inline-block" }}/> Above reorder
              </span>
              <span style={{ display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ width:10, height:10, background:C.re, borderRadius:2, display:"inline-block" }}/> Below reorder
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Usage tab */}
      {tab==="usage" && (
        <div>
          {usage.length>0 ? (
            <>
              <div style={{ background:C.tf, borderRadius:14, padding:"14px 16px",
                border:`1px solid ${C.bo}`, marginBottom:14 }}>
                <div style={{ fontSize:11, fontWeight:700, color:C.mu,
                  textTransform:"uppercase", letterSpacing:.8, marginBottom:12 }}>
                  Monthly Usage (last 4 months)
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={[...usage].reverse()} margin={{ top:5,right:5,bottom:5,left:-20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
                    <XAxis dataKey="d" tick={{ fontSize:10, fill:C.mu }}/>
                    <YAxis tick={{ fontSize:10, fill:C.mu }}/>
                    <Tooltip contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
                    <Bar dataKey="u" fill={CAT_COLORS[item.cat]||C.teal} radius={[6,6,0,0]} name="Used"/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                {[
                  ["Jul Usage",   `${usage[0].u} ${item.unit}`,    C.teal, C.tb],
                  ["Avg/Month",   `${Math.round(usage.reduce((s,u)=>s+u.u,0)/usage.length)} ${item.unit}`, C.navy, C.bbg],
                  ["Days Left",   daysLeft?`~${daysLeft} days`:"—", daysLeft&&daysLeft<30?C.re:C.gr, daysLeft&&daysLeft<30?C.rbg:C.gbg],
                ].map(([l,v,c,bg])=>(
                  <div key={l} style={{ flex:1, background:bg, borderRadius:12,
                    padding:"11px 14px", border:`1px solid ${c}22` }}>
                    <div style={{ fontWeight:800, fontSize:15, color:c, lineHeight:1 }}>{v}</div>
                    <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign:"center", padding:30, color:C.mu }}>No usage data available.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Item form ──────────────────────────────────────────────────
function ItemForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({
    name:"", cat:"Medication", stock:0, unit:"pcs", reorder:50,
    cost:0, supplier:"", ordered:new Date().toISOString().slice(0,10), expiry:"N/A",
    ...initial
  });
  const upd = (k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <div style={{ gridColumn:"1/-1" }}>
          <FIn label="Item Name" value={f.name} onChange={v=>upd("name",v)} req/>
        </div>
        <FIn label="Category"     value={f.cat}     onChange={v=>upd("cat",v)}     opts={CATS.filter(c=>c!=="All")}/>
        <FIn label="Supplier"     value={f.supplier} onChange={v=>upd("supplier",v)}/>
        <FIn label="In Stock"     value={String(f.stock)}   onChange={v=>upd("stock",Number(v))}   type="number"/>
        <FIn label="Unit"         value={f.unit}     onChange={v=>upd("unit",v)}     opts={UNITS}/>
        <FIn label="Reorder At"   value={String(f.reorder)} onChange={v=>upd("reorder",Number(v))} type="number"/>
        <FIn label="Unit Cost ($)" value={String(f.cost)}   onChange={v=>upd("cost",Number(v))}    type="number"/>
        <FIn label="Last Ordered" value={f.ordered}  onChange={v=>upd("ordered",v)} type="date"/>
        <FIn label="Expiry Date"  value={f.expiry}   onChange={v=>upd("expiry",v)}  placeholder="e.g. 2030-01-01 or N/A"/>
      </div>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel"                           v="outline" onClick={onClose}/>
        <Btn ch={initial?.id?"💾 Save Changes":"➕ Add Item"} v="primary" onClick={()=>onSave(f)}/>
      </div>
    </div>
  );
}

// ── Main Inventory page ────────────────────────────────────────
export default function Inventory() {
  const { inv, setInv, toast } = useC();

  const [search, setSrch]     = useState("");
  const [filter, setFilter]   = useState("All");
  const [sel, setSel]         = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [page, setPg]         = useState(1);
  const [sortBy, setSortBy]   = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [viewMode, setViewMode] = useState("table");
  const PER = 8;

  const filtered = useMemo(()=>{
    let list = inv.filter(i=>
      (filter==="All"||i.cat===filter) &&
      [i.name, i.cat, i.supplier].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    return [...list].sort((a,b)=>{
      const va = sortBy==="stock"?a.stock : sortBy==="value"?(a.stock*a.cost) : a.name;
      const vb = sortBy==="stock"?b.stock : sortBy==="value"?(b.stock*b.cost) : b.name;
      if(typeof va==="number") return sortDir==="asc"?va-vb:vb-va;
      return sortDir==="asc"?String(va).localeCompare(String(vb)):String(vb).localeCompare(String(va));
    });
  },[inv,filter,search,sortBy,sortDir]);

  const paged = filtered.slice((page-1)*PER, page*PER);
  const lowStock = inv.filter(i=>i.stock<=i.reorder);
  const estValue = inv.reduce((s,i)=>s+(i.stock*i.cost),0);

  const reorder = id => {
    setInv(p=>p.map(i=>i.id===id?{...i,stock:i.stock+i.reorder*3,ordered:new Date().toISOString().slice(0,10)}:i));
    toast("Reorder placed. Stock updated.","success");
    setSel(prev=>prev?{...prev,stock:prev.stock+prev.reorder*3}:null);
  };

  const save = data => {
    if(data.id){ setInv(p=>p.map(i=>i.id===data.id?data:i)); toast("Item updated.","success"); }
    else { setInv(p=>[{...data,id:"i"+Date.now()},...p]); toast("Item added.","success"); }
    setShowAdd(false); setEditItem(null);
  };

  const exportCSV = () => {
    const hdr = ["ID","Name","Category","Stock","Unit","Reorder At","Unit Cost","Total Value","Supplier","Last Ordered","Expiry","Status"];
    const rows = inv.map(i=>[i.id,i.name,i.cat,i.stock,i.unit,i.reorder,i.cost.toFixed(2),(i.stock*i.cost).toFixed(2),i.supplier,i.ordered,i.expiry,i.stock<=i.reorder?"Low Stock":"In Stock"]);
    const csv  = [hdr,...rows].map(r=>r.join(",")).join("\n");
    const el = document.createElement("a");
    el.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv);
    el.download = "wellnest-inventory.csv"; el.click();
  };

  // Chart data
  const catChart = Object.entries(
    inv.reduce((acc,i)=>{ acc[i.cat]=(acc[i.cat]||0)+(i.stock*i.cost); return acc; },{})
  ).map(([name,val])=>({ name, val:Math.round(val), color:CAT_COLORS[name]||C.teal }));

  const stockChart = inv.map(i=>({ name:i.name.slice(0,14), stock:i.stock, reorder:i.reorder }));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Inventory</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {inv.length} items · {lowStock.length} low stock · Est. value ${estValue.toFixed(0)}
          </p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn ch="📤 Export CSV" v="outline" onClick={exportCSV}/>
          <Btn ch="➕ Add Item"   v="primary"  onClick={()=>{setEditItem(null);setShowAdd(true);}}/>
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{ display:"flex", gap:12 }}>
        {[
          { l:"Total Items",   v:inv.length,               c:C.teal, bg:C.tb,  ic:"📦" },
          { l:"Low Stock",     v:lowStock.length,           c:C.re,   bg:C.rbg, ic:"⚠️" },
          { l:"Categories",    v:CATS.length-1,             c:C.navy, bg:C.bbg, ic:"🏷️" },
          { l:"Est. Value",    v:`$${Math.round(estValue).toLocaleString()}`, c:C.gr, bg:C.gbg, ic:"💰" },
        ].map(s=>(
          <div key={s.l} style={{ ...card, flex:1, padding:"14px 16px", borderTop:`4px solid ${s.c}` }}>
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

      {/* ── Charts ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Stock Levels vs Reorder Points</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stockChart} margin={{ top:5,right:5,bottom:30,left:-20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo}/>
              <XAxis dataKey="name" tick={{ fontSize:9, fill:C.mu }} angle={-30} textAnchor="end" interval={0}/>
              <YAxis tick={{ fontSize:10, fill:C.mu }}/>
              <Tooltip contentStyle={{ borderRadius:10, border:`1px solid ${C.bo}`, fontSize:12 }}/>
              <Bar dataKey="stock"   fill={C.teal} radius={[4,4,0,0]} name="In Stock"/>
              <Bar dataKey="reorder" fill={C.re}   radius={[4,4,0,0]} name="Reorder Point" opacity={0.5}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ ...card, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:14 }}>Value by Category</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={catChart} dataKey="val" nameKey="name"
                cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                paddingAngle={3} stroke="none">
                {catChart.map((d,i)=><Cell key={i} fill={d.color}/>)}
              </Pie>
              <Tooltip formatter={v=>`$${v.toLocaleString()}`} contentStyle={{ borderRadius:10, fontSize:12 }}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Low stock alert banner ── */}
      {lowStock.length>0 && (
        <div style={{ background:C.abg, border:"1.5px solid #f5d98a",
          borderRadius:14, padding:"14px 20px" }}>
          <div style={{ fontWeight:800, fontSize:13.5, color:C.am, marginBottom:12 }}>
            ⚠️ Low Stock Alerts — {lowStock.length} item{lowStock.length>1?"s":""} need restocking
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
            {lowStock.map(i=>(
              <div key={i.id} style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:13, color:C.navy, flex:1, fontWeight:600 }}>{i.name}</span>
                <span style={{ fontSize:11, color:C.mu, flexShrink:0 }}>
                  {i.stock}/{i.reorder} {i.unit} ({Math.round((i.stock/i.reorder)*100)}%)
                </span>
                <div style={{ width:80, height:6, background:"#fce8a3", borderRadius:3, flexShrink:0 }}>
                  <div style={{ width:`${Math.min(100,(i.stock/i.reorder)*100)}%`,
                    height:"100%", background:C.am, borderRadius:3 }}/>
                </div>
                <Btn ch="Reorder" v="amber" sz="sm" onClick={()=>reorder(i.id)}/>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Toolbar ── */}
      <div style={card}>
        <div style={{ display:"flex", gap:12, marginBottom:18, flexWrap:"wrap", alignItems:"center" }}>
          <Srch val={search} set={v=>{setSrch(v);setPg(1);}} ph="Search items, supplier…" w={260}/>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {CATS.map(c=>(
              <button key={c} onClick={()=>{setFilter(c);setPg(1);}}
                style={{ padding:"6px 12px", borderRadius:20,
                  border:`1.5px solid ${filter===c?C.teal:C.bo}`,
                  background:filter===c?C.teal:C.wh,
                  color:filter===c?"#fff":C.sl,
                  fontWeight:600, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>
                {c}
              </button>
            ))}
          </div>
          <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ fontSize:12, color:C.mu }}>Sort:</span>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
              style={{ fontSize:12, border:`1px solid ${C.bo}`, borderRadius:8,
                padding:"5px 8px", background:C.tf, color:C.navy, outline:"none" }}>
              <option value="name">Name</option>
              <option value="stock">Stock</option>
              <option value="value">Value</option>
            </select>
            <button onClick={()=>setSortDir(d=>d==="asc"?"desc":"asc")}
              style={{ width:30, height:30, borderRadius:8, border:`1px solid ${C.bo}`,
                background:C.tf, cursor:"pointer", fontSize:13 }}>
              {sortDir==="asc"?"↑":"↓"}
            </button>
          </div>
        </div>

        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <TH cols={["Item","Category","Stock","Unit","Reorder","Unit Cost","Value","Supplier","Expiry","Status",""]}/>
            <tbody>
              {paged.map(item=>{
                const low = item.stock <= item.reorder;
                const pct = Math.min(100,Math.round((item.stock/Math.max(item.reorder*3,1))*100));
                return (
                  <tr key={item.id} onClick={()=>setSel(item)}
                    style={{ borderBottom:`1px solid ${C.tf}`, cursor:"pointer",
                      transition:"background .14s",
                      background:low?"#fffbf0":"transparent" }}
                    onMouseEnter={e=>e.currentTarget.style.background=low?"#fff8e0":C.ow}
                    onMouseLeave={e=>e.currentTarget.style.background=low?"#fffbf0":"transparent"}>
                    <td style={{ padding:"12px 12px" }}>
                      <div style={{ fontWeight:700, color:C.navy }}>{item.name}</div>
                      {low && <div style={{ fontSize:10, color:C.re, fontWeight:700 }}>⚠️ Reorder needed</div>}
                    </td>
                    <td style={{ padding:"12px 12px" }}>
                      <span style={{ background:`${CAT_COLORS[item.cat]||C.teal}18`,
                        color:CAT_COLORS[item.cat]||C.teal,
                        padding:"2px 9px", borderRadius:8, fontSize:11, fontWeight:700 }}>
                        {item.cat}
                      </span>
                    </td>
                    <td style={{ padding:"12px 12px" }}>
                      <div style={{ fontWeight:800, color:low?C.re:C.navy }}>
                        {item.stock.toLocaleString()}
                      </div>
                      <div style={{ height:4, borderRadius:2, background:C.bo,
                        overflow:"hidden", marginTop:4, width:50 }}>
                        <div style={{ height:"100%", width:`${pct}%`,
                          background:low?C.re:C.teal, borderRadius:2 }}/>
                      </div>
                    </td>
                    <td style={{ padding:"12px 12px", color:C.sl }}>{item.unit}</td>
                    <td style={{ padding:"12px 12px", color:C.mu }}>{item.reorder.toLocaleString()}</td>
                    <td style={{ padding:"12px 12px", color:C.sl }}>${item.cost.toFixed(2)}</td>
                    <td style={{ padding:"12px 12px", fontWeight:700, color:C.navy }}>
                      ${(item.stock*item.cost).toFixed(0)}
                    </td>
                    <td style={{ padding:"12px 12px", color:C.sl, fontSize:12 }}>{item.supplier}</td>
                    <td style={{ padding:"12px 12px", color:item.expiry!=="N/A"?C.am:C.mu, fontSize:12 }}>
                      {item.expiry}
                    </td>
                    <td style={{ padding:"12px 12px" }}><Badge s={low?"Low Stock":"In Stock"}/></td>
                    <td style={{ padding:"12px 12px" }} onClick={e=>e.stopPropagation()}>
                      <div style={{ display:"flex", gap:5 }}>
                        <Btn ch="Edit" v="ghost" sz="sm"
                          onClick={()=>{setEditItem(item);setShowAdd(true);}}/>
                        {low && <Btn ch="Reorder" v="amber" sz="sm" onClick={()=>reorder(item.id)}/>}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length===0 && (
                <tr><td colSpan={11} style={{ textAlign:"center", padding:"36px 20px", color:C.mu }}>
                  No items found.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg}/>
      </div>

      {/* ── Modals ── */}
      {sel && (
        <Modal title={sel.name} sub={`${sel.cat} · ${sel.supplier}`}
          onClose={()=>setSel(null)} width={600}>
          <ItemDetail
            item={sel}
            onClose={()=>setSel(null)}
            onEdit={()=>{setEditItem(sel);setShowAdd(true);setSel(null);}}
            onReorder={reorder}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal title={editItem?"Edit Item":"Add New Item"}
          sub={editItem?`Editing: ${editItem.name}`:"Fill in item details"}
          onClose={()=>{setShowAdd(false);setEditItem(null);}} width={580}>
          <ItemForm initial={editItem||{}} onSave={save} onClose={()=>{setShowAdd(false);setEditItem(null);}}/>
        </Modal>
      )}
    </div>
  );
}
