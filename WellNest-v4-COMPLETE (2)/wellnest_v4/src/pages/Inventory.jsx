import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Srch, Modal, IF, Pager, TH, PBar, FIn, Confirm } from "../components/ui";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";

// ─── CATEGORY CONFIG ─────────────────────────────────────────────────────────
const CAT_CFG = {
  Medication:   { icon:"💊", color:C.bl,   bg:C.bbg },
  PPE:          { icon:"🥼", color:C.teal, bg:C.tb  },
  Consumables:  { icon:"🩹", color:C.gr,   bg:C.gbg },
  Equipment:    { icon:"🔬", color:C.pu,   bg:C.pb  },
  Diagnostics:  { icon:"🧪", color:C.am,   bg:C.abg },
};

// ─── STOCK LEVEL INDICATOR ────────────────────────────────────────────────────
const StockIndicator = ({ stock, reorder, unit }) => {
  const pct = Math.min(100, Math.round((stock / (reorder * 3)) * 100));
  const isLow = stock <= reorder;
  const isCritical = stock <= reorder * 0.5;
  const col = isCritical ? C.re : isLow ? C.am : C.gr;
  const label = isCritical ? "Critical" : isLow ? "Low Stock" : "In Stock";
  return (
    <div style={{ minWidth: 90 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 3 }}>
        <span style={{ fontWeight: 700, color: col }}>{label}</span>
        <span style={{ color: C.mu }}>{stock.toLocaleString()}</span>
      </div>
      <div style={{ height: 5, background: C.bo, borderRadius: 5, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: col, borderRadius: 5, transition: "width .4s" }} />
      </div>
    </div>
  );
};

// ─── CAT PILL ────────────────────────────────────────────────────────────────
const CatPill = ({ cat }) => {
  const cfg = CAT_CFG[cat] || { icon: "📦", color: C.teal, bg: C.tb };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: cfg.bg, color: cfg.color }}>
      {cfg.icon} {cat}
    </span>
  );
};

