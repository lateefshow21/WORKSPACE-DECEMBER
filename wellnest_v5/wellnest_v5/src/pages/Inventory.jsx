import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH, PBar } from "../components/ui";

const CATS = ["All","Medication","PPE","Consumables","Equipment","Diagnostics","Controlled","Surgical"];
const CAT_ICONS = { Medication: "💊", PPE: "🧤", Consumables: "🩹", Equipment: "🔧", Diagnostics: "🧪", Controlled: "🔒", Surgical: "🔪" };
const CAT_COLORS = { Medication: C.teal, PPE: C.gr, Consumables: C.bl, Equipment: C.navy, Diagnostics: C.pu, Controlled: C.re, Surgical: C.or };

function StockStatus({ item }) {
  const pct = Math.min(100, Math.round((item.stock / item.maxStock) * 100));
  const isLow = item.stock <= item.reorder;
  const isCritical = item.stock <= item.minStock;
  const label = isCritical ? "Critical" : isLow ? "Low Stock" : "In Stock";
  const color = isCritical ? C.re : isLow ? C.am : C.gr;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color, display: "flex", alignItems: "center", gap: 4 }}>
          {isCritical ? "🔴" : isLow ? "🟡" : "🟢"} {label}
        </span>
        <span style={{ fontSize: 11, color: C.mu }}>{item.stock}/{item.maxStock} {item.unit}</span>
      </div>
      <div style={{ height: 6, background: C.bo, borderRadius: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 6, transition: "width .5s" }} />
      </div>
    </div>
  );
}

function ItemDetail({ item, onClose, onEdit, onDelete }) {
  const isLow = item.stock <= item.reorder;
  const pct = Math.min(100, Math.round((item.stock / item.maxStock) * 100));
  return (
    <Modal title={item.name} sub={`${item.cat} · SKU: ${item.sku}`} onClose={onClose} width={580}>
      <div style={{ padding: "14px 18px", borderRadius: 14, background: isLow ? C.abg : C.gbg, border: `1px solid ${isLow ? C.al + "50" : C.tl}`, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 28, color: isLow ? C.am : C.gr }}>
            {item.stock} <span style={{ fontSize: 14, fontWeight: 600, color: C.mu }}>{item.unit}</span>
          </div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>Current Stock Level</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <Badge s={item.stock <= item.minStock ? "Critical" : item.stock <= item.reorder ? "Low Stock" : "In Stock"} sz="md" />
          {isLow && <div style={{ fontSize: 11, color: C.am, fontWeight: 700, marginTop: 6 }}>⚠️ Reorder threshold: {item.reorder} {item.unit}</div>}
        </div>
      </div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: C.mu, fontWeight: 600 }}>Stock Level</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{pct}% of max capacity</span>
        </div>
        <div style={{ height: 10, background: C.bo, borderRadius: 8, overflow: "hidden", position: "relative" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: pct < 30 ? C.re : pct < 60 ? C.am : C.gr, borderRadius: 8 }} />
          {/* Reorder marker */}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${Math.min(100, Math.round((item.reorder / item.maxStock) * 100))}%`, width: 2, background: C.am, opacity: .7 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 10, color: C.mu }}>
          <span>Min: {item.minStock}</span>
          <span style={{ color: C.am }}>Reorder: {item.reorder}</span>
          <span>Max: {item.maxStock}</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
        {[
          { l: "Category", v: `${CAT_ICONS[item.cat] || "📦"} ${item.cat}` },
          { l: "Unit Cost", v: `$${item.cost.toFixed(2)}` },
          { l: "Supplier", v: item.supplier },
          { l: "Monthly Usage", v: item.monthlyUsage ? `${item.monthlyUsage} ${item.unit}/mo` : "N/A" },
          { l: "Location", v: item.location },
          { l: "Expiry", v: item.expiry },
          { l: "Last Ordered", v: item.ordered },
          { l: "Last Used", v: item.lastUsed },
        ].map(f => <IF key={f.l} label={f.l} value={f.v} />)}
      </div>
      {item.monthlyUsage && (
        <div style={{ padding: "12px 16px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}`, marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: C.mu, marginBottom: 4 }}>Estimated Days Until Reorder</div>
          <div style={{ fontWeight: 900, fontSize: 22, color: C.navy }}>
            {item.monthlyUsage > 0 ? Math.max(0, Math.round(((item.stock - item.reorder) / item.monthlyUsage) * 30)) : "N/A"}
            <span style={{ fontSize: 13, fontWeight: 600, color: C.mu }}> days</span>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="🗑️ Delete" v="danger" sz="sm" onClick={() => onDelete(item.id)} />
        <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={() => { onClose(); onEdit(item); }} />
        <Btn ch="📦 Reorder" v="primary" sz="sm" onClick={() => { onClose(); }} />
      </div>
    </Modal>
  );
}

