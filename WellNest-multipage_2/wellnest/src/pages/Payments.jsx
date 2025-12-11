import { useState } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, IF, Pager, TH, FIn } from "../components";

function InvForm({ onSave, onClose }) {
  const { pats } = useC();
  const [f, setF] = useState({ patient: "", date: new Date().toISOString().slice(0, 10), due: "", amount: "", service: "", method: "Card", insurance: "" });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Patient"          value={f.patient}   onChange={v => upd("patient", v)}   req opts={["", ...pats.map(p => p.name)]} />
        <FIn label="Service"          value={f.service}   onChange={v => upd("service", v)}   req opts={["","Consultation","Lab Work","Imaging","Surgery","Emergency","Physiotherapy","Medication","ICU","Other"]} />
        <FIn label="Date"             value={f.date}      onChange={v => upd("date", v)}      type="date" />
        <FIn label="Due Date"         value={f.due}       onChange={v => upd("due", v)}       type="date" />
        <FIn label="Amount ($)"       value={f.amount}    onChange={v => upd("amount", v)}    type="number" />
        <FIn label="Payment Method"   value={f.method}    onChange={v => upd("method", v)}    opts={["Card","Cash","Insurance","Bank Transfer"]} />
        <FIn label="Insurance Provider" value={f.insurance} onChange={v => upd("insurance", v)} placeholder="Provider or N/A" />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel"         v="outline"  onClick={onClose} />
        <Btn ch="Create Invoice" v="primary"  onClick={() => onSave({ ...f, amount: Number(f.amount) })} />
      </div>
    </div>
  );
}

