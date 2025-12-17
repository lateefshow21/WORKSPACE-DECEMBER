import { useState } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Badge, Btn, Srch, Modal, IF, TH, Av, FIn } from "../components";

function DocDetail({ doc, onEdit, onToggle, onClose }) {
  const { appts } = useC();
  const da = appts.filter(a => a.doctorId === doc.id).slice(0, 4);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <div>
      <div style={{ display: "flex", gap: 20, alignItems: "flex-start", marginBottom: 24 }}>
        <div style={{ position: "relative" }}>
          <Av src={doc.img} name={doc.name} size={88} />
          <span style={{ position: "absolute", bottom: 4, right: 4, width: 16, height: 16, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "3px solid white" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 20, color: C.navy, marginBottom: 3 }}>{doc.name}</div>
          <div style={{ color: C.teal, fontWeight: 700, marginBottom: 8 }}>{doc.spec} · {doc.dept}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <Badge s={doc.status} sz="md" />
            <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: C.tb, color: C.teal }}>{doc.exp} yrs exp.</span>
            <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#fff8e6", color: C.am }}>⭐ {doc.rating}/5</span>
          </div>
          <div style={{ fontSize: 12, color: C.mu }}>{doc.email} · {doc.phone}</div>
        </div>
      </div>
      <div style={{ background: C.tf, borderRadius: 14, padding: "14px 18px", marginBottom: 20, border: `1px solid ${C.bo}` }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 8 }}>About</div>
        <div style={{ fontSize: 13, color: C.navy, lineHeight: 1.7 }}>{doc.bio}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
        {[["Patients", doc.pts, "👥"], ["Experience", doc.exp + " yrs", "🏅"], ["Rating", `${doc.rating}/5`, "⭐"]].map(([l, v, ic]) => (
          <div key={l} style={{ background: C.tf, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.bo}`, textAlign: "center" }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{ic}</div>
            <div style={{ fontWeight: 800, fontSize: 18, color: C.navy }}>{v}</div>
            <div style={{ fontSize: 11, color: C.mu }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 10 }}>Weekly Schedule</div>
        <div style={{ display: "flex", gap: 6 }}>
          {days.map(d => {
            const on = doc.sch?.[d];
            return (
              <div key={d} style={{ flex: 1, textAlign: "center", padding: "8px 4px", borderRadius: 10, background: on ? C.teal : C.tf, border: `1px solid ${on ? C.teal : C.bo}` }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: on ? "#fff" : C.mu, marginBottom: 2 }}>{d}</div>
                <div style={{ fontSize: 11, color: on ? "rgba(255,255,255,.85)" : C.gh }}>{on ? doc.shift : "Off"}</div>
              </div>
            );
          })}
        </div>
      </div>
      {da.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 10 }}>Upcoming Appointments</div>
          {da.map(a => (
            <div key={a.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 11, border: `1px solid ${C.bo}`, marginBottom: 8, background: C.ow }}>
              <span style={{ fontSize: 18 }}>📅</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 12.5, color: C.navy }}>{a.name}</div>
                <div style={{ fontSize: 11, color: C.mu }}>{a.date} at {a.time} · {a.treatment}</div>
              </div>
              <Badge s={a.status} />
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Close"                                               v="outline"  onClick={onClose} />
        <Btn ch={doc.status === "Available" ? "Mark Unavailable" : "Mark Available"} v="ghost"   onClick={onToggle} />
        <Btn ch="Edit Profile"                                        v="primary"  onClick={onEdit} />
      </div>
    </div>
  );
}

function DocForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({ name: "", spec: "General Medicine", dept: "General Medicine", shift: "09:00–17:00", status: "Available", phone: "", email: "", exp: 0, rating: 4.5, bio: "", img: "", ...initial });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name"        value={f.name}            onChange={v => upd("name", v)}    req />
        <FIn label="Specialty"        value={f.spec}            onChange={v => upd("spec", v)}    opts={["General Medicine","Orthopedics","Cardiology","Pediatrics","Dermatology","Neurology","Ophthalmology","Oncology","Emergency"]} />
        <FIn label="Department"       value={f.dept}            onChange={v => upd("dept", v)} />
        <FIn label="Shift"            value={f.shift}           onChange={v => upd("shift", v)}   placeholder="e.g. 09:00–17:00" />
        <FIn label="Phone"            value={f.phone}           onChange={v => upd("phone", v)} />
        <FIn label="Email"            value={f.email}           onChange={v => upd("email", v)}   type="email" />
        <FIn label="Experience (yrs)" value={String(f.exp)}     onChange={v => upd("exp", Number(v))} type="number" />
        <FIn label="Rating"           value={String(f.rating)}  onChange={v => upd("rating", Number(v))} type="number" helper="Out of 5.0" />
        <FIn label="Status"           value={f.status}          onChange={v => upd("status", v)}  opts={["Available","Unavailable"]} />
        <FIn label="Photo URL"        value={f.img || ""}       onChange={v => upd("img", v)}     placeholder="https://…" />
      </div>
      <FIn label="Bio" value={f.bio || ""} onChange={v => upd("bio", v)} ta placeholder="Professional biography…" />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}` }}>
        <Btn ch="Cancel"                                      v="outline"  onClick={onClose} />
        <Btn ch={initial?.id ? "Save Changes" : "Add Doctor"} v="primary"  onClick={() => onSave(f)} />
      </div>
    </div>
  );
}

