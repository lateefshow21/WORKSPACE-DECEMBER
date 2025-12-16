import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { C, card, cardSm } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, RiskBadge, Tabs, Empty, SH, AlertBanner } from "../components/ui";

const STATUS_OPTS = ["All", "Admitted", "Critical", "Recovering", "Surgery", "Outpatient", "Discharged"];
const DEPT_ICONS = { "General Medicine": "🩺", "Cardiology": "❤️", "Orthopedics": "🦴", "Pediatrics": "👶", "Dermatology": "🔬", "Neurology": "🧠", "Oncology": "🎗️", "Emergency": "🚨", "Ophthalmology": "👁️", "General Surgery": "🔪", "Psychiatry": "🧘", "Obstetrics": "🤰" };
const BLOOD_COLORS = { "A+": C.re, "A-": C.rl, "B+": C.or, "B-": "#e65100", "AB+": C.pu, "AB-": C.pl, "O+": C.teal, "O-": C.td };

function VitalsChart({ vitals }) {
  if (!vitals || vitals.length < 2) return <div style={{ textAlign: "center", padding: 20, color: C.mu, fontSize: 13 }}>Not enough data</div>;
  const data = vitals.map(v => ({
    date: v.date?.slice(5),
    HR: v.hr, O2: v.o2, RR: v.rr,
    SBP: v.bp ? parseInt(v.bp.split("/")[0]) : null,
    DBP: v.bp ? parseInt(v.bp.split("/")[1]) : null,
    Temp: v.temp ? parseFloat(v.temp) * 10 : null,
  }));
  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={data} margin={{ left: -20, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: `1px solid ${C.bo}` }} />
        <Line type="monotone" dataKey="HR" stroke={C.re} strokeWidth={2} dot={{ r: 3 }} name="Heart Rate" />
        <Line type="monotone" dataKey="SBP" stroke={C.bl} strokeWidth={2} dot={{ r: 3 }} name="SBP" />
        <Line type="monotone" dataKey="O2" stroke={C.teal} strokeWidth={2} dot={{ r: 3 }} name="SpO₂" />
      </LineChart>
    </ResponsiveContainer>
  );
}