export default function Payments() {
  const { pays, setPays, toast } = useC();
  const [search, setSrch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [page, setPg] = useState(1);
  const PER = 8;
  const statuses = ["All", "Paid", "Pending", "Partial", "Overdue"];
  const filtered = pays.filter(p => (filter === "All" || p.status === filter) && [p.patient, p.id, p.service].join(" ").toLowerCase().includes(search.toLowerCase()));
  const paged = filtered.slice((page - 1) * PER, page * PER);
  const totals = {
    collected: pays.filter(p => p.status === "Paid").reduce((s, p) => s + p.paid, 0),
    pending:   pays.filter(p => ["Pending","Partial"].includes(p.status)).reduce((s, p) => s + p.amount - p.paid, 0),
    overdue:   pays.filter(p => p.status === "Overdue").reduce((s, p) => s + p.amount, 0),
    total:     pays.reduce((s, p) => s + p.amount, 0),
  };
  const markPaid = (id) => { setPays(prev => prev.map(p => p.id === id ? { ...p, status: "Paid", paid: p.amount } : p)); toast("Payment marked as paid.", "success"); setSel(null); };
  const save = (data) => { setPays(prev => [{ ...data, id: `INV-${Date.now().toString().slice(-4)}`, paid: 0, status: "Pending" }, ...prev]); toast("Invoice created.", "success"); setShowAdd(false); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Payments & Invoices</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{pays.length} invoices · ${totals.total.toLocaleString()} total billed</p>
        </div>
        <Btn ch="+ New Invoice" v="primary" onClick={() => setShowAdd(true)} />
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {[["Total Billed","$"+totals.total.toLocaleString(),C.navy,"💰",C.tb],["Collected","$"+totals.collected.toLocaleString(),C.gr,"✅",C.gbg],["Pending","$"+totals.pending.toLocaleString(),C.am,"⏳",C.abg],["Overdue","$"+totals.overdue.toLocaleString(),C.re,"🚨",C.rbg]].map(([l, v, c, ic, bg]) => (
          <div key={l} style={{ ...card, flex: 1, padding: "16px 18px", borderLeft: `4px solid ${c}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{ic}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 20, color: c, lineHeight: 1 }}>{v}</div>
                <div style={{ fontSize: 11, color: C.mu, marginTop: 3 }}>{l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search patient, invoice, service…" w={280} />
          <div style={{ display: "flex", gap: 4 }}>
            {statuses.map(s => (
              <button key={s} onClick={() => { setFilter(s); setPg(1); }} style={{ padding: "6px 13px", borderRadius: 20, border: `1.5px solid ${filter === s ? C.teal : C.bo}`, background: filter === s ? C.teal : C.wh, color: filter === s ? "#fff" : C.sl, fontWeight: 600, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>{s}</button>
            ))}
          </div>
          <Btn ch="Export ⬇" v="outline" sz="sm" style={{ marginLeft: "auto" }} />
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <TH cols={["Invoice", "Patient", "Date", "Due Date", "Service", "Amount", "Paid", "Balance", "Method", "Status", ""]} />
            <tbody>
              {paged.map(p => (
                <tr key={p.id} onClick={() => setSel(p)} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .14s" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.ow} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: C.teal }}>{p.id}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 600, color: C.navy }}>{p.patient}</td>
                  <td style={{ padding: "12px 12px", color: C.sl }}>{p.date}</td>
                  <td style={{ padding: "12px 12px", color: p.status === "Overdue" ? C.re : C.sl, fontWeight: p.status === "Overdue" ? 700 : 400 }}>{p.due}</td>
                  <td style={{ padding: "12px 12px", color: C.sl }}>{p.service}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: C.navy }}>${p.amount.toLocaleString()}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: C.gr }}>${p.paid.toLocaleString()}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: p.amount - p.paid > 0 ? C.re : C.gr }}>${(p.amount - p.paid).toLocaleString()}</td>
                  <td style={{ padding: "12px 12px" }}><span style={{ background: C.tb, color: C.teal, padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>{p.method}</span></td>
                  <td style={{ padding: "12px 12px" }}><Badge s={p.status} /></td>
                  <td style={{ padding: "12px 12px" }} onClick={e => e.stopPropagation()}>
                    {p.status !== "Paid" && <Btn ch="Mark Paid" v="ghost" sz="sm" onClick={() => markPaid(p.id)} />}
                  </td>
                </tr>
              ))}
              {paged.length === 0 && <tr><td colSpan={11} style={{ textAlign: "center", padding: 40, color: C.mu }}>No invoices found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>
      {sel && (
        <Modal title={`Invoice ${sel.id}`} sub={sel.patient} onClose={() => setSel(null)} width={540}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px", marginBottom: 20 }}>
            <IF label="Patient"  value={sel.patient} /> <IF label="Service"  value={sel.service} />
            <IF label="Date"     value={sel.date} />    <IF label="Due Date" value={sel.due} />
            <IF label="Amount"   value={`$${sel.amount.toLocaleString()}`} /> <IF label="Paid" value={`$${sel.paid.toLocaleString()}`} />
            <IF label="Balance"  value={<span style={{ color: sel.amount - sel.paid > 0 ? C.re : C.gr, fontWeight: 700 }}>${(sel.amount - sel.paid).toLocaleString()}</span>} />
            <IF label="Method"   value={sel.method} />  <IF label="Insurance" value={sel.insurance} />
            <IF label="Status"   value={<Badge s={sel.status} />} />
          </div>
          {sel.notes && (
            <div style={{ background: C.abg, borderRadius: 12, padding: "12px 16px", marginBottom: 20, border: "1px solid #f5d98a" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: C.am, textTransform: "uppercase", letterSpacing: .8, marginBottom: 4 }}>Notes</div>
              <div style={{ fontSize: 13, color: C.navy }}>{sel.notes}</div>
            </div>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn ch="Close"        v="outline"  onClick={() => setSel(null)} />
            {sel.status !== "Paid" && <Btn ch="Mark as Paid" v="primary" onClick={() => markPaid(sel.id)} />}
          </div>
        </Modal>
      )}
      {showAdd && (
        <Modal title="New Invoice" onClose={() => setShowAdd(false)} width={560}>
          <InvForm onSave={save} onClose={() => setShowAdd(false)} />
        </Modal>
      )}
    </div>
  );
}