// ─── ITEM DETAIL MODAL ────────────────────────────────────────────────────────
function ItemDetail({ item, onClose, onEdit, onReorder }) {
  const isLow = item.stock <= item.reorder;
  const isCritical = item.stock <= item.reorder * 0.5;
  const totalValue = item.stock * item.cost;
  const cfg = CAT_CFG[item.cat] || { icon: "📦", color: C.teal, bg: C.tb };
  const stockPct = Math.min(100, Math.round((item.stock / (item.reorder * 3)) * 100));
  const stockCol = isCritical ? C.re : isLow ? C.am : C.gr;

  // Mock usage trend (last 6 months)
  const usageData = item.monthlyUsage || [
    { m: "Feb", used: Math.round(item.reorder * 0.8) },
    { m: "Mar", used: Math.round(item.reorder * 1.1) },
    { m: "Apr", used: Math.round(item.reorder * 0.9) },
    { m: "May", used: Math.round(item.reorder * 1.3) },
    { m: "Jun", used: Math.round(item.reorder * 1.0) },
    { m: "Jul", used: Math.round(item.reorder * 1.2) },
  ];

  const avgMonthly = Math.round(usageData.reduce((s, d) => s + d.used, 0) / usageData.length);
  const weeksRemaining = avgMonthly > 0 ? Math.round((item.stock / avgMonthly) * 4) : "∞";

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", paddingBottom: 16, borderBottom: `1px solid ${C.bo}`, marginBottom: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>
          {cfg.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 18, color: C.navy, marginBottom: 4 }}>{item.name}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <CatPill cat={item.cat} />
            {isCritical && <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#fde8e8", color: C.re }}>🚨 Critical Stock</span>}
            {isLow && !isCritical && <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.abg, color: C.am }}>⚠️ Low Stock</span>}
            {!isLow && <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.gbg, color: C.gr }}>✅ In Stock</span>}
          </div>
        </div>
      </div>

      {/* Stock gauge */}
      <div style={{ background: C.tf, borderRadius: 14, padding: "14px 16px", marginBottom: 16, border: `1px solid ${C.bo}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7 }}>Current Stock Level</div>
          <span style={{ fontWeight: 900, fontSize: 16, color: stockCol }}>{item.stock.toLocaleString()} {item.unit}</span>
        </div>
        <div style={{ height: 10, background: C.bo, borderRadius: 10, overflow: "hidden", marginBottom: 8 }}>
          <div style={{ width: `${stockPct}%`, height: "100%", background: `linear-gradient(90deg, ${stockCol}, ${stockCol}aa)`, borderRadius: 10, transition: "width .6s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.mu }}>
          <span style={{ color: C.re }}>Critical: {Math.round(item.reorder * 0.5).toLocaleString()}</span>
          <span style={{ color: C.am }}>Reorder At: {item.reorder.toLocaleString()}</span>
          <span style={{ color: C.gr }}>Full: {(item.reorder * 3).toLocaleString()}</span>
        </div>
      </div>

      {/* Key metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 16 }}>
        {[
          { label: "Unit Cost", value: `$${item.cost.toFixed(2)}`, color: C.navy },
          { label: "Total Value", value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: C.teal },
          { label: "Avg/Month", value: avgMonthly.toLocaleString(), color: C.bl },
          { label: "Weeks Left", value: weeksRemaining, color: typeof weeksRemaining === "number" && weeksRemaining < 4 ? C.re : C.gr },
        ].map(m => (
          <div key={m.label} style={{ background: C.tf, borderRadius: 12, padding: "11px 10px", border: `1px solid ${C.bo}`, textAlign: "center" }}>
            <div style={{ fontWeight: 900, fontSize: 18, color: m.color, lineHeight: 1 }}>{m.value}</div>
            <div style={{ fontSize: 10.5, color: C.mu, marginTop: 3 }}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* Details grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px", marginBottom: 16 }}>
        <IF label="Supplier" value={item.supplier} />
        <IF label="Category" value={<CatPill cat={item.cat} />} />
        <IF label="Last Ordered" value={item.ordered} />
        <IF label="Expiry Date" value={<span style={{ color: item.expiry === "N/A" ? C.mu : C.navy }}>{item.expiry}</span>} />
        <IF label="Reorder Threshold" value={`${item.reorder.toLocaleString()} ${item.unit}`} />
        <IF label="Location" value={item.location || "General Storage"} />
      </div>

      {/* Usage trend */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Monthly Usage Trend</div>
        <ResponsiveContainer width="100%" height={90}>
          <AreaChart data={usageData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
            <defs>
              <linearGradient id="usageGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={cfg.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={cfg.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
            <XAxis dataKey="m" tick={{ fontSize: 9, fill: C.mu }} />
            <YAxis tick={{ fontSize: 9, fill: C.mu }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: `1px solid ${C.bo}` }} formatter={v => [v, "Used"]} />
            <Area type="monotone" dataKey="used" stroke={cfg.color} fill="url(#usageGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Close" v="outline" onClick={onClose} />
        <Btn ch="✏️ Edit" v="ghost" onClick={onEdit} />
        {isLow && <Btn ch="📦 Place Reorder" v="primary" onClick={() => onReorder(item.id)} />}
      </div>
    </div>
  );
}

// ─── ITEM FORM ────────────────────────────────────────────────────────────────
function InvItemForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({
    name: "", cat: "Medication", stock: 0, unit: "pcs",
    reorder: 50, cost: 0, supplier: "", ordered: new Date().toISOString().slice(0, 10),
    expiry: "N/A", location: "", ...initial
  });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const cfg = CAT_CFG[f.cat] || { icon: "📦", color: C.teal };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <div style={{ gridColumn: "1/-1" }}>
          <FIn label="Item Name" value={f.name} onChange={v => upd("name", v)} req />
        </div>
        <FIn label="Category" value={f.cat} onChange={v => upd("cat", v)} opts={Object.keys(CAT_CFG)} />
        <FIn label="Supplier" value={f.supplier} onChange={v => upd("supplier", v)} />
        <FIn label="In Stock" value={String(f.stock)} onChange={v => upd("stock", Number(v))} type="number" />
        <FIn label="Unit" value={f.unit} onChange={v => upd("unit", v)} opts={["pcs","pairs","tabs","caps","vials","boxes","rolls","units","mL","mg"]} />
        <FIn label="Reorder Threshold" value={String(f.reorder)} onChange={v => upd("reorder", Number(v))} type="number" />
        <FIn label="Unit Cost ($)" value={String(f.cost)} onChange={v => upd("cost", Number(v))} type="number" />
        <FIn label="Last Order Date" value={f.ordered} onChange={v => upd("ordered", v)} type="date" />
        <FIn label="Expiry Date" value={f.expiry} onChange={v => upd("expiry", v)} placeholder="YYYY-MM-DD or N/A" />
      </div>
      <FIn label="Storage Location" value={f.location || ""} onChange={v => upd("location", v)} placeholder="e.g. Pharmacy Cabinet A3, Ward B Storage" />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Add Item"} v="primary" onClick={() => onSave(f)} />
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Inventory() {
  const { inv, setInv, toast } = useC();
  const [search, setSrch] = useState("");
  const [catFilter, setCat] = useState("All");
  const [stockFilter, setStock] = useState("All"); // All | Low | Critical | OK
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [page, setPg] = useState(1);
  const [sortBy, setSort] = useState("name");
  const PER = 8;

  const cats = ["All", ...Object.keys(CAT_CFG)];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let arr = inv.filter(i => {
      const matchSearch = [i.name, i.supplier, i.cat, i.location || ""].join(" ").toLowerCase().includes(q);
      const matchCat = catFilter === "All" || i.cat === catFilter;
      const matchStock = stockFilter === "All"
        || (stockFilter === "Critical" && i.stock <= i.reorder * 0.5)
        || (stockFilter === "Low" && i.stock <= i.reorder && i.stock > i.reorder * 0.5)
        || (stockFilter === "OK" && i.stock > i.reorder);
      return matchSearch && matchCat && matchStock;
    });
    if (sortBy === "name") arr = [...arr].sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "stock_asc") arr = [...arr].sort((a, b) => a.stock - b.stock);
    else if (sortBy === "value") arr = [...arr].sort((a, b) => (b.stock*b.cost) - (a.stock*a.cost));
    else if (sortBy === "cat") arr = [...arr].sort((a, b) => a.cat.localeCompare(b.cat));
    return arr;
  }, [inv, search, catFilter, stockFilter, sortBy]);

  const paged = filtered.slice((page-1)*PER, page*PER);

  const lowStock = inv.filter(i => i.stock <= i.reorder);
  const critical  = inv.filter(i => i.stock <= i.reorder * 0.5);
  const totalValue = inv.reduce((s, i) => s + i.stock * i.cost, 0);

  // Category distribution chart
  const catData = useMemo(() => Object.keys(CAT_CFG).map(cat => ({
    name: cat.slice(0, 4),
    fullName: cat,
    count: inv.filter(i => i.cat === cat).length,
    value: inv.filter(i => i.cat === cat).reduce((s, i) => s + i.stock * i.cost, 0),
    color: CAT_CFG[cat].color,
  })), [inv]);

  const reorder = (id) => {
    setInv(p => p.map(i => i.id === id ? { ...i, stock: i.stock + i.reorder * 3, ordered: new Date().toISOString().slice(0, 10) } : i));
    toast("Reorder placed — stock updated.", "success");
    setSel(null);
  };

  const reorderAll = () => {
    setInv(p => p.map(i => i.stock <= i.reorder ? { ...i, stock: i.stock + i.reorder * 3, ordered: new Date().toISOString().slice(0, 10) } : i));
    toast(`${lowStock.length} items reordered.`, "success");
  };

  const deleteItem = (id) => {
    setInv(p => p.filter(i => i.id !== id));
    toast("Item removed.", "success");
    setConfirm(null); setSel(null);
  };

  const save = (data) => {
    if (data.id) { setInv(p => p.map(i => i.id === data.id ? data : i)); toast("Item updated.", "success"); }
    else { setInv(p => [{ ...data, id: "i" + Date.now() }, ...p]); toast("Item added to inventory.", "success"); }
    setShowAdd(false); setEditItem(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: C.navy, margin: 0 }}>Inventory</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>
            {inv.length} items · ${totalValue.toLocaleString(undefined, {maximumFractionDigits:0})} total value
            {critical.length > 0 && <span style={{ color: C.re, fontWeight: 800, marginLeft: 8 }}>🚨 {critical.length} critical</span>}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {lowStock.length > 0 && <Btn ch={`📦 Reorder All (${lowStock.length})`} v="amber" onClick={reorderAll} />}
          <Btn ch="+ Add Item" v="primary" onClick={() => { setEditItem(null); setShowAdd(true); }} />
        </div>
      </div>

      {/* KPI cards */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "Total Items", value: inv.length, icon: "📦", color: C.navy, sub: `${cats.length - 1} categories` },
          { label: "Low Stock", value: lowStock.length, icon: "⚠️", color: C.am, sub: `${critical.length} critical` },
          { label: "Total Value", value: `$${(totalValue/1000).toFixed(0)}k`, icon: "💰", color: C.gr, sub: "current stock" },
          { label: "Categories", value: cats.length - 1, icon: "🏷️", color: C.bl, sub: "item types" },
        ].map(s => (
          <div key={s.label} style={{ ...card, flex: 1, padding: "16px 18px", borderTop: `4px solid ${s.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 24, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5, marginTop: 2 }}>{s.label}</div>
                <div style={{ fontSize: 10.5, color: C.mu }}>{s.sub}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Low stock panel */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Bar chart by category */}
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.navy, marginBottom: 14 }}>Inventory Value by Category</div>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={catData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: C.mu }} />
              <YAxis tick={{ fontSize: 10, fill: C.mu }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`$${v.toLocaleString()}`, "Value"]} contentStyle={{ fontSize: 11, borderRadius: 8, border: `1px solid ${C.bo}` }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Value">
                {catData.map((d, i) => (
                  <rect key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Low stock urgent panel */}
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>⚠️ Stock Alerts</div>
            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#fde8e8", color: C.re }}>{lowStock.length} items</span>
          </div>
          <div style={{ maxHeight: 170, overflowY: "auto", padding: "10px 14px" }}>
            {lowStock.length === 0 ? (
              <div style={{ textAlign: "center", padding: 20, color: C.mu }}>
                <div style={{ fontSize: 24, marginBottom: 4 }}>✅</div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>All stock levels OK</div>
              </div>
            ) : lowStock.map(i => {
              const isCrit = i.stock <= i.reorder * 0.5;
              return (
                <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, padding: "8px 10px", borderRadius: 10, background: isCrit ? "#fff8f8" : "#fffbf0", border: `1px solid ${isCrit ? "#fca5a5" : "#f5d98a"}` }}>
                  <span style={{ fontSize: 16 }}>{isCrit ? "🚨" : "⚠️"}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.name}</div>
                    <div style={{ fontSize: 10.5, color: C.mu }}>{i.stock}/{i.reorder} {i.unit}</div>
                  </div>
                  <Btn ch="Reorder" v="amber" sz="sm" onClick={() => reorder(i.id)} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table card */}
      <div style={card}>
        <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search items, suppliers…" w={240} />

          {/* Category filters */}
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {cats.map(c => {
              const cfg = CAT_CFG[c];
              return (
                <button key={c} onClick={() => { setCat(c); setPg(1); }} style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  padding: "5px 11px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
                  border: `1.5px solid ${catFilter === c ? (cfg?.color || C.teal) : C.bo}`,
                  background: catFilter === c ? (cfg?.bg || C.tb) : C.wh,
                  color: catFilter === c ? (cfg?.color || C.teal) : C.sl,
                  fontWeight: 600, fontSize: 11.5, transition: "all .15s"
                }}>
                  {cfg?.icon} {c}
                </button>
              );
            })}
          </div>

          {/* Stock level filter */}
          <div style={{ display: "flex", gap: 4 }}>
            {["All","OK","Low","Critical"].map(s => (
              <button key={s} onClick={() => { setStock(s); setPg(1); }} style={{
                padding: "5px 10px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
                border: `1.5px solid ${stockFilter===s?({OK:C.gr,Low:C.am,Critical:C.re,All:C.teal}[s]):C.bo}`,
                background: stockFilter===s?({OK:C.gbg,Low:C.abg,Critical:"#fde8e8",All:C.tb}[s]):C.wh,
                color: stockFilter===s?({OK:C.gr,Low:C.am,Critical:C.re,All:C.teal}[s]):C.sl,
                fontWeight: 600, fontSize: 11, transition: "all .15s"
              }}>{s}</button>
            ))}
          </div>

          {/* Sort */}
          <select value={sortBy} onChange={e => setSort(e.target.value)} style={{ marginLeft: "auto", padding: "6px 12px", borderRadius: 10, border: `1.5px solid ${C.bo}`, fontSize: 12, color: C.navy, background: C.tf, cursor: "pointer", fontFamily: "inherit" }}>
            <option value="name">Sort: Name</option>
            <option value="stock_asc">Sort: Lowest Stock</option>
            <option value="value">Sort: Highest Value</option>
            <option value="cat">Sort: Category</option>
          </select>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <TH cols={["Item","Category","Stock Level","Reorder At","Unit Cost","Total Value","Supplier","Expiry","Actions"]} />
            <tbody>
              {paged.map(item => {
                const isLow = item.stock <= item.reorder;
                const isCrit = item.stock <= item.reorder * 0.5;
                return (
                  <tr key={item.id}
                    onClick={() => setSel(item)}
                    style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .14s", background: isCrit ? "#fff5f5" : isLow ? "#fffbf0" : "transparent" }}
                    onMouseEnter={e => e.currentTarget.style.background = isCrit ? "#fde8e8" : isLow ? "#fff8e0" : C.ow}
                    onMouseLeave={e => e.currentTarget.style.background = isCrit ? "#fff5f5" : isLow ? "#fffbf0" : "transparent"}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 700, color: C.navy }}>{item.name}</div>
                      {item.location && <div style={{ fontSize: 10.5, color: C.mu }}>📍 {item.location}</div>}
                    </td>
                    <td style={{ padding: "12px 14px" }}><CatPill cat={item.cat} /></td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 800, color: isCrit ? C.re : isLow ? C.am : C.gr, fontSize: 14 }}>{item.stock.toLocaleString()}</span>
                        <span style={{ fontSize: 11, color: C.mu }}>{item.unit}</span>
                      </div>
                      <StockIndicator stock={item.stock} reorder={item.reorder} unit={item.unit} />
                    </td>
                    <td style={{ padding: "12px 14px", color: C.mu, fontSize: 12 }}>{item.reorder.toLocaleString()} {item.unit}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: C.navy }}>${item.cost.toFixed(2)}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: C.teal }}>${(item.stock * item.cost).toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                    <td style={{ padding: "12px 14px", color: C.sl, fontSize: 12 }}>{item.supplier}</td>
                    <td style={{ padding: "12px 14px", color: C.mu, fontSize: 12 }}>{item.expiry}</td>
                    <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 5 }}>
                        <Btn ch="View" v="ghost" sz="sm" onClick={() => setSel(item)} />
                        <Btn ch="Edit" v="outline" sz="sm" onClick={() => { setEditItem(item); setShowAdd(true); }} />
                        {isLow && <Btn ch="📦" v="amber" sz="sm" onClick={() => reorder(item.id)} title="Reorder" />}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr><td colSpan={9} style={{ textAlign: "center", padding: 48, color: C.mu }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📦</div>
                  <div style={{ fontWeight: 700 }}>No items found</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>

      {/* Modals */}
      {sel && !showAdd && (
        <Modal title={sel.name} sub={`${sel.cat} · ${sel.supplier}`} onClose={() => setSel(null)} width={680}>
          <ItemDetail
            item={sel}
            onClose={() => setSel(null)}
            onEdit={() => { setEditItem(sel); setShowAdd(true); setSel(null); }}
            onReorder={reorder}
          />
        </Modal>
      )}
      {showAdd && (
        <Modal title={editItem ? "Edit Item" : "Add Inventory Item"} onClose={() => { setShowAdd(false); setEditItem(null); }} width={580}>
          <InvItemForm initial={editItem || {}} onSave={save} onClose={() => { setShowAdd(false); setEditItem(null); }} />
        </Modal>
      )}
      {confirm && (
        <Confirm title="Remove Item" msg={`Remove "${confirm.name}" from inventory?`} onOk={() => deleteItem(confirm.id)} onCancel={() => setConfirm(null)} v="danger" />
      )}
    </div>
  );
}
