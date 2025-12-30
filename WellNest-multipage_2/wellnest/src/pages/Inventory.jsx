import { useState } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, IF, Pager, TH, PBar, FIn } from "../components";

function InvItemForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({ name: "", cat: "Medication", stock: 0, unit: "pcs", reorder: 50, cost: 0, supplier: "", ordered: new Date().toISOString().slice(0, 10), expiry: "N/A", ...initial });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <div style={{ gridColumn: "1/-1" }}><FIn label="Item Name" value={f.name} onChange={v => upd("name", v)} req /></div>
        <FIn label="Category"    value={f.cat}              onChange={v => upd("cat", v)}              opts={["PPE","Medication","Consumables","Equipment","Diagnostics"]} />
        <FIn label="Supplier"    value={f.supplier}         onChange={v => upd("supplier", v)} />
        <FIn label="In Stock"    value={String(f.stock)}    onChange={v => upd("stock", Number(v))}    type="number" />
        <FIn label="Unit"        value={f.unit}             onChange={v => upd("unit", v)}             opts={["pcs","pairs","tabs","caps","boxes","rolls","units"]} />
        <FIn label="Reorder At"  value={String(f.reorder)}  onChange={v => upd("reorder", Number(v))}  type="number" />
        <FIn label="Unit Cost ($)" value={String(f.cost)}   onChange={v => upd("cost", Number(v))}     type="number" />
        <FIn label="Last Order"  value={f.ordered}          onChange={v => upd("ordered", v)}          type="date" />
        <FIn label="Expiry"      value={f.expiry}           onChange={v => upd("expiry", v)}           placeholder="e.g. 2030-01-01 or N/A" />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel"                                    v="outline"  onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Add Item"} v="primary"  onClick={() => onSave(f)} />
      </div>
    </div>
  );
}

