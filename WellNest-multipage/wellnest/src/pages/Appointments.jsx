import { useState } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av } from "../components";

function ApptDetail({ appt, onClose, onUpdateStatus, onDelete }) {
  const { docs } = useC();
  const doc = docs.find(d => d.id === appt.doctorId);
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px", marginBottom: 20 }}>
        <IF label="Patient"    value={appt.name} />   <IF label="Date"       value={appt.date} />
        <IF label="Time"       value={appt.time} />   <IF label="Doctor"     value={appt.doctor} />
        <IF label="Treatment"  value={appt.treatment} /> <IF label="Priority" value={<Badge s={appt.priority} />} />
        <IF label="Status"     value={<Badge s={appt.status} />} /> <IF label="Department" value={doc?.dept} />
      </div>
      {appt.notes && (
        <div style={{ background: C.tf, borderRadius: 12, padding: "12px 16px", marginBottom: 20, border: `1px solid ${C.bo}` }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>Clinical Notes</div>
          <div style={{ fontSize: 13, color: C.navy, lineHeight: 1.6 }}>{appt.notes}</div>
        </div>
      )}
      {doc && (
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", background: C.tf, borderRadius: 14, marginBottom: 20, border: `1px solid ${C.bo}` }}>
          <Av src={doc.img} name={doc.name} size={44} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{doc.name}</div>
            <div style={{ fontSize: 11, color: C.teal }}>{doc.spec} · ⭐ {doc.rating}</div>
            <div style={{ fontSize: 11, color: C.mu }}>{doc.email}</div>
          </div>
          <div style={{ marginLeft: "auto" }}><Badge s={doc.status} /></div>
        </div>
      )}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 10 }}>Update Status</div>
        <div style={{ display: "flex", gap: 8 }}>
          {["Confirmed", "Pending", "Cancelled"].map(s => (
            <Btn key={s} ch={s} v={appt.status === s ? "primary" : "outline"} sz="sm" onClick={() => onUpdateStatus(appt.id, s)} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Close"  v="outline" onClick={onClose} />
        <Btn ch="Delete" v="danger"  onClick={() => onDelete(appt.id)} />
      </div>
    </div>
  );
}

function ApptForm({ onSave, onClose }) {
  const { docs, pats } = useC();
  const [f, setF] = useState({ name: "", date: "", time: "09:00", doctorId: "", treatment: "", priority: "Normal", status: "Pending", notes: "" });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const doc = docs.find(d => d.id === f.doctorId);
  const submit = () => {
    if (!f.name || !f.date || !f.doctorId || !f.treatment) { alert("Fill all required fields."); return; }
    onSave({ ...f, doctor: doc?.name || f.doctorId, patientId: "p_new" });
  };
  const FIn = ({ label, value, onChange, type = "text", placeholder, opts, req }) => (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>{label}{req && <span style={{ color: C.re }}> *</span>}</label>}
      {opts
        ? <select value={value} onChange={e => onChange(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, color: C.navy, boxSizing: "border-box" }}>
            {opts.map(o => typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, color: C.navy, boxSizing: "border-box" }} />
      }
    </div>
  );
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Patient Name" value={f.name}      onChange={v => upd("name", v)}      req opts={["", ...pats.map(p => p.name)]} />
        <FIn label="Date"         value={f.date}      onChange={v => upd("date", v)}      type="date" req />
        <FIn label="Time"         value={f.time}      onChange={v => upd("time", v)}      type="time" req />
        <FIn label="Doctor"       value={f.doctorId}  onChange={v => upd("doctorId", v)}  req opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: `${d.name} (${d.spec})` }))]} />
        <FIn label="Treatment"    value={f.treatment} onChange={v => upd("treatment", v)} req opts={["", "Routine Check-Up", "Follow-Up", "Consultation", "Lab Review", "ECG & Echo", "X-Ray Review", "Pre-Op Evaluation", "Post-Op Review", "Physiotherapy", "Other"]} />
        <FIn label="Priority"     value={f.priority}  onChange={v => upd("priority", v)}  opts={["Normal", "High", "Urgent"]} />
      </div>
      {doc && (
        <div style={{ padding: "12px 16px", background: C.tf, borderRadius: 12, marginBottom: 16, border: `1px solid ${C.bo}`, display: "flex", gap: 12, alignItems: "center" }}>
          <Av src={doc.img} name={doc.name} size={36} />
          <div style={{ fontSize: 12, color: C.navy }}><strong>{doc.name}</strong> · {doc.spec} · {doc.shift}</div>
          <Badge s={doc.status} />
        </div>
      )}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>Clinical Notes</label>
        <textarea value={f.notes} onChange={e => upd("notes", e.target.value)} rows={3} placeholder="Enter relevant clinical notes…" style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, resize: "vertical", fontFamily: "inherit", color: C.navy, lineHeight: 1.5, boxSizing: "border-box" }} />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel"             v="outline"  onClick={onClose} />
        <Btn ch="Create Appointment" v="primary"  onClick={submit} />
      </div>
    </div>
  );
}