export default function Doctors() {
  const { docs, setDocs, toast } = useC();
  const [search, setSrch] = useState("");
  const [sel, setSel] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editDoc, setEditDoc] = useState(null);
  const [view, setView] = useState("grid");
  const filtered = docs.filter(d => [d.name, d.spec, d.dept].join(" ").toLowerCase().includes(search.toLowerCase()));
  const save = (data) => {
    if (data.id) { setDocs(p => p.map(d => d.id === data.id ? data : d)); toast("Doctor updated.", "success"); }
    else { setDocs(p => [{ ...data, id: "d" + Date.now() }, ...p]); toast("Doctor added.", "success"); }
    setShowForm(false); setEditDoc(null);
  };
  const toggleStatus = (id) => {
    setDocs(p => p.map(d => d.id === id ? { ...d, status: d.status === "Available" ? "Unavailable" : "Available" } : d));
    toast("Status updated.", "success");
    setSel(prev => prev ? { ...prev, status: prev.status === "Available" ? "Unavailable" : "Available" } : null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Doctors</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{docs.filter(d => d.status === "Available").length} of {docs.length} available today</p>
        </div>
        <Btn ch="+ Add Doctor" v="primary" onClick={() => { setEditDoc(null); setShowForm(true); }} />
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <Srch val={search} set={setSrch} ph="Search by name, specialty, department…" w={300} />
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {[["grid","⊞"],["list","☰"]].map(([v, ic]) => (
            <button key={v} onClick={() => setView(v)} style={{ width: 38, height: 38, borderRadius: 10, border: `1.5px solid ${view === v ? C.teal : C.bo}`, background: view === v ? C.teal : C.wh, color: view === v ? "#fff" : C.sl, cursor: "pointer", fontSize: 17, fontFamily: "inherit" }}>{ic}</button>
          ))}
        </div>
      </div>
      {view === "grid" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 16 }}>
          {filtered.map(doc => (
            <div key={doc.id} onClick={() => setSel(doc)} style={{ ...card, cursor: "pointer", transition: "all .22s", position: "relative" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.sh; }}>
              <div style={{ position: "absolute", top: 16, right: 16 }}>
                <span style={{ width: 11, height: 11, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, display: "inline-block", boxShadow: `0 0 0 3px ${doc.status === "Available" ? C.gbg : C.rbg}` }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: 8 }}>
                <Av src={doc.img} name={doc.name} size={76} />
                <div style={{ fontWeight: 800, fontSize: 15, color: C.navy, marginBottom: 3, marginTop: 14 }}>{doc.name}</div>
                <div style={{ fontSize: 12, color: C.teal, fontWeight: 700, marginBottom: 10 }}>{doc.spec}</div>
                <div style={{ display: "flex", gap: 16, fontSize: 12, color: C.mu, marginBottom: 14 }}>
                  <span>👥 {doc.pts}</span><span>🏅 {doc.exp}y</span><span>⭐ {doc.rating}</span>
                </div>
                <Badge s={doc.status} />
                <div style={{ display: "flex", gap: 8, marginTop: 14, width: "100%" }}>
                  <Btn ch="View" v="ghost"   sz="sm" onClick={e => { e.stopPropagation(); setSel(doc); }} style={{ flex: 1 }} />
                  <Btn ch="Edit" v="outline" sz="sm" onClick={e => { e.stopPropagation(); setEditDoc(doc); setShowForm(true); }} style={{ flex: 1 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={card}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <TH cols={["Doctor", "Specialty", "Dept", "Shift", "Patients", "Exp.", "Rating", "Status", ""]} />
              <tbody>
                {filtered.map(doc => (
                  <tr key={doc.id} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .14s" }}
                    onClick={() => setSel(doc)} onMouseEnter={e => e.currentTarget.style.background = C.ow} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "11px 14px" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Av src={doc.img} name={doc.name} size={38} /><div><div style={{ fontWeight: 700, color: C.navy }}>{doc.name}</div><div style={{ fontSize: 11, color: C.mu }}>{doc.email}</div></div></div></td>
                    <td style={{ padding: "11px 14px", color: C.teal, fontWeight: 700, fontSize: 12 }}>{doc.spec}</td>
                    <td style={{ padding: "11px 14px", color: C.sl, fontSize: 12 }}>{doc.dept}</td>
                    <td style={{ padding: "11px 14px", color: C.sl, fontSize: 12 }}>{doc.shift}</td>
                    <td style={{ padding: "11px 14px", color: C.sl }}>{doc.pts}</td>
                    <td style={{ padding: "11px 14px", color: C.sl }}>{doc.exp}y</td>
                    <td style={{ padding: "11px 14px", color: C.sl }}>⭐ {doc.rating}</td>
                    <td style={{ padding: "11px 14px" }}><Badge s={doc.status} /></td>
                    <td style={{ padding: "11px 14px" }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Btn ch="Edit" v="ghost"   sz="sm" onClick={() => { setEditDoc(doc); setShowForm(true); }} />
                        <Btn ch={doc.status === "Available" ? "Off" : "On"} v="outline" sz="sm" onClick={() => toggleStatus(doc.id)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {sel && (
        <Modal title="Doctor Profile" sub={sel.spec} onClose={() => setSel(null)} width={660}>
          <DocDetail doc={sel} onEdit={() => { setEditDoc(sel); setShowForm(true); setSel(null); }} onToggle={() => toggleStatus(sel.id)} onClose={() => setSel(null)} />
        </Modal>
      )}
      {showForm && (
        <Modal title={editDoc ? "Edit Doctor" : "Add Doctor"} onClose={() => { setShowForm(false); setEditDoc(null); }} width={680}>
          <DocForm initial={editDoc || {}} onSave={save} onClose={() => { setShowForm(false); setEditDoc(null); }} />
        </Modal>
      )}
    </div>
  );
}
