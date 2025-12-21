import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid } from "recharts";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH } from "../components/ui";

const STATUS_COLORS = { Paid: C.gr, Pending: C.am, Partial: C.bl, Overdue: C.re, Cancelled: C.sl };
const METHOD_ICONS = { Card: "💳", Cash: "💵", Insurance: "🏛️", Transfer: "🏦", Cheque: "📝" };

function InvoiceDetail({ inv, onClose, onEdit, onDelete, pats, toast }) {
  const pat = pats.find(p => p.id === inv.patientId);
  const outstanding = inv.amount - inv.paid;
  const pctPaid = inv.amount > 0 ? Math.round((inv.paid / inv.amount) * 100) : 0;
  return (
    <Modal title={`Invoice ${inv.id}`} sub={`${inv.patient} · ${inv.dept}`} onClose={onClose} width={580}>
      {/* Status banner */}
      <div style={{ padding: "14px 20px", borderRadius: 16, background: `${STATUS_COLORS[inv.status]}12`, border: `1.5px solid ${STATUS_COLORS[inv.status]}40`, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 24, color: STATUS_COLORS[inv.status] }}>${inv.amount.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>Invoice Total</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <Badge s={inv.status} sz="md" />
          {outstanding > 0 && <div style={{ fontSize: 12, color: C.re, fontWeight: 700, marginTop: 6 }}>Outstanding: ${outstanding.toLocaleString()}</div>}
        </div>
      </div>

      {/* Payment progress */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: C.mu, fontWeight: 600 }}>Payment Progress</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: STATUS_COLORS[inv.status] }}>{pctPaid}% paid</span>
        </div>
        <div style={{ height: 10, background: C.bo, borderRadius: 8, overflow: "hidden" }}>
          <div style={{ width: `${pctPaid}%`, height: "100%", background: STATUS_COLORS[inv.status] || C.gr, borderRadius: 8, transition: "width .5s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: C.mu }}>
          <span>Paid: ${inv.paid.toLocaleString()}</span>
          <span>Total: ${inv.amount.toLocaleString()}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div>
          <IF label="Invoice ID" value={inv.id} />
          <IF label="Service" value={inv.service} />
          <IF label="Department" value={inv.dept} />
          <IF label="Invoice Date" value={inv.date} />
          <IF label="Due Date" value={inv.due} />
          <IF label="Payment Method" value={`${METHOD_ICONS[inv.method] || "💳"} ${inv.method}`} />
        </div>
        <div>
          {pat && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Patient</div>
              <div style={{ display: "flex", gap: 10, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
                <Av src={pat.img} name={pat.name} size={36} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{pat.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{pat.age}y · {pat.diagnosis}</div>
                </div>
              </div>
            </div>
          )}
          {inv.insurance && <IF label="Insurance Provider" value={inv.insurance} />}
          {inv.insurance && <IF label="Coverage" value={pat?.insurance?.coverage || "See plan"} />}
          {inv.notes && <IF label="Notes" value={inv.notes} />}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20, paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="🗑️ Delete" v="danger" sz="sm" onClick={() => onDelete(inv.id)} />
        <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={() => { onClose(); onEdit(inv); }} />
        {inv.status !== "Paid" && (
          <Btn ch="✅ Mark Paid" v="primary" sz="sm" onClick={() => {
            toast(`Invoice ${inv.id} marked as Paid`, "success");
            onEdit({ ...inv, status: "Paid", paid: inv.amount });
            onClose();
          }} />
        )}
      </div>
    </Modal>
  );
}

function InvForm({ init, pats, onSave, onClose }) {
  const blank = { patientId: "", patient: "", service: "", dept: "", date: "2028-07-22", due: "2028-08-22", amount: 0, paid: 0, status: "Pending", method: "Insurance", insurance: "", notes: "" };
  const [f, setF] = useState(init ? { ...blank, ...init } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const selPat = pats.find(p => p.id === f.patientId);
  return (
    <Modal title={init ? "Edit Invoice" : "Create Invoice"} onClose={onClose} width={640}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Patient" value={f.patientId} onChange={v => { const p = pats.find(x => x.id === v); set("patientId", v); if (p) { set("patient", p.name); set("dept", p.dept); set("insurance", p.insurance?.provider || ""); } }} opts={[{ v: "", l: "Select patient…" }, ...pats.map(p => ({ v: p.id, l: p.name }))]} req />
        <FIn label="Department" value={f.dept} onChange={v => set("dept", v)} />
        <FIn label="Invoice Date" value={f.date} onChange={v => set("date", v)} type="date" />
        <FIn label="Due Date" value={f.due} onChange={v => set("due", v)} type="date" />
        <FIn label="Total Amount ($)" value={String(f.amount)} onChange={v => set("amount", parseFloat(v) || 0)} type="number" req />
        <FIn label="Amount Paid ($)" value={String(f.paid)} onChange={v => { const paid = parseFloat(v) || 0; set("paid", paid); set("status", paid >= f.amount ? "Paid" : paid > 0 ? "Partial" : "Pending"); }} type="number" />
        <FIn label="Payment Method" value={f.method} onChange={v => set("method", v)} opts={["Insurance","Card","Cash","Transfer","Cheque"]} />
        <FIn label="Status" value={f.status} onChange={v => set("status", v)} opts={["Pending","Paid","Partial","Overdue","Cancelled"]} />
        <FIn label="Insurance Provider" value={f.insurance} onChange={v => set("insurance", v)} />
        <FIn label="Service Description" value={f.service} onChange={v => set("service", v)} req />
        <FIn label="Notes" value={f.notes} onChange={v => set("notes", v)} ta col="1 / -1" rows={2} />
      </div>
      {selPat && (
        <div style={{ padding: "10px 14px", background: C.tf, borderRadius: 12, marginBottom: 14, display: "flex", gap: 10, alignItems: "center", border: `1px solid ${C.bo}` }}>
          <Av src={selPat.img} name={selPat.name} size={32} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{selPat.name}</div>
            <div style={{ fontSize: 11, color: C.mu }}>{selPat.dept} · {selPat.insurance?.provider || "No insurance"}</div>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save Changes" : "Create Invoice"} v="primary" onClick={() => { if (!f.patient || !f.service || !f.amount) return; onSave({ ...f, id: init?.id || `INV-${String(Math.floor(Math.random() * 9000) + 1000)}` }); }} />
      </div>
    </Modal>
  );
}

export default function Payments() {
  const { pays, setPays, pats, toast } = useC();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [dept, setDept] = useState("All");
  const [method, setMethod] = useState("All");
  const [tab, setTab] = useState("invoices");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editInv, setEditInv] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const PER = 8;

  const deptOpts = ["All", ...new Set(pays.map(p => p.dept))];
  const methodOpts = ["All", "Insurance", "Card", "Cash", "Transfer", "Cheque"];

  // Financial KPIs
  const totalBilled = pays.reduce((s, p) => s + p.amount, 0);
  const totalCollected = pays.reduce((s, p) => s + p.paid, 0);
  const totalOutstanding = totalBilled - totalCollected;
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;
  const overdueAmount = pays.filter(p => p.status === "Overdue").reduce((s, p) => s + (p.amount - p.paid), 0);
  const overdueCount = pays.filter(p => p.status === "Overdue").length;

  const byStatus = useMemo(() => {
    const r = {};
    pays.forEach(p => { r[p.status] = (r[p.status] || 0) + 1; });
    return Object.entries(r).map(([k, v]) => ({ name: k, v, fill: STATUS_COLORS[k] || C.mu }));
  }, [pays]);

  const byDept = useMemo(() => {
    const r = {};
    pays.forEach(p => { r[p.dept] = (r[p.dept] || 0) + p.amount; });
    return Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ name: k.split(" ")[0], revenue: v }));
  }, [pays]);

  const filtered = useMemo(() => {
    let r = pays;
    if (status !== "All") r = r.filter(p => p.status === status);
    if (dept !== "All") r = r.filter(p => p.dept === dept);
    if (method !== "All") r = r.filter(p => p.method === method);
    if (search) r = r.filter(p => [p.patient, p.service, p.id, p.insurance, p.dept].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    return [...r].sort((a, b) => {
      if (a.status === "Overdue" && b.status !== "Overdue") return -1;
      if (b.status === "Overdue" && a.status !== "Overdue") return 1;
      return new Date(b.date) - new Date(a.date);
    });
  }, [pays, status, dept, method, search]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  const save = (data) => {
    if (pays.find(p => p.id === data.id)) {
      setPays(p => p.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Invoice updated", "success");
    } else {
      setPays(p => [data, ...p]);
      toast("Invoice created", "success");
    }
    setShowForm(false); setEditInv(null);
  };

  const del = (id) => {
    setPays(p => p.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Invoice deleted", "warn");
  };

  const TABS = [
    { id: "invoices", label: "Invoices", icon: "📄", count: pays.length },
    { id: "analytics", label: "Analytics", icon: "📊" },
    { id: "overdue", label: "Overdue", icon: "⚠️", count: overdueCount },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Payments & Billing</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            ${totalCollected.toLocaleString()} collected · ${totalOutstanding.toLocaleString()} outstanding · {collectionRate}% collection rate
          </div>
        </div>
        <Btn ch="+ Create Invoice" v="primary" onClick={() => { setEditInv(null); setShowForm(true); }} />
      </div>

      {/* Overdue alert */}
      {overdueCount > 0 && (
        <div style={{ padding: "12px 18px", borderRadius: 14, background: C.rbg, border: `1px solid #fca5a5`, display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.re }}>{overdueCount} Overdue Invoice{overdueCount > 1 ? "s" : ""} — ${overdueAmount.toLocaleString()} outstanding</div>
            <div style={{ fontSize: 11, color: C.re, opacity: .8 }}>Requires immediate finance team follow-up</div>
          </div>
          <Btn ch="View Overdue" v="danger" sz="sm" onClick={() => { setStatus("Overdue"); setTab("invoices"); }} />
        </div>
      )}

      {/* KPI cards */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { l: "Total Billed", v: `$${(totalBilled / 1000).toFixed(1)}k`, c: C.navy, icon: "💰" },
          { l: "Collected", v: `$${(totalCollected / 1000).toFixed(1)}k`, c: C.gr, icon: "✅" },
          { l: "Outstanding", v: `$${(totalOutstanding / 1000).toFixed(1)}k`, c: C.am, icon: "⏳" },
          { l: "Overdue", v: `$${(overdueAmount / 1000).toFixed(1)}k`, c: C.re, icon: "🚨" },
          { l: "Collection Rate", v: `${collectionRate}%`, c: collectionRate >= 80 ? C.gr : collectionRate >= 60 ? C.am : C.re, icon: "📈" },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "16px 18px", borderRadius: 16, background: C.wh, border: `1.5px solid ${C.bo}`, borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase", marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {/* Invoices tab */}
      {tab === "invoices" && (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search patient, invoice, service…" w={260} />
            {[
              { val: status, set: v => { setStatus(v); setPage(1); }, opts: ["All","Paid","Pending","Partial","Overdue","Cancelled"] },
              { val: dept, set: v => { setDept(v); setPage(1); }, opts: deptOpts },
              { val: method, set: v => { setMethod(v); setPage(1); }, opts: methodOpts },
            ].map((s, i) => (
              <select key={i} value={s.val} onChange={e => s.set(e.target.value)} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
                {s.opts.map(o => <option key={o}>{o}</option>)}
              </select>
            ))}
            {(status !== "All" || dept !== "All" || method !== "All" || search) && (
              <Btn ch="✕ Clear" v="outline" sz="sm" onClick={() => { setStatus("All"); setDept("All"); setMethod("All"); setSearch(""); setPage(1); }} />
            )}
            <span style={{ marginLeft: "auto", fontSize: 12, color: C.mu, fontWeight: 600 }}>{filtered.length} invoices</span>
          </div>

          <div style={card}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <TH cols={["Invoice", "Patient", "Service / Dept", "Date", "Due", "Total", "Paid", "Status", "Method", ""]} />
                <tbody>
                  {paginated.length === 0 && <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: C.mu }}>No invoices found</td></tr>}
                  {paginated.map(p => {
                    const outstanding = p.amount - p.paid;
                    const pct = p.amount > 0 ? Math.round((p.paid / p.amount) * 100) : 0;
                    const pat = pats.find(x => x.id === p.patientId);
                    const isOverdue = p.status === "Overdue";
                    return (
                      <tr key={p.id} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", background: isOverdue ? "#fff8f8" : "transparent", transition: "background .12s" }}
                        onMouseEnter={e => e.currentTarget.style.background = C.tf}
                        onMouseLeave={e => e.currentTarget.style.background = isOverdue ? "#fff8f8" : ""}
                        onClick={() => setSel(p)}>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, fontSize: 12, color: C.teal }}>{p.id}</div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            {pat && <Av src={pat.img} name={pat.name} size={30} />}
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{p.patient}</div>
                              {p.insurance && <div style={{ fontSize: 10.5, color: C.mu }}>🏛️ {p.insurance}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px", maxWidth: 180 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.service}</div>
                          <div style={{ fontSize: 11, color: C.mu }}>{p.dept}</div>
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{p.date}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: isOverdue ? C.re : C.sl }}>{p.due}</span>
                          {isOverdue && <div style={{ fontSize: 10, color: C.re, fontWeight: 700 }}>OVERDUE</div>}
                        </td>
                        <td style={{ padding: "12px 14px", fontWeight: 800, fontSize: 13, color: C.navy }}>${p.amount.toLocaleString()}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: p.paid === p.amount ? C.gr : p.paid > 0 ? C.bl : C.mu }}>${p.paid.toLocaleString()}</div>
                          {outstanding > 0 && <div style={{ height: 4, background: C.bo, borderRadius: 4, marginTop: 4, overflow: "hidden", width: 60 }}><div style={{ width: `${pct}%`, height: "100%", background: STATUS_COLORS[p.status] || C.gr, borderRadius: 4 }} /></div>}
                        </td>
                        <td style={{ padding: "12px 14px" }}><Badge s={p.status} /></td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ fontSize: 12 }}>{METHOD_ICONS[p.method] || "💳"} {p.method}</span>
                        </td>
                        <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                          <div style={{ display: "flex", gap: 5 }}>
                            <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditInv(p); setShowForm(true); }} />
                            <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirm(p.id)} />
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
        </>
      )}

      {/* Analytics tab */}
      {tab === "analytics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
            <div style={card}>
              <SH title="Revenue by Department" sub="Total billed amount" />
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={byDept} margin={{ left: -20, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={v => [`$${v.toLocaleString()}`, "Revenue"]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="revenue" fill={C.teal} radius={[6, 6, 0, 0]}>
                    {byDept.map((d, i) => <Cell key={i} fill={[C.teal, C.bl, C.gr, C.am, C.pu, C.or][i % 6]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={card}>
              <SH title="Payment Status Split" />
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={byStatus} dataKey="v" cx="50%" cy="50%" outerRadius={58} paddingAngle={3}>
                    {byStatus.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {byStatus.map(d => (
                  <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{ width: 9, height: 9, borderRadius: "50%", background: d.fill }} />
                      <span style={{ fontSize: 12, color: C.sl }}>{d.name}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ width: 48, height: 4, background: C.bo, borderRadius: 4 }}><div style={{ width: `${(d.v / pays.length) * 100}%`, height: "100%", background: d.fill, borderRadius: 4 }} /></div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{d.v}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Insurance breakdown */}
          <div style={card}>
            <SH title="Insurance Provider Breakdown" sub="Claims by provider" />
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <TH cols={["Provider", "Claims", "Total Billed", "Collected", "Outstanding", "Avg Claim"]} />
                <tbody>
                  {[...new Set(pays.filter(p => p.insurance).map(p => p.insurance))].map(insurer => {
                    const claims = pays.filter(p => p.insurance === insurer);
                    const billed = claims.reduce((s, p) => s + p.amount, 0);
                    const collected = claims.reduce((s, p) => s + p.paid, 0);
                    const outstanding = billed - collected;
                    return (
                      <tr key={insurer} style={{ borderBottom: `1px solid ${C.tf}` }}>
                        <td style={{ padding: "11px 14px", fontWeight: 700, fontSize: 13, color: C.navy }}>🏛️ {insurer}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: C.teal }}>{claims.length}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: C.navy }}>${billed.toLocaleString()}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: C.gr }}>${collected.toLocaleString()}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: outstanding > 0 ? C.am : C.gr }}>${outstanding.toLocaleString()}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 600, color: C.sl }}>${Math.round(billed / claims.length).toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Overdue tab */}
      {tab === "overdue" && (
        <div style={card}>
          <SH title="Overdue Invoices" sub="Requires immediate follow-up" />
          {pays.filter(p => p.status === "Overdue").length === 0 ? (
            <Empty icon="✅" title="No overdue invoices" sub="All payments are up to date" />
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["Invoice", "Patient", "Amount Due", "Due Date", "Days Overdue", "Insurance", ""]} />
              <tbody>
                {pays.filter(p => p.status === "Overdue").map(p => {
                  const pat = pats.find(x => x.id === p.patientId);
                  const daysOverdue = Math.max(0, Math.floor((new Date("2028-07-22") - new Date(p.due)) / 86400000));
                  return (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${C.tf}`, background: "#fff8f8" }}>
                      <td style={{ padding: "12px 14px", fontWeight: 700, color: C.re }}>{p.id}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          {pat && <Av src={pat.img} name={pat.name} size={30} />}
                          <span style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{p.patient}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px 14px", fontWeight: 900, fontSize: 14, color: C.re }}>${(p.amount - p.paid).toLocaleString()}</td>
                      <td style={{ padding: "12px 14px", fontWeight: 700, color: C.re }}>{p.due}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ fontWeight: 800, fontSize: 13, color: daysOverdue > 30 ? C.re : C.am }}>{daysOverdue} days</span>
                      </td>
                      <td style={{ padding: "12px 14px", fontSize: 12, color: C.mu }}>{p.insurance || "Self-pay"}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <Btn ch="Follow Up" v="amber" sz="sm" onClick={() => { save({ ...p, notes: (p.notes ? p.notes + " | " : "") + `Follow-up initiated ${new Date().toLocaleDateString()}` }); toast("Follow-up logged", "success"); }} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {sel && <InvoiceDetail inv={sel} onClose={() => setSel(null)} onEdit={p => { setSel(null); save(p); }} onDelete={id => { setSel(null); setConfirm(id); }} pats={pats} toast={toast} />}
      {showForm && <InvForm init={editInv} pats={pats} onSave={save} onClose={() => { setShowForm(false); setEditInv(null); }} />}
      {confirm && <Confirm title="Delete Invoice" msg="Are you sure you want to permanently delete this invoice?" onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