export default function Appointments() {
  const { appts, setAppts, toast } = useC();
  const [search, setSrch] = useState("");
  const [tab, setTab] = useState("All");
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [page, setPg] = useState(1);
  const PER = 8;
  const tabs = ["All", "Confirmed", "Pending", "Cancelled"];
  const counts = Object.fromEntries(tabs.map(t => [t, t === "All" ? appts.length : appts.filter(a => a.status === t).length]));
  const filtered = appts.filter(a => (tab === "All" || a.status === tab) && [a.name, a.doctor, a.treatment].join(" ").toLowerCase().includes(search.toLowerCase()));
  const paged = filtered.slice((page - 1) * PER, page * PER);
  const del = (id) => { setAppts(p => p.filter(a => a.id !== id)); toast("Appointment removed.", "success"); setConfirm(null); setSel(null); };
  const updateStatus = (id, status) => { setAppts(p => p.map(a => a.id === id ? { ...a, status } : a)); toast(`Status updated to ${status}.`); setSel(prev => prev ? { ...prev, status } : null); };
  const save = (data) => { setAppts(p => [{ ...data, id: "a" + Date.now() }, ...p]); toast("Appointment created.", "success"); setShowAdd(false); };
  const PC = { Normal: C.sl, High: C.am, Urgent: C.re };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Appointments</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{appts.length} total appointments on record</p>
        </div>
        <Btn ch="+ New Appointment" v="primary" onClick={() => setShowAdd(true)} />
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {[["✅","Confirmed",counts.Confirmed,C.gr,C.gbg],["⏳","Pending",counts.Pending,C.am,C.abg],["❌","Cancelled",counts.Cancelled,C.re,C.rbg],["📊","All",counts.All,C.teal,C.tb]].map(([ic, l, v, c, bg]) => (
          <div key={l} onClick={() => setTab(l)} style={{ ...card, flex: 1, padding: "14px 16px", cursor: "pointer", border: `1.5px solid ${tab === l ? c : C.bo}`, transition: "all .2s" }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = C.shm} onMouseLeave={e => e.currentTarget.style.boxShadow = C.sh}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{ic}</div>
              <div><div style={{ fontWeight: 800, fontSize: 22, color: c, lineHeight: 1 }}>{v}</div><div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{l}</div></div>
            </div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search patient, doctor, treatment…" w={280} />
          <div style={{ display: "flex", background: C.tf, borderRadius: 12, padding: 4, gap: 2, border: `1px solid ${C.bo}` }}>
            {tabs.map(t => (
              <button key={t} onClick={() => { setTab(t); setPg(1); }} style={{ padding: "6px 14px", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12.5, fontFamily: "inherit", background: tab === t ? C.wh : "transparent", color: tab === t ? C.teal : C.mu, boxShadow: tab === t ? C.sh : "none", transition: "all .2s" }}>
                {t} <span style={{ fontSize: 11, marginLeft: 3, background: tab === t ? C.tb : C.bo, color: tab === t ? C.teal : C.mu, borderRadius: 20, padding: "1px 6px" }}>{counts[t]}</span>
              </button>
            ))}
          </div>
          <button style={{ marginLeft: "auto", padding: "8px 14px", borderRadius: 10, border: `1.5px solid ${C.bo}`, background: C.wh, cursor: "pointer", fontSize: 12, color: C.sl, fontWeight: 600, fontFamily: "inherit" }}>Export CSV ⬇</button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <TH cols={["Patient", "Date", "Time", "Doctor", "Treatment", "Priority", "Status", "Actions"]} />
            <tbody>
              {paged.map(a => (
                <tr key={a.id} style={{ borderBottom: `1px solid ${C.tf}`, transition: "background .14s", cursor: "pointer" }}
                  onClick={() => setSel(a)} onMouseEnter={e => e.currentTarget.style.background = C.ow} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 14px", fontWeight: 700, color: C.navy }}>{a.name}</td>
                  <td style={{ padding: "12px 14px", color: C.sl }}>{a.date}</td>
                  <td style={{ padding: "12px 14px", color: C.sl, fontWeight: 600 }}>{a.time}</td>
                  <td style={{ padding: "12px 14px", color: C.sl, fontSize: 12 }}>{a.doctor}</td>
                  <td style={{ padding: "12px 14px", color: C.sl }}>{a.treatment}</td>
                  <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, fontWeight: 700, color: PC[a.priority] || C.sl, background: a.priority === "Urgent" ? C.rbg : a.priority === "High" ? C.abg : "#eceff1", padding: "2px 8px", borderRadius: 20 }}>{a.priority}</span></td>
                  <td style={{ padding: "12px 14px" }}><Badge s={a.status} /></td>
                  <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Btn ch="View" v="ghost"  sz="sm" onClick={() => setSel(a)} />
                      <Btn ch="✕"   v="danger" sz="sm" onClick={() => setConfirm({ id: a.id, name: a.name })} />
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: C.mu }}>No appointments found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>
      {sel && (
        <Modal title="Appointment Details" sub={`ID: ${sel.id}`} onClose={() => setSel(null)} width={660}>
          <ApptDetail appt={sel} onClose={() => setSel(null)} onUpdateStatus={updateStatus} onDelete={(id) => setConfirm({ id, name: sel.name })} />
        </Modal>
      )}
      {showAdd && (
        <Modal title="New Appointment" onClose={() => setShowAdd(false)} width={620}>
          <ApptForm onSave={save} onClose={() => setShowAdd(false)} />
        </Modal>
      )}
      {confirm && <Confirm title="Delete Appointment" msg={`Remove appointment for ${confirm.name}? This cannot be undone.`} onOk={() => del(confirm.id)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