function PatientDetail({ pat, onClose, onEdit, onDelete, toast, navigate, nurses, docs, labOrders, nurseTasks }) {
  const [tab, setTab] = useState("overview");
  const assignedNurse = nurses?.find(n => n.id === pat.nurseId);
  const assignedDoc = docs?.find(d => d.id === pat.doctorId);
  const patLabs = labOrders?.filter(l => l.patientId === pat.id) || [];
  const patTasks = nurseTasks?.filter(t => t.patientId === pat.id) || [];
  const latestV = pat.vitals?.[pat.vitals.length - 1];

  const TABS = [
    { id: "overview", label: "Overview", icon: "📋" },
    { id: "vitals", label: "Vitals", icon: "📈", count: pat.vitals?.length },
    { id: "labs", label: "Labs", icon: "🧪", count: pat.labs?.length },
    { id: "meds", label: "Medications", icon: "💊", count: pat.prescriptions?.length },
    { id: "timeline", label: "Timeline", icon: "📅", count: pat.timeline?.length },
    { id: "tasks", label: "Nursing Tasks", icon: "🩹", count: patTasks.length },
  ];

  return (
    <Modal title={pat.name} sub={`${pat.diagnosis} · ${pat.room} · ${pat.dept}`} onClose={onClose} width={820}>
      {/* Header banner */}
      <div style={{ background: `linear-gradient(135deg, ${C.navy}08, ${C.tb})`, borderRadius: 16, padding: "16px 20px", marginBottom: 20, border: `1px solid ${C.bo}`, display: "flex", gap: 18, alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <Av src={pat.img} name={pat.name} size={68} />
          {pat.status === "Critical" && <span style={{ position: "absolute", top: -4, right: -4, fontSize: 16 }}>🚨</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontWeight: 900, fontSize: 18, color: C.navy }}>{pat.name}</span>
            <Badge s={pat.status} sz="md" />
            <RiskBadge level={pat.riskScore} />
            {pat.riskScore === "Critical" || pat.riskScore === "High" ? <span style={{ fontSize: 11, color: C.am, fontWeight: 700 }}>⚠️ High Readmission Risk</span> : null}
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {[
              { l: "Age / Gender", v: `${pat.age} · ${pat.gender}` },
              { l: "Blood Type", v: pat.blood },
              { l: "Ward / Room", v: `${pat.ward} · ${pat.room}` },
              { l: "Admitted", v: pat.admitted },
              { l: "Allergy", v: pat.allergies },
              { l: "Insurance", v: pat.insurance?.provider || "None" },
            ].map(f => (
              <div key={f.l}>
                <div style={{ fontSize: 10, color: C.mu, fontWeight: 700, textTransform: "uppercase" }}>{f.l}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: f.l === "Blood Type" ? (BLOOD_COLORS[f.v] || C.navy) : C.navy }}>{f.v || "—"}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={() => { onClose(); onEdit(pat); }} />
          <Btn ch="🗑️ Delete" v="danger" sz="sm" onClick={() => onDelete(pat.id)} />
        </div>
      </div>

      {/* Latest vitals strip */}
      {latestV && (
        <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
          {[
            { l: "Heart Rate", v: `${latestV.hr} bpm`, c: latestV.hr > 100 ? C.re : C.gr, icon: "💓" },
            { l: "Blood Pressure", v: latestV.bp, c: parseInt(latestV.bp) > 140 ? C.re : C.gr, icon: "🩸" },
            { l: "Temperature", v: `${latestV.temp}°C`, c: latestV.temp > 38 ? C.re : C.gr, icon: "🌡️" },
            { l: "SpO₂", v: `${latestV.o2}%`, c: latestV.o2 < 95 ? C.re : C.gr, icon: "🫁" },
            { l: "Resp. Rate", v: `${latestV.rr}/min`, c: latestV.rr > 20 ? C.am : C.gr, icon: "💨" },
          ].map(v => (
            <div key={v.l} style={{ flex: 1, minWidth: 100, padding: "10px 14px", borderRadius: 12, background: `${v.c}10`, border: `1px solid ${v.c}30`, textAlign: "center" }}>
              <div style={{ fontSize: 16, marginBottom: 4 }}>{v.icon}</div>
              <div style={{ fontWeight: 800, fontSize: 15, color: v.c }}>{v.v}</div>
              <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{v.l}</div>
            </div>
          ))}
        </div>
      )}

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {/* Overview */}
      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 10 }}>Clinical Information</div>
            {[
              { l: "Primary Diagnosis", v: pat.primaryDiagnoses?.join(", ") },
              { l: "Notes", v: pat.notes },
              { l: "Allergies", v: pat.allergies },
              { l: "Smoking Status", v: pat.smokingStatus },
              { l: "BMI", v: `${pat.bmi} (${pat.weight}, ${pat.height})` },
              { l: "Occupation", v: pat.occupation },
            ].map(f => <IF key={f.l} label={f.l} value={f.v} />)}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 10 }}>Care Team</div>
            {assignedDoc && (
              <div onClick={() => { onClose(); navigate("/doctors"); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}`, cursor: "pointer", marginBottom: 10, transition: "all .15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.tb; e.currentTarget.style.borderColor = C.tl; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.tf; e.currentTarget.style.borderColor = C.bo; }}>
                <Av src={assignedDoc.img} name={assignedDoc.name} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{assignedDoc.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{assignedDoc.spec} · {assignedDoc.dept}</div>
                </div>
                <Badge s={assignedDoc.status} />
              </div>
            )}
            {assignedNurse && (
              <div onClick={() => { onClose(); navigate("/nurses"); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}`, cursor: "pointer", marginBottom: 10, transition: "all .15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                <Av src={assignedNurse.img} name={assignedNurse.name} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{assignedNurse.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{assignedNurse.grade} · {assignedNurse.ward}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 10, background: C.tb, color: C.teal }}>🩹 Nurse</span>
              </div>
            )}
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 8, marginTop: 12 }}>Insurance & Contact</div>
            {[
              { l: "Insurance Provider", v: pat.insurance?.provider },
              { l: "Policy Number", v: pat.insurance?.policyNo },
              { l: "Coverage", v: pat.insurance?.coverage },
              { l: "Emergency Contact", v: pat.emergencyContact },
              { l: "Expected Discharge", v: pat.dischargeDate || "TBD" },
            ].map(f => <IF key={f.l} label={f.l} value={f.v} />)}
          </div>
        </div>
      )}

      {/* Vitals tab */}
      {tab === "vitals" && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: C.mu, marginBottom: 12, fontWeight: 600 }}>Trend — Heart Rate, Systolic BP, SpO₂</div>
            <VitalsChart vitals={pat.vitals} />
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["Date", "Heart Rate", "Blood Pressure", "Temp (°C)", "SpO₂", "Resp. Rate"]} />
              <tbody>
                {[...(pat.vitals || [])].reverse().map((v, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.tf}` }}>
                    <td style={{ padding: "10px 14px", fontSize: 12, fontWeight: 600, color: C.navy }}>{v.date}</td>
                    <td style={{ padding: "10px 14px" }}><span style={{ fontWeight: 700, color: v.hr > 100 ? C.re : v.hr < 60 ? C.am : C.gr }}>{v.hr} bpm</span></td>
                    <td style={{ padding: "10px 14px" }}><span style={{ fontWeight: 700, color: parseInt(v.bp) > 140 ? C.re : C.navy }}>{v.bp}</span></td>
                    <td style={{ padding: "10px 14px" }}><span style={{ fontWeight: 700, color: v.temp > 38 ? C.re : C.navy }}>{v.temp}°C</span></td>
                    <td style={{ padding: "10px 14px" }}><span style={{ fontWeight: 700, color: v.o2 < 95 ? C.re : C.gr }}>{v.o2}%</span></td>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: v.rr > 20 ? C.am : C.navy }}>{v.rr}/min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Labs tab */}
      {tab === "labs" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Pending lab orders */}
          {patLabs.length > 0 && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 8 }}>Lab Orders</div>
              {patLabs.map(l => (
                <div key={l.id} style={{ padding: "10px 14px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}`, marginBottom: 8, display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 18 }}>🧪</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{l.test}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{l.orderedDate} · {l.specimenType} · Ordered by {l.doctor}</div>
                  </div>
                  <Badge s={l.status} />
                  {l.priority === "STAT" && <Badge s="STAT" />}
                </div>
              ))}
            </div>
          )}
          {(pat.labs || []).map((lab, i) => (
            <div key={i} style={{ borderRadius: 14, border: `1px solid ${lab.status === "Abnormal" ? "#fca5a5" : C.bo}`, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", background: lab.status === "Abnormal" ? "#fff5f5" : C.tf, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>{lab.test}</span>
                  <span style={{ fontSize: 11, color: C.mu, marginLeft: 10 }}>{lab.date}</span>
                </div>
                <Badge s={lab.status} />
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <TH cols={["Test", "Result", "Unit", "Reference", "Flag"]} />
                <tbody>
                  {lab.results?.map((r, j) => (
                    <tr key={j} style={{ borderBottom: `1px solid ${C.tf}`, background: r.flag ? (r.flag === "CRITICAL" ? "#fff0f0" : "#fff9f0") : "transparent" }}>
                      <td style={{ padding: "9px 14px", fontSize: 12, fontWeight: 600, color: C.navy }}>{r.name}</td>
                      <td style={{ padding: "9px 14px", fontWeight: 800, fontSize: 13, color: r.flag === "CRITICAL" ? C.re : r.flag ? C.am : C.gr }}>{r.value}</td>
                      <td style={{ padding: "9px 14px", fontSize: 12, color: C.mu }}>{r.unit}</td>
                      <td style={{ padding: "9px 14px", fontSize: 12, color: C.sl }}>{r.ref}</td>
                      <td style={{ padding: "9px 14px" }}>{r.flag && <Badge s={r.flag} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          {(!pat.labs || pat.labs.length === 0) && patLabs.length === 0 && <Empty icon="🧪" title="No lab results" sub="Lab results will appear here when ordered" />}
        </div>
      )}

      {/* Medications tab */}
      {tab === "meds" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {(pat.prescriptions || []).map((rx, i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: 14, background: rx.status === "Active" ? "linear-gradient(135deg,#f0fdfb,#e0f7fa)" : C.tf, border: `1px solid ${rx.status === "Active" ? C.tl : C.bo}`, borderLeft: `4px solid ${rx.status === "Active" ? C.teal : C.gh}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: C.navy }}>{rx.drug}</span>
                  <Badge s={rx.status} />
                </div>
                <div style={{ fontSize: 12, color: C.sl, marginBottom: 3 }}>💊 {rx.dose} · {rx.route}</div>
                <div style={{ fontSize: 12, color: C.mu }}>⏰ {rx.frequency}</div>
                <div style={{ fontSize: 11, color: C.gh, marginTop: 4 }}>Prescribed by {rx.prescribedBy}</div>
              </div>
            ))}
          </div>
          {(!pat.prescriptions || pat.prescriptions.length === 0) && <Empty icon="💊" title="No prescriptions" sub="Medications will appear here when prescribed" />}
        </div>
      )}

      {/* Timeline */}
      {tab === "timeline" && (
        <div style={{ position: "relative", paddingLeft: 24 }}>
          <div style={{ position: "absolute", left: 8, top: 0, bottom: 0, width: 2, background: C.bo }} />
          {(pat.timeline || []).map((t, i) => (
            <div key={i} style={{ marginBottom: 20, position: "relative" }}>
              <div style={{ position: "absolute", left: -20, top: 4, width: 12, height: 12, borderRadius: "50%", background: t.type === "admission" ? C.teal : t.type === "discharge" ? C.gr : C.am, border: "2px solid white", boxShadow: C.shc }} />
              <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, marginBottom: 3 }}>{t.date}</div>
              <div style={{ fontSize: 13, color: C.navy, fontWeight: t.type === "admission" ? 700 : 500 }}>{t.event}</div>
              <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: t.type === "admission" ? C.tb : t.type === "discharge" ? C.gbg : C.abg, color: t.type === "admission" ? C.teal : t.type === "discharge" ? C.gr : C.am, marginTop: 4, display: "inline-block" }}>
                {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
              </span>
            </div>
          ))}
          {(!pat.timeline || pat.timeline.length === 0) && <Empty icon="📅" title="No timeline events" />}
        </div>
      )}

      {/* Nursing tasks */}
      {tab === "tasks" && (
        <div>
          {patTasks.length > 0 ? patTasks.map(t => (
            <div key={t.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, background: t.status === "Completed" ? C.gbg : t.priority === "Urgent" ? "#fff9f0" : C.tf, border: `1px solid ${t.status === "Completed" ? C.tl : t.priority === "Urgent" ? C.al + "60" : C.bo}`, marginBottom: 8 }}>
              <span style={{ fontSize: 20 }}>{t.status === "Completed" ? "✅" : t.priority === "Urgent" ? "⚠️" : "🩹"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{t.task}</div>
                <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{t.type} · {t.dueTime} · Assigned to {nurses?.find(n => n.id === t.nurseId)?.name || "Unknown"}</div>
                {t.notes && <div style={{ fontSize: 11, color: C.sl, marginTop: 4, fontStyle: "italic" }}>{t.notes}</div>}
              </div>
              <Badge s={t.priority === "Urgent" ? "Urgent" : t.status} />
            </div>
          )) : <Empty icon="🩹" title="No nursing tasks" sub="Tasks assigned to this patient will appear here" />}
        </div>
      )}
    </Modal>
  );
}

function PatientForm({ init, docs, nurses, depts, onSave, onClose }) {
  const blank = { name: "", dob: "", gender: "Female", blood: "A+", phone: "", email: "", address: "", admitted: "2028-07-22", ward: "", room: "", doctorId: "", nurseId: "", dept: "", diagnosis: "", status: "Admitted", allergies: "None", weight: "", height: "", occupation: "", emergencyContact: "", notes: "" };
  const [f, setF] = useState(init ? { ...blank, ...init } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const selDoc = docs.find(d => d.id === f.doctorId);
  return (
    <Modal title={init ? "Edit Patient" : "Register New Patient"} onClose={onClose} width={700}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Full Name" value={f.name} onChange={v => set("name", v)} req />
        <FIn label="Date of Birth" value={f.dob} onChange={v => set("dob", v)} type="date" req />
        <FIn label="Gender" value={f.gender} onChange={v => set("gender", v)} opts={["Female", "Male", "Other"]} />
        <FIn label="Blood Type" value={f.blood} onChange={v => set("blood", v)} opts={["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]} />
        <FIn label="Phone" value={f.phone} onChange={v => set("phone", v)} />
        <FIn label="Email" value={f.email} onChange={v => set("email", v)} type="email" />
        <FIn label="Admission Date" value={f.admitted} onChange={v => set("admitted", v)} type="date" />
        <FIn label="Status" value={f.status} onChange={v => set("status", v)} opts={["Admitted", "Critical", "Recovering", "Surgery", "Outpatient", "Discharged"]} />
        <FIn label="Department" value={f.dept} onChange={v => set("dept", v)} opts={[{ v: "", l: "Select dept…" }, ...depts.map(d => ({ v: d.name, l: d.name }))]} />
        <FIn label="Ward / Room" value={f.ward} onChange={v => set("ward", v)} />
        <FIn label="Assigned Doctor" value={f.doctorId} onChange={v => set("doctorId", v)} opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Assigned Nurse" value={f.nurseId} onChange={v => set("nurseId", v)} opts={[{ v: "", l: "Select nurse…" }, ...nurses.map(n => ({ v: n.id, l: n.name }))]} />
        <FIn label="Primary Diagnosis" value={f.diagnosis} onChange={v => set("diagnosis", v)} req />
        <FIn label="Allergies" value={f.allergies} onChange={v => set("allergies", v)} />
        <FIn label="Weight" value={f.weight} onChange={v => set("weight", v)} placeholder="e.g. 70kg" />
        <FIn label="Height" value={f.height} onChange={v => set("height", v)} placeholder="e.g. 170cm" />
        <FIn label="Emergency Contact" value={f.emergencyContact} onChange={v => set("emergencyContact", v)} col="1 / -1" />
        <FIn label="Address" value={f.address} onChange={v => set("address", v)} col="1 / -1" />
        <FIn label="Clinical Notes" value={f.notes} onChange={v => set("notes", v)} ta col="1 / -1" />
      </div>
      {selDoc && (
        <div style={{ padding: "12px 16px", borderRadius: 13, background: C.tf, border: `1px solid ${C.bo}`, display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
          <Av src={selDoc.img} name={selDoc.name} size={38} />
          <div><div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{selDoc.name}</div><div style={{ fontSize: 11, color: C.mu }}>{selDoc.spec} · {selDoc.dept}</div></div>
          <Badge s={selDoc.status} />
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save Changes" : "Register Patient"} v="primary" onClick={() => { if (!f.name || !f.diagnosis) return; onSave({ ...f, id: init?.id || "p" + Date.now(), doctor: selDoc?.name || f.doctorId, nurse: nurses.find(n => n.id === f.nurseId)?.name || "", img: init?.img || `https://i.pravatar.cc/60?img=${Math.floor(Math.random() * 70)}`, age: f.dob ? new Date().getFullYear() - parseInt(f.dob) : 0, vitals: init?.vitals || [], labs: init?.labs || [], prescriptions: init?.prescriptions || [], timeline: init?.timeline || [{ date: "2028-07-22", event: "Patient registered", type: "admission" }] }); }} />
      </div>
    </Modal>
  );
}

export default function Patients() {
  const { pats, setPats, docs, nurses, depts, nurseTasks, labOrders, toast } = useC();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [dept, setDept] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [view, setView] = useState("table");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editPat, setEditPat] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const PER = view === "grid" ? 9 : 10;

  const deptOpts = ["All", ...new Set(pats.map(p => p.dept))];
  const critPats = pats.filter(p => p.status === "Critical");

  const filtered = useMemo(() => {
    let r = pats;
    if (status !== "All") r = r.filter(p => p.status === status);
    if (dept !== "All") r = r.filter(p => p.dept === dept);
    if (search) r = r.filter(p => [p.name, p.diagnosis, p.room, p.doctor, p.nurse].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    r = [...r].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "risk") { const o = { Critical: 0, High: 1, Medium: 2, Low: 3 }; return (o[a.riskScore] || 3) - (o[b.riskScore] || 3); }
      if (sortBy === "admitted") return new Date(b.admitted) - new Date(a.admitted);
      if (sortBy === "age") return b.age - a.age;
      return 0;
    });
    return r;
  }, [pats, status, dept, search, sortBy]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  const save = (data) => {
    if (data.id && pats.find(p => p.id === data.id)) {
      setPats(p => p.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Patient record updated", "success");
    } else {
      setPats(p => [data, ...p]);
      toast("Patient registered successfully", "success");
    }
    setShowForm(false); setEditPat(null);
  };

  const del = (id) => {
    setPats(p => p.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Patient record removed", "warn");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {critPats.length > 0 && (
        <AlertBanner icon="🚨" title={`${critPats.length} Critical Patient${critPats.length > 1 ? "s" : ""} Require Immediate Attention`} sub={critPats.map(p => `${p.name} · ${p.room}`).join(" | ")} action={<Btn ch="Filter Critical" v="danger" sz="sm" onClick={() => setStatus("Critical")} />} />
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Patients <span style={{ fontWeight: 400, fontSize: 15, color: C.mu }}>({pats.length})</span></div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            {pats.filter(p => !["Discharged", "Outpatient"].includes(p.status)).length} active inpatients · {pats.filter(p => p.status === "Outpatient").length} outpatients · {pats.filter(p => p.status === "Discharged").length} discharged
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn ch={view === "table" ? "⊞ Grid" : "≡ Table"} v="outline" sz="sm" onClick={() => { setView(v => v === "table" ? "grid" : "table"); setPage(1); }} />
          <Btn ch="+ Register Patient" v="primary" onClick={() => { setEditPat(null); setShowForm(true); }} />
        </div>
      </div>

      {/* Stat strip */}
      <div style={{ display: "flex", gap: 10 }}>
        {STATUS_OPTS.slice(1).map(s => {
          const cnt = pats.filter(p => p.status === s).length;
          const colors = { Admitted: C.bl, Critical: C.re, Recovering: C.gr, Surgery: C.pu, Outpatient: C.teal, Discharged: C.sl };
          return (
            <div key={s} onClick={() => { setStatus(s === status ? "All" : s); setPage(1); }} style={{ flex: 1, padding: "10px 14px", borderRadius: 12, background: status === s ? `${colors[s]}15` : C.wh, border: `1.5px solid ${status === s ? colors[s] : C.bo}`, cursor: "pointer", textAlign: "center", transition: "all .15s" }}>
              <div style={{ fontWeight: 900, fontSize: 20, color: colors[s] }}>{cnt}</div>
              <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search name, diagnosis, room…" w={280} />
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit", cursor: "pointer" }}>
          {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={dept} onChange={e => { setDept(e.target.value); setPage(1); }} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit", cursor: "pointer" }}>
          {deptOpts.map(d => <option key={d}>{d}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit", cursor: "pointer" }}>
          <option value="name">Sort: Name</option>
          <option value="risk">Sort: Risk Level</option>
          <option value="admitted">Sort: Admission Date</option>
          <option value="age">Sort: Age</option>
        </select>
        {(status !== "All" || dept !== "All" || search) && (
          <Btn ch="✕ Clear filters" v="outline" sz="sm" onClick={() => { setStatus("All"); setDept("All"); setSearch(""); setPage(1); }} />
        )}
        <span style={{ marginLeft: "auto", fontSize: 12, color: C.mu, fontWeight: 600 }}>{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Table view */}
      {view === "table" && (
        <div style={card}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["", "Patient", "Dept / Room", "Doctor", "Nurse", "Diagnosis", "Status", "Risk", "Admitted", ""]} />
              <tbody>
                {paginated.length === 0 && <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: C.mu, fontSize: 14 }}>No patients match the current filters</td></tr>}
                {paginated.map(p => {
                  const doc = docs.find(d => d.id === p.doctorId);
                  const nurse = nurses.find(n => n.id === p.nurseId);
                  return (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${C.tf}`, transition: "background .12s", cursor: "pointer" }}
                      onMouseEnter={e => e.currentTarget.style.background = C.tf}
                      onMouseLeave={e => e.currentTarget.style.background = ""}
                      onClick={() => setSel(p)}>
                      <td style={{ padding: "12px 14px" }}><Av src={p.img} name={p.name} size={36} /></td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: C.mu }}>{p.age}y · {p.gender} · <span style={{ color: BLOOD_COLORS[p.blood] || C.navy, fontWeight: 700 }}>{p.blood}</span></div>
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: C.navy }}>{DEPT_ICONS[p.dept] || "🏥"} {p.dept}</div>
                        <div style={{ fontSize: 11, color: C.mu }}>{p.room} · {p.ward}</div>
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          {doc && <Av src={doc.img} name={doc.name} size={26} />}
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: C.sl }}>{p.doctor?.replace("Dr. ", "")}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          {nurse && <Av src={nurse.img} name={nurse.name} size={26} />}
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: C.sl }}>{p.nurse || "—"}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px 14px", maxWidth: 160 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.diagnosis}</div>
                        {p.allergies && p.allergies !== "None" && <div style={{ fontSize: 10, color: C.re, fontWeight: 600 }}>⚠️ {p.allergies}</div>}
                      </td>
                      <td style={{ padding: "12px 14px" }}><Badge s={p.status} /></td>
                      <td style={{ padding: "12px 14px" }}><RiskBadge level={p.riskScore} /></td>
                      <td style={{ padding: "12px 14px", fontSize: 12, color: C.mu }}>{p.admitted}</td>
                      <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: "flex", gap: 5 }}>
                          <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditPat(p); setShowForm(true); }} title="Edit" />
                          <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirm(p.id)} title="Delete" />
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

      {/* Grid view */}
      {view === "grid" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {paginated.map(p => {
              const doc = docs.find(d => d.id === p.doctorId);
              const sColors = { Admitted: C.bl, Critical: C.re, Recovering: C.gr, Surgery: C.pu, Outpatient: C.teal, Discharged: C.sl };
              const sc = sColors[p.status] || C.teal;
              return (
                <div key={p.id} onClick={() => setSel(p)} style={{ ...card, cursor: "pointer", borderLeft: `4px solid ${sc}`, transition: "all .2s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = C.shm; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                    <Av src={p.img} name={p.name} size={48} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{p.age}y · {p.gender} · <span style={{ color: BLOOD_COLORS[p.blood] || C.navy, fontWeight: 700 }}>{p.blood}</span></div>
                      <div style={{ marginTop: 4, display: "flex", gap: 6 }}><Badge s={p.status} /><RiskBadge level={p.riskScore} /></div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>🏥 {p.diagnosis}</div>
                  <div style={{ fontSize: 11, color: C.mu, marginBottom: 8 }}>{p.room} · {p.ward} · {p.dept}</div>
                  {doc && (
                    <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 10px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}` }}>
                      <Av src={doc.img} name={doc.name} size={24} />
                      <span style={{ fontSize: 11.5, color: C.sl, fontWeight: 600 }}>{p.doctor}</span>
                    </div>
                  )}
                  {p.vitals?.length > 0 && (
                    <div style={{ display: "flex", gap: 8, marginTop: 10, padding: "8px 10px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}` }}>
                      {[
                        { l: "HR", v: p.vitals.at(-1).hr, suf: "bpm", c: p.vitals.at(-1).hr > 100 ? C.re : C.gr },
                        { l: "BP", v: p.vitals.at(-1).bp, suf: "", c: C.navy },
                        { l: "SpO₂", v: p.vitals.at(-1).o2, suf: "%", c: p.vitals.at(-1).o2 < 95 ? C.re : C.gr },
                      ].map(vt => (
                        <div key={vt.l} style={{ flex: 1, textAlign: "center" }}>
                          <div style={{ fontSize: 13, fontWeight: 800, color: vt.c }}>{vt.v}<span style={{ fontSize: 9 }}>{vt.suf}</span></div>
                          <div style={{ fontSize: 9, color: C.mu, fontWeight: 600 }}>{vt.l}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={card}><Pager page={page} total={filtered.length} per={PER} set={setPage} /></div>
        </>
      )}

      {sel && <PatientDetail pat={sel} onClose={() => setSel(null)} onEdit={p => { setSel(null); setEditPat(p); setShowForm(true); }} onDelete={id => { setSel(null); setConfirm(id); }} toast={toast} navigate={navigate} nurses={nurses} docs={docs} labOrders={labOrders} nurseTasks={nurseTasks} />}
      {showForm && <PatientForm init={editPat} docs={docs} nurses={nurses} depts={depts} onSave={save} onClose={() => { setShowForm(false); setEditPat(null); }} />}
      {confirm && <Confirm title="Remove Patient Record" msg={`Are you sure you want to permanently remove this patient's record? This action cannot be undone.`} onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