function ItemForm({ init, onSave, onClose }) {
  const blank = { name: "", cat: "Medication", stock: 0, unit: "pcs", reorder: 0, minStock: 0, maxStock: 100, cost: 0, supplier: "", location: "", expiry: "", sku: "", monthlyUsage: 0 };
  const [f, setF] = useState(init ? { ...blank, ...init } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <Modal title={init ? "Edit Item" : "Add Inventory Item"} onClose={onClose} width={620}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Item Name" value={f.name} onChange={v => set("name", v)} req col="1 / -1" />
        <FIn label="Category" value={f.cat} onChange={v => set("cat", v)} opts={["Medication","PPE","Consumables","Equipment","Diagnostics","Controlled","Surgical"]} />
        <FIn label="SKU" value={f.sku} onChange={v => set("sku", v)} placeholder="e.g. MED-001" />
        <FIn label="Current Stock" value={String(f.stock)} onChange={v => set("stock", parseInt(v) || 0)} type="number" req />
        <FIn label="Unit" value={f.unit} onChange={v => set("unit", v)} opts={["pcs","tabs","vials","bags","boxes","rolls","pairs","kits","syringes","caps","units"]} />
        <FIn label="Reorder Level" value={String(f.reorder)} onChange={v => set("reorder", parseInt(v) || 0)} type="number" />
        <FIn label="Min Stock" value={String(f.minStock)} onChange={v => set("minStock", parseInt(v) || 0)} type="number" />
        <FIn label="Max Stock" value={String(f.maxStock)} onChange={v => set("maxStock", parseInt(v) || 0)} type="number" />
        <FIn label="Unit Cost ($)" value={String(f.cost)} onChange={v => set("cost", parseFloat(v) || 0)} type="number" />
        <FIn label="Monthly Usage" value={String(f.monthlyUsage)} onChange={v => set("monthlyUsage", parseInt(v) || 0)} type="number" />
        <FIn label="Supplier" value={f.supplier} onChange={v => set("supplier", v)} />
        <FIn label="Location" value={f.location} onChange={v => set("location", v)} placeholder="e.g. Supply Room A" />
        <FIn label="Expiry Date" value={f.expiry} onChange={v => set("expiry", v)} placeholder="N/A if equipment" />
        <FIn label="Last Ordered" value={f.ordered || ""} onChange={v => set("ordered", v)} type="date" />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save" : "Add Item"} v="primary" onClick={() => { if (!f.name) return; onSave({ ...f, id: init?.id || "i" + Date.now(), lastUsed: init?.lastUsed || "2028-07-22" }); }} />
      </div>
    </Modal>
  );
}

