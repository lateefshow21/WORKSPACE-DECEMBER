import { useState } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, Confirm, IF, Pager, TH, Av, FIn } from "../components";

function PatDetail({ pat: p, activeTab, setActiveTab, onEdit, onDischarge, onClose }) {
  const { appts } = useC();
  const ptAppts = appts.filter(a => a.patientId === p.id);
  const tabs = ["profile", "clinical", "appointments", "notes"];
  return (
    <div>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", paddingBottom: 20, borderBottom: `1px solid ${C.bo}`, marginBottom: 20 }}>
        <Av src={p.img} name={p.name} size={72} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 19, color: C.navy, marginBottom: 4 }}>{p.name}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <Badge s={p.status} sz="md" />
            <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.tb, color: C.teal }}>{p.blood} Blood</span>
            <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.ow, color: C.sl }}>{p.gender} · {p.age} yrs</span>
          </div>
          <div style={{ fontSize: 12, color: C.mu }}>{p.email} · {p.phone}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Btn ch="Edit" v="outline" sz="sm" onClick={onEdit} />
          {p.status !== "Discharged" && <Btn ch="Discharge" v="amber" sz="sm" onClick={onDischarge} />}
        </div>
      </div>
      <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: `1px solid ${C.bo}` }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{ padding: "9px 18px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: "inherit", background: "transparent", color: activeTab === t ? C.teal : C.mu, borderBottom: activeTab === t ? `2.5px solid ${C.teal}` : "2.5px solid transparent", transition: "all .2s", textTransform: "capitalize" }}>{t}</button>
        ))}
      </div>
      {activeTab === "profile" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
          <IF label="Date of Birth"      value={p.dob} />       <IF label="Admitted"         value={p.admitted} />
          <IF label="Ward"               value={p.ward} />      <IF label="Room"             value={p.room} />
          <IF label="Attending Doctor"   value={p.doctor} />    <IF label="Diagnosis"        value={p.diagnosis} />
          <IF label="Height"             value={p.height} />    <IF label="Weight"           value={p.weight} />
          <IF label="Allergies"          value={<span style={{ color: C.re, fontWeight: 600 }}>{p.allergies || "None"}</span>} />
        </div>
      )}
      {activeTab === "clinical" && (
        <div>
          <div style={{ background: C.tf, borderRadius: 12, padding: "14px 16px", marginBottom: 16, border: `1px solid ${C.bo}` }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 8 }}>Clinical Notes</div>
            <div style={{ fontSize: 13, color: C.navy, lineHeight: 1.7 }}>{p.notes || "No clinical notes recorded."}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[["Blood Pressure","120/80 mmHg","💓"],["Heart Rate","78 bpm","❤️"],["Temperature","36.7°C","🌡️"],["O2 Saturation","98%","🫁"],["Weight",p.weight||"—","⚖️"],["Height",p.height||"—","📏"]].map(([l, v, ic]) => (
              <div key={l} style={{ background: C.tf, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.bo}` }}>
                <div style={{ fontSize: 18, marginBottom: 5 }}>{ic}</div>
                <div style={{ fontWeight: 700, fontSize: 16, color: C.navy, marginBottom: 2 }}>{v}</div>
                <div style={{ fontSize: 11, color: C.mu }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === "appointments" && (
        <div>
          {ptAppts.length === 0
            ? <div style={{ textAlign: "center", padding: 30, color: C.mu }}>No appointments for this patient.</div>
            : ptAppts.map(a => (
              <div key={a.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.bo}`, marginBottom: 10, alignItems: "center" }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: C.tb, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📅</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{a.treatment}</div>
                  <div style={{ fontSize: 12, color: C.mu }}>{a.date} at {a.time} · {a.doctor}</div>
                </div>
                <Badge s={a.status} />
              </div>
            ))}
        </div>
      )}
      {activeTab === "notes" && (
        <div>
          <textarea defaultValue={p.notes} rows={6} placeholder="Add clinical notes…" style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, fontFamily: "inherit", color: C.navy, lineHeight: 1.6, boxSizing: "border-box", resize: "vertical" }} />
          <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}><Btn ch="Save Notes" v="primary" sz="sm" /></div>
        </div>
      )}
    </div>
  );
}