export default function Inventory() {
  const { inv, setInv, toast } = useC();
  const [search, setSrch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [page, setPg] = useState(1);
  const PER = 8;
  const cats = ["All", "PPE", "Medication", "Consumables", "Equipment", "Diagnostics"];
  const filtered = inv.filter(i => (filter === "All" || i.cat === filter) && i.name.toLowerCase().includes(search.toLowerCase()));
  const paged = filtered.slice((page - 1) * PER, page * PER);
  const lowStock = inv.filter(i => i.stock <= i.reorder);
  const reorder = (id) => { setInv(p => p.map(i => i.id === id ? { ...i, stock: i.stock + i.reorder * 3, ordered: new Date().toISOString().slice(0, 10) } : i)); toast("Reorder placed successfully.", "success"); setSel(null); };
  const save = (data) => {
    if (data.id) { setInv(p => p.map(i => i.id === data.id ? data : i)); toast("Item updated.", "success"); }
    else { setInv(p => [{ ...data, id: "i" + Date.now() }, ...p]); toast("Item added.", "success"); }
    setShowAdd(false); setEditItem(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Inventory</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{inv.length} items · {lowStock.length} low stock alerts</p>
        </div>
        <Btn ch="+ Add Item" v="primary" onClick={() => { setEditItem(null); setShowAdd(true); }} />
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {[["Total Items",inv.length,C.teal,"📦"],["Low Stock",lowStock.length,C.re,"⚠️"],["Categories",cats.length-1,C.navy,"🏷️"],["Est. Value","$"+inv.reduce((s,i)=>s+i.stock*i.cost,0).toFixed(0),C.gr,"💰"]].map(([l, v, c, ic]) => (
          <div key={l} style={{ ...card, flex: 1, padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: `${c}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{ic}</div>
              <div><div style={{ fontWeight: 800, fontSize: 22, color: c, lineHeight: 1 }}>{v}</div><div style={{ fontSize: 11, color: C.mu, marginTop: 3 }}>{l}</div></div>
            </div>
          </div>
        ))}
      </div>
      {lowStock.length > 0 && (
        <div style={{ background: C.abg, border: "1.5px solid #f5d98a", borderRadius: 14, padding: "16px 20px" }}>
          <div style={{ fontWeight: 800, fontSize: 13.5, color: C.am, marginBottom: 12 }}>⚠️ Low Stock Alerts — {lowStock.length} item{lowStock.length > 1 ? "s" : ""} need restocking</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {lowStock.map(i => (
              <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 13, color: C.navy, flex: 1, fontWeight: 600 }}>{i.name}</span>
                <span style={{ fontSize: 12, color: C.mu }}>{i.stock}/{i.reorder} {i.unit}</span>
                <div style={{ width: 100, height: 6, background: "#fce8a3", borderRadius: 4 }}>
                  <div style={{ width: `${Math.min(100, (i.stock / i.reorder) * 100)}%`, height: "100%", background: C.am, borderRadius: 4 }} />
                </div>
                <Btn ch="Reorder" v="amber" sz="sm" onClick={() => reorder(i.id)} />
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={card}>
        <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search items…" w={240} />
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {cats.map(c => (
              <button key={c} onClick={() => { setFilter(c); setPg(1); }} style={{ padding: "6px 13px", borderRadius: 20, border: `1.5px solid ${filter === c ? C.teal : C.bo}`, background: filter === c ? C.teal : C.wh, color: filter === c ? "#fff" : C.sl, fontWeight: 600, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>{c}</button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <TH cols={["Item", "Category", "In Stock", "Unit", "Reorder At", "Unit Cost", "Total Value", "Supplier", "Last Order", "Status", ""]} />
            <tbody>
              {paged.map(item => {
                const low = item.stock <= item.reorder;
                return (
                  <tr key={item.id} onClick={() => setSel(item)} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .14s", background: low ? "#fffbf0" : "transparent" }}
                    onMouseEnter={e => e.currentTarget.style.background = low ? "#fff8e0" : C.ow}
                    onMouseLeave={e => e.currentTarget.style.background = low ? "#fffbf0" : "transparent"}>
                    <td style={{ padding: "12px 12px", fontWeight: 700, color: C.navy }}>{item.name}</td>
                    <td style={{ padding: "12px 12px" }}><span style={{ background: C.tb, color: C.teal, padding: "2px 9px", borderRadius: 8, fontSize: 11, fontWeight: 700 }}>{item.cat}</span></td>
                    <td style={{ padding: "12px 12px", fontWeight: 800, color: low ? C.re : C.navy }}>{item.stock.toLocaleString()}</td>
                    <td style={{ padding: "12px 12px", color: C.sl }}>{item.unit}</td>
                    <td style={{ padding: "12px 12px", color: C.mu }}>{item.reorder.toLocaleString()}</td>
                    <td style={{ padding: "12px 12px", color: C.sl }}>${item.cost.toFixed(2)}</td>
                    <td style={{ padding: "12px 12px", fontWeight: 700, color: C.navy }}>${(item.stock * item.cost).toFixed(0)}</td>
                    <td style={{ padding: "12px 12px", color: C.sl, fontSize: 12 }}>{item.supplier}</td>
                    <td style={{ padding: "12px 12px", color: C.mu, fontSize: 12 }}>{item.ordered}</td>
                    <td style={{ padding: "12px 12px" }}><Badge s={low ? "Low Stock" : "In Stock"} /></td>
                    <td style={{ padding: "12px 12px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 5 }}>
                        <Btn ch="Edit" v="ghost" sz="sm" onClick={() => { setEditItem(item); setShowAdd(true); }} />
                        {low && <Btn ch="Reorder" v="amber" sz="sm" onClick={() => reorder(item.id)} />}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && <tr><td colSpan={11} style={{ textAlign: "center", padding: 40, color: C.mu }}>No items found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>
      {sel && (
        <Modal title={sel.name} sub={`${sel.cat} · ${sel.supplier}`} onClose={() => setSel(null)} width={520}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px", marginBottom: 20 }}>
            <IF label="Category"    value={sel.cat} />         <IF label="Supplier"    value={sel.supplier} />
            <IF label="In Stock"    value={<span style={{ color: sel.stock <= sel.reorder ? C.re : C.gr, fontWeight: 700 }}>{sel.stock.toLocaleString()} {sel.unit}</span>} />
            <IF label="Reorder At"  value={`${sel.reorder.toLocaleString()} ${sel.unit}`} />
            <IF label="Unit Cost"   value={`$${sel.cost.toFixed(2)}`} /> <IF label="Total Value" value={`$${(sel.stock * sel.cost).toFixed(0)}`} />
            <IF label="Last Order"  value={sel.ordered} />     <IF label="Expiry"      value={sel.expiry} />
          </div>
          <PBar val={sel.stock} max={Math.max(sel.stock, sel.reorder * 3)} color={sel.stock <= sel.reorder ? C.re : C.teal} />
          <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
            <Btn ch="Close" v="outline" onClick={() => setSel(null)} />
            <Btn ch="Edit" v="ghost" onClick={() => { setEditItem(sel); setShowAdd(true); setSel(null); }} />
            {sel.stock <= sel.reorder && <Btn ch="Place Reorder" v="primary" onClick={() => reorder(sel.id)} />}
          </div>
        </Modal>
      )}
      {showAdd && (
        <Modal title={editItem ? "Edit Item" : "Add Item"} onClose={() => { setShowAdd(false); setEditItem(null); }} width={580}>
          <InvItemForm initial={editItem || {}} onSave={save} onClose={() => { setShowAdd(false); setEditItem(null); }} />
        </Modal>
      )}
    </div>
  );
}