export default function Inventory() {
  const { inv, setInv, toast } = useC();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");
  const [view, setView] = useState("grid");
  const [tab, setTab] = useState("stock");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const PER = view === "grid" ? 12 : 10;

  const lowItems = inv.filter(i => i.stock <= i.reorder);
  const critItems = inv.filter(i => i.stock <= i.minStock);
  const controlled = inv.filter(i => i.cat === "Controlled");
  const totalValue = inv.reduce((s, i) => s + i.stock * i.cost, 0);

  const filtered = useMemo(() => {
    let r = inv;
    if (cat !== "All") r = r.filter(i => i.cat === cat);
    if (stockFilter === "low") r = r.filter(i => i.stock <= i.reorder);
    if (stockFilter === "critical") r = r.filter(i => i.stock <= i.minStock);
    if (stockFilter === "ok") r = r.filter(i => i.stock > i.reorder);
    if (search) r = r.filter(i => [i.name, i.cat, i.supplier, i.location, i.sku].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    return [...r].sort((a, b) => {
      const aLow = a.stock <= a.reorder;
      const bLow = b.stock <= b.reorder;
      if (aLow && !bLow) return -1;
      if (!aLow && bLow) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [inv, cat, stockFilter, search]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  const byCat = useMemo(() => {
    const r = {};
    inv.forEach(i => { r[i.cat] = (r[i.cat] || 0) + 1; });
    return Object.entries(r).map(([k, v]) => ({ name: k, v, fill: CAT_COLORS[k] || C.mu }));
  }, [inv]);

  const save = (data) => {
    if (inv.find(i => i.id === data.id)) {
      setInv(i => i.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Item updated", "success");
    } else {
      setInv(i => [data, ...i]);
      toast("Item added", "success");
    }
    setShowForm(false); setEditItem(null);
  };

  const del = (id) => {
    setInv(i => i.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Item removed", "warn");
  };

  const TABS = [
    { id: "stock", label: "Stock", icon: "📦", count: inv.length },
    { id: "alerts", label: "Alerts", icon: "🚨", count: lowItems.length },
    { id: "controlled", label: "Controlled Drugs", icon: "🔒", count: controlled.length },
    { id: "analytics", label: "Analytics", icon: "📊" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Inventory Management</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            {inv.length} items · {lowItems.length} low stock · {critItems.length} critical · Total value: ${totalValue.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn ch={view === "grid" ? "≡ Table" : "⊞ Grid"} v="outline" sz="sm" onClick={() => { setView(v => v === "grid" ? "table" : "grid"); setPage(1); }} />
          <Btn ch="+ Add Item" v="primary" onClick={() => { setEditItem(null); setShowForm(true); }} />
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { l: "Total Items", v: inv.length, c: C.navy },
          { l: "In Stock", v: inv.filter(i => i.stock > i.reorder).length, c: C.gr },
          { l: "Low Stock", v: lowItems.length, c: C.am },
          { l: "Critical", v: critItems.length, c: C.re },
          { l: "Total Value", v: `$${Math.round(totalValue / 1000)}k`, c: C.teal },
        ].map(s => (
          <div key={s.l} onClick={() => { if (s.l === "Low Stock") setStockFilter("low"); else if (s.l === "Critical") setStockFilter("critical"); }} style={{ flex: 1, padding: "12px 16px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}`, cursor: s.l !== "Total Items" && s.l !== "Total Value" ? "pointer" : "default", transition: "all .15s" }}
            onMouseEnter={e => { if (s.l !== "Total Items" && s.l !== "Total Value") e.currentTarget.style.boxShadow = C.shm; }}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Low stock banner */}
      {lowItems.length > 0 && tab === "stock" && (
        <div style={{ padding: "12px 18px", borderRadius: 14, background: C.abg, border: `1px solid ${C.al}50`, display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}>📦</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.am }}>{lowItems.length} items below reorder threshold</div>
            <div style={{ fontSize: 12, color: C.am, opacity: .8 }}>{lowItems.slice(0, 4).map(i => i.name).join(", ")}{lowItems.length > 4 ? "…" : ""}</div>
          </div>
          <Btn ch="View Alerts" v="amber" sz="sm" onClick={() => setTab("alerts")} />
        </div>
      )}

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {/* Stock tab */}
      {tab === "stock" && (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search item, supplier, SKU…" w={260} />
            <select value={cat} onChange={e => { setCat(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={stockFilter} onChange={e => { setStockFilter(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
              <option value="all">All Stock Levels</option>
              <option value="ok">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="critical">Critical Only</option>
            </select>
            {(cat !== "All" || stockFilter !== "all" || search) && <Btn ch="✕ Clear" v="outline" sz="sm" onClick={() => { setCat("All"); setStockFilter("all"); setSearch(""); setPage(1); }} />}
            <span style={{ marginLeft: "auto", fontSize: 12, color: C.mu, fontWeight: 600 }}>{filtered.length} items</span>
          </div>

          {view === "grid" ? (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
                {paginated.map(item => {
                  const isLow = item.stock <= item.reorder;
                  const isCrit = item.stock <= item.minStock;
                  const catColor = CAT_COLORS[item.cat] || C.teal;
                  return (
                    <div key={item.id} onClick={() => setSel(item)} style={{ ...card, padding: "16px 18px", cursor: "pointer", borderTop: `3px solid ${isCrit ? C.re : isLow ? C.am : catColor}`, transition: "all .2s" }}
                      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = C.shm; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 22 }}>{CAT_ICONS[item.cat] || "📦"}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: `${catColor}18`, color: catColor }}>{item.cat}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 4, lineHeight: 1.3 }}>{item.name}</div>
                      <div style={{ fontSize: 10.5, color: C.mu, marginBottom: 10 }}>SKU: {item.sku} · {item.location}</div>
                      <StockStatus item={item} />
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 11, color: C.mu }}>
                        <span>${item.cost.toFixed(2)}/{item.unit}</span>
                        <span style={{ fontWeight: 600 }}>{item.supplier}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={card}><Pager page={page} total={filtered.length} per={PER} set={setPage} /></div>
            </>
          ) : (
            <div style={card}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <TH cols={["Item", "SKU", "Category", "Stock", "Reorder At", "Status", "Cost", "Supplier", "Expiry", ""]} />
                  <tbody>
                    {paginated.map(item => {
                      const isLow = item.stock <= item.reorder;
                      const isCrit = item.stock <= item.minStock;
                      return (
                        <tr key={item.id} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", background: isCrit ? "#fff8f8" : isLow ? "#fffcf5" : "transparent", transition: "background .12s" }}
                          onMouseEnter={e => e.currentTarget.style.background = C.tf}
                          onMouseLeave={e => e.currentTarget.style.background = isCrit ? "#fff8f8" : isLow ? "#fffcf5" : ""}
                          onClick={() => setSel(item)}>
                          <td style={{ padding: "11px 14px" }}>
                            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                              <span style={{ fontSize: 18 }}>{CAT_ICONS[item.cat] || "📦"}</span>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{item.name}</div>
                                <div style={{ fontSize: 11, color: C.mu }}>{item.location}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "11px 14px", fontSize: 11, color: C.mu, fontWeight: 600 }}>{item.sku}</td>
                          <td style={{ padding: "11px 14px" }}><span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: `${CAT_COLORS[item.cat] || C.teal}18`, color: CAT_COLORS[item.cat] || C.teal }}>{item.cat}</span></td>
                          <td style={{ padding: "11px 14px", fontWeight: 800, fontSize: 13, color: isCrit ? C.re : isLow ? C.am : C.gr }}>{item.stock} {item.unit}</td>
                          <td style={{ padding: "11px 14px", fontSize: 12, color: C.sl }}>{item.reorder} {item.unit}</td>
                          <td style={{ padding: "11px 14px" }}><Badge s={isCrit ? "Critical" : isLow ? "Low Stock" : "In Stock"} /></td>
                          <td style={{ padding: "11px 14px", fontWeight: 600, color: C.navy }}>${item.cost.toFixed(2)}</td>
                          <td style={{ padding: "11px 14px", fontSize: 12, color: C.sl }}>{item.supplier}</td>
                          <td style={{ padding: "11px 14px", fontSize: 12, color: item.expiry === "N/A" ? C.gh : C.sl }}>{item.expiry}</td>
                          <td style={{ padding: "11px 14px" }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: "flex", gap: 5 }}>
                              <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditItem(item); setShowForm(true); }} />
                              <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirm(item.id)} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pager page={page} total={filtered.length} per={PER} set={setPage} />
            </div>
          )}
        </>
      )}

      {/* Alerts tab */}
      {tab === "alerts" && (
        <div style={card}>
          <SH title="Stock Alerts" sub={`${lowItems.length} items require attention`} />
          {lowItems.length === 0 ? <Empty icon="✅" title="No stock alerts" sub="All items are above reorder thresholds" /> : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["Item", "Category", "Current", "Reorder At", "Min", "Monthly Use", "Days Left", "Action"]} />
              <tbody>
                {lowItems.map(item => {
                  const isCrit = item.stock <= item.minStock;
                  const daysLeft = item.monthlyUsage > 0 ? Math.max(0, Math.round((item.stock / item.monthlyUsage) * 30)) : null;
                  return (
                    <tr key={item.id} style={{ borderBottom: `1px solid ${C.tf}`, background: isCrit ? "#fff8f8" : "#fffcf5" }}>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <span style={{ fontSize: 16 }}>{CAT_ICONS[item.cat] || "📦"}</span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{item.name}</div>
                            <div style={{ fontSize: 11, color: C.mu }}>SKU: {item.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 14px" }}><Badge s={isCrit ? "Critical" : "Low Stock"} /></td>
                      <td style={{ padding: "12px 14px", fontWeight: 900, fontSize: 14, color: isCrit ? C.re : C.am }}>{item.stock} {item.unit}</td>
                      <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{item.reorder}</td>
                      <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{item.minStock}</td>
                      <td style={{ padding: "12px 14px", fontSize: 12, color: C.mu }}>{item.monthlyUsage ? `${item.monthlyUsage}/mo` : "N/A"}</td>
                      <td style={{ padding: "12px 14px" }}>
                        {daysLeft !== null ? <span style={{ fontWeight: 800, color: daysLeft <= 7 ? C.re : daysLeft <= 14 ? C.am : C.gr }}>{daysLeft} days</span> : <span style={{ color: C.gh }}>N/A</span>}
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <Btn ch="🛒 Reorder" v={isCrit ? "danger" : "amber"} sz="sm" onClick={() => { setInv(i => i.map(x => x.id === item.id ? { ...x, ordered: "2028-07-22" } : x)); toast(`Reorder initiated for ${item.name}`, "success"); }} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Controlled Drugs */}
      {tab === "controlled" && (
        <div style={card}>
          <SH title="Controlled Drugs Register" sub="Schedule I–V controlled substances · Audit trail" action={<Badge s="Controlled" />} />
          <div style={{ padding: "12px 16px", background: C.rbg, borderRadius: 12, border: `1px solid #fca5a5`, marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.re }}>⚠️ Controlled Substance Policy</div>
            <div style={{ fontSize: 11, color: C.re, marginTop: 3 }}>All access, dispensing and disposal must be logged. Dual-witness required for Morphine and Heparin. Regular stock counts mandatory.</div>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <TH cols={["Drug", "SKU", "Current Stock", "Unit Cost", "Location", "Expiry", "Last Used", "Status"]} />
            <tbody>
              {controlled.map(item => (
                <tr key={item.id} style={{ borderBottom: `1px solid ${C.tf}` }} onClick={() => setSel(item)}>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>Dual-witness required</div>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 11, color: C.mu }}>{item.sku}</td>
                  <td style={{ padding: "12px 14px", fontWeight: 800, fontSize: 13, color: item.stock <= item.minStock ? C.re : item.stock <= item.reorder ? C.am : C.gr }}>{item.stock} {item.unit}</td>
                  <td style={{ padding: "12px 14px", fontWeight: 600, color: C.navy }}>${item.cost.toFixed(2)}</td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{item.location}</td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{item.expiry}</td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: C.mu }}>{item.lastUsed}</td>
                  <td style={{ padding: "12px 14px" }}><Badge s={item.stock <= item.reorder ? "Low Stock" : "In Stock"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Analytics tab */}
      {tab === "analytics" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18 }}>
          <div style={card}>
            <SH title="Items by Category" />
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byCat} margin={{ left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="v" radius={[6, 6, 0, 0]}>{byCat.map((d, i) => <Cell key={i} fill={d.fill} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={card}>
            <SH title="Stock Value by Category" />
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={CATS.slice(1).map(c => ({ name: c, v: inv.filter(i => i.cat === c).reduce((s, i) => s + i.stock * i.cost, 0) })).filter(d => d.v > 0)} dataKey="v" cx="50%" cy="50%" outerRadius={60} paddingAngle={3}>
                  {CATS.slice(1).map((c, i) => <Cell key={i} fill={CAT_COLORS[c] || C.teal} />)}
                </Pie>
                <Tooltip formatter={v => [`$${v.toLocaleString()}`, "Value"]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
              {CATS.slice(1).map(c => {
                const val = inv.filter(i => i.cat === c).reduce((s, i) => s + i.stock * i.cost, 0);
                if (val === 0) return null;
                return (
                  <div key={c} style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: "50%", background: CAT_COLORS[c] || C.teal }} /><span style={{ color: C.sl }}>{c}</span></div>
                    <span style={{ fontWeight: 700, color: C.navy }}>${val.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {sel && <ItemDetail item={sel} onClose={() => setSel(null)} onEdit={i => { setSel(null); setEditItem(i); setShowForm(true); }} onDelete={id => { setSel(null); setConfirm(id); }} />}
      {showForm && <ItemForm init={editItem} onSave={save} onClose={() => { setShowForm(false); setEditItem(null); }} />}
      {confirm && <Confirm title="Remove Item" msg="Are you sure you want to remove this inventory item?" onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