function PatForm({ initial, docs, onSave, onClose }) {
  const [f, setF] = useState({ name: "", dob: "", gender: "Female", blood: "A+", phone: "", email: "", ward: "", room: "", doctorId: "", diagnosis: "", allergies: "", height: "", weight: "", notes: "", status: "Admitted", ...initial });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const doc = docs.find(d => d.id === f.doctorId);
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name"   value={f.name}      onChange={v => upd("name", v)}      req />
        <FIn label="DOB"         value={f.dob}       onChange={v => upd("dob", v)}       type="date" />
        <FIn label="Gender"      value={f.gender}    onChange={v => upd("gender", v)}    opts={["Female", "Male", "Other"]} />
        <FIn label="Blood Type"  value={f.blood}     onChange={v => upd("blood", v)}     opts={["A+","A-","B+","B-","AB+","AB-","O+","O-"]} />
        <FIn label="Phone"       value={f.phone}     onChange={v => upd("phone", v)} />
        <FIn label="Email"       value={f.email}     onChange={v => upd("email", v)}     type="email" />
        <FIn label="Ward"        value={f.ward}      onChange={v => upd("ward", v)}      opts={["","Ward A","Ward B","Ward C","Ward D","ICU","—"]} />
        <FIn label="Room"        value={f.room}      onChange={v => upd("room", v)}      placeholder="e.g. B-204" />
        <FIn label="Doctor"      value={f.doctorId}  onChange={v => upd("doctorId", v)}  opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Status"      value={f.status}    onChange={v => upd("status", v)}    opts={["Admitted","Recovering","Critical","Outpatient","Surgery","Discharged"]} />
        <FIn label="Height"      value={f.height}    onChange={v => upd("height", v)}    placeholder="e.g. 170cm" />
        <FIn label="Weight"      value={f.weight}    onChange={v => upd("weight", v)}    placeholder="e.g. 70kg" />
      </div>
      <FIn label="Diagnosis"  value={f.diagnosis}  onChange={v => upd("diagnosis", v)} />
      <FIn label="Allergies"  value={f.allergies}  onChange={v => upd("allergies", v)}  placeholder="Known allergies or None" />
      <FIn label="Notes"      value={f.notes}      onChange={v => upd("notes", v)}      ta placeholder="Clinical notes…" />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel"                           v="outline"  onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Add Patient"} v="primary" onClick={() => onSave({ ...f, doctor: doc?.name || "" })} />
      </div>
    </div>
  );
}

export default function Patients() {
  const { pats, setPats, docs, toast } = useC();
  const [search, setSrch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sel, setSel] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [page, setPg] = useState(1);
  const PER = 8;
  const statuses = ["All", "Admitted", "Recovering", "Critical", "Outpatient", "Discharged", "Surgery"];
  const filtered = pats.filter(p => (filter === "All" || p.status === filter) && [p.name, p.diagnosis, p.doctor, p.ward].join(" ").toLowerCase().includes(search.toLowerCase()));
  const paged = filtered.slice((page - 1) * PER, page * PER);
  const save = (data) => {
    if (data.id) { setPats(p => p.map(x => x.id === data.id ? data : x)); toast("Patient updated.", "success"); }
    else { setPats(p => [{ ...data, id: "p" + Date.now() }, ...p]); toast("Patient added.", "success"); }
    setShowAdd(false); setSel(null);
  };
  const discharge = (id) => { setPats(p => p.map(x => x.id === id ? { ...x, status: "Discharged", ward: "—", room: "—" } : x)); toast("Patient discharged.", "success"); setConfirm(null); setSel(null); };
  const ss = [["Total", pats.length, C.navy, "📊"], ["Admitted", pats.filter(p => ["Admitted","Surgery","Critical"].includes(p.status)).length, C.bl, "🏥"], ["Recovering", pats.filter(p => p.status === "Recovering").length, C.gr, "💚"], ["Critical", pats.filter(p => p.status === "Critical").length, C.re, "🚨"]];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Patients</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{pats.length} patients on record</p>
        </div>
        <Btn ch="+ Add Patient" v="primary" onClick={() => setShowAdd(true)} />
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {ss.map(([l, v, c, ic]) => (
          <div key={l} style={{ ...card, flex: 1, padding: "16px 18px", borderTop: `4px solid ${c}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 22 }}>{ic}</span>
              <div><div style={{ fontWeight: 800, fontSize: 24, color: c, lineHeight: 1 }}>{v}</div><div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{l}</div></div>
            </div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
          <Srch val={search} set={v => { setSrch(v); setPg(1); }} ph="Search name, diagnosis, doctor…" w={280} />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {statuses.map(s => (
              <button key={s} onClick={() => { setFilter(s); setPg(1); }} style={{ padding: "6px 14px", borderRadius: 20, border: `1.5px solid ${filter === s ? C.teal : C.bo}`, background: filter === s ? C.teal : C.wh, color: filter === s ? "#fff" : C.sl, fontWeight: 600, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>{s}</button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <TH cols={["Patient", "ID", "DOB / Age", "Gender", "Blood", "Room / Ward", "Doctor", "Diagnosis", "Status", ""]} />
            <tbody>
              {paged.map(p => (
                <tr key={p.id} onClick={() => { setSel(p); setActiveTab("profile"); }} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .14s" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.ow} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 14px" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Av src={p.img} name={p.name} size={36} /><div><div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{p.name}</div><div style={{ fontSize: 11, color: C.mu }}>{p.email}</div></div></div></td>
                  <td style={{ padding: "12px 14px", color: C.mu, fontWeight: 600 }}>#{p.id.slice(1).padStart(4, "0")}</td>
                  <td style={{ padding: "12px 14px", color: C.sl }}>{p.dob}<br /><span style={{ fontSize: 11, color: C.mu }}>{p.age} yrs</span></td>
                  <td style={{ padding: "12px 14px", color: C.sl }}>{p.gender}</td>
                  <td style={{ padding: "12px 14px" }}><span style={{ background: C.tb, color: C.teal, padding: "3px 9px", borderRadius: 8, fontWeight: 800, fontSize: 12 }}>{p.blood}</span></td>
                  <td style={{ padding: "12px 14px", color: C.sl, fontSize: 12 }}>{p.room}<br /><span style={{ color: C.mu, fontSize: 11 }}>{p.ward}</span></td>
                  <td style={{ padding: "12px 14px", color: C.sl, fontSize: 12 }}>{p.doctor}</td>
                  <td style={{ padding: "12px 14px", color: C.sl, fontSize: 12, maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.diagnosis}</td>
                  <td style={{ padding: "12px 14px" }}><Badge s={p.status} /></td>
                  <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}><Btn ch="View" v="ghost" sz="sm" onClick={() => { setSel(p); setActiveTab("profile"); }} /></td>
                </tr>
              ))}
              {paged.length === 0 && <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: C.mu }}>No patients found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pager page={page} total={filtered.length} per={PER} set={setPg} />
      </div>
      {sel && (
        <Modal title="Patient Profile" sub={`Patient ID #${sel.id.slice(1).padStart(4, "0")}`} onClose={() => setSel(null)} width={720}>
          <PatDetail pat={sel} activeTab={activeTab} setActiveTab={setActiveTab} onEdit={() => setShowAdd(true)} onDischarge={() => setConfirm({ type: "discharge", id: sel.id, name: sel.name })} onClose={() => setSel(null)} />
        </Modal>
      )}
      {showAdd && (
        <Modal title={sel ? "Edit Patient" : "Add Patient"} onClose={() => setShowAdd(false)} width={680}>
          <PatForm initial={sel || {}} docs={docs} onSave={save} onClose={() => setShowAdd(false)} />
        </Modal>
      )}
      {confirm && confirm.type === "discharge" && (
        <Confirm title="Discharge Patient" msg={`Discharge ${confirm.name}? This will update their status and clear their ward assignment.`} onOk={() => discharge(confirm.id)} onCancel={() => setConfirm(null)} v="amber" />
      )}
    </div>
  );
}
