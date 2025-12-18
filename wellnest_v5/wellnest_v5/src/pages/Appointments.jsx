import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH, StatCard } from "../components/ui";

const TYPE_COLORS = { "Follow-Up": C.teal, "Ward Round": C.bl, Emergency: C.re, "Pre-Op": C.pu, "Post-Op": C.pi, Discharge: C.gr, Consultation: C.cy, Routine: C.sl, Treatment: C.am };
const HOURS = ["07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"];

function ApptDetail({ appt, onClose, onEdit, onDelete, pats, docs, nurses }) {
  const pat = pats.find(p => p.id === appt.patientId);
  const doc = docs.find(d => d.id === appt.doctorId);
  const nurse = nurses.find(n => n.id === appt.nurseId);
  return (
    <Modal title="Appointment Details" sub={`${appt.date} at ${appt.time}`} onClose={onClose} width={600}>
      <div style={{ padding: "14px 18px", borderRadius: 16, background: `linear-gradient(135deg,${C.tf},${C.tb})`, border: `1px solid ${C.bo}`, marginBottom: 20, display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: `${TYPE_COLORS[appt.type] || C.teal}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>📅</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 16, color: C.navy }}>{appt.treatment}</div>
          <div style={{ fontSize: 13, color: C.mu, marginTop: 3 }}>{appt.room} · {appt.date} at {appt.time} · {appt.duration} min</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Badge s={appt.status} />
          <Badge s={appt.priority} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div>
          <IF label="Type" value={appt.type} />
          <IF label="Department" value={appt.dept} />
          <IF label="Room" value={appt.room} />
          <IF label="Duration" value={`${appt.duration} minutes`} />
          {appt.notes && <IF label="Notes" value={appt.notes} />}
        </div>
        <div>
          {pat && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Patient</div>
              <div style={{ display: "flex", gap: 10, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
                <Av src={pat.img} name={pat.name} size={34} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{pat.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{pat.age}y · {pat.diagnosis}</div>
                </div>
              </div>
            </div>
          )}
          {doc && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Doctor</div>
              <div style={{ display: "flex", gap: 10, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
                <Av src={doc.img} name={doc.name} size={34} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{doc.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{doc.spec}</div>
                </div>
                <Badge s={doc.status} />
              </div>
            </div>
          )}
          {nurse && (
            <div>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Assigned Nurse</div>
              <div style={{ display: "flex", gap: 10, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
                <Av src={nurse.img} name={nurse.name} size={34} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{nurse.name}</div>
                  <div style={{ fontSize: 11, color: C.mu }}>{nurse.grade} · {nurse.dept}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="🗑️ Cancel Appt" v="danger" sz="sm" onClick={() => onDelete(appt.id)} />
        <Btn ch="✏️ Edit" v="outline" sz="sm" onClick={() => { onClose(); onEdit(appt); }} />
        <Btn ch="✅ Confirm" v="primary" sz="sm" onClick={() => { onEdit({ ...appt, status: "Confirmed" }); onClose(); }} />
      </div>
    </Modal>
  );
}

function ApptForm({ init, pats, docs, nurses, depts, onSave, onClose }) {
  const blank = { patientId: "", doctorId: "", nurseId: "", dept: "", room: "", treatment: "", date: "2028-07-22", time: "09:00", duration: 30, type: "Follow-Up", status: "Confirmed", priority: "Normal", notes: "" };
  const [f, setF] = useState(init || blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const selPat = pats.find(p => p.id === f.patientId);
  const selDoc = docs.find(d => d.id === f.doctorId);
  const selNurse = nurses.find(n => n.id === f.nurseId);
  return (
    <Modal title={init ? "Edit Appointment" : "Book Appointment"} onClose={onClose} width={680}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Patient" value={f.patientId} onChange={v => set("patientId", v)} opts={[{ v: "", l: "Select patient…" }, ...pats.map(p => ({ v: p.id, l: p.name }))]} req />
        <FIn label="Doctor" value={f.doctorId} onChange={v => { const d = docs.find(x => x.id === v); set("doctorId", v); if (d) set("dept", d.dept); }} opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} req />
        <FIn label="Assigned Nurse" value={f.nurseId} onChange={v => set("nurseId", v)} opts={[{ v: "", l: "Select nurse…" }, ...nurses.map(n => ({ v: n.id, l: n.name }))]} />
        <FIn label="Department" value={f.dept} onChange={v => set("dept", v)} opts={[{ v: "", l: "Select dept…" }, ...depts.map(d => ({ v: d.name, l: d.name }))]} />
        <FIn label="Date" value={f.date} onChange={v => set("date", v)} type="date" req />
        <FIn label="Time" value={f.time} onChange={v => set("time", v)} opts={HOURS.map(h => ({ v: h, l: h }))} req />
        <FIn label="Duration (min)" value={String(f.duration)} onChange={v => set("duration", parseInt(v) || 30)} opts={[{v:"15",l:"15 min"},{v:"20",l:"20 min"},{v:"30",l:"30 min"},{v:"45",l:"45 min"},{v:"60",l:"60 min"},{v:"90",l:"90 min"},{v:"120",l:"120 min"}]} />
        <FIn label="Room" value={f.room} onChange={v => set("room", v)} placeholder="e.g. Consult Room 3" />
        <FIn label="Type" value={f.type} onChange={v => set("type", v)} opts={["Follow-Up","Ward Round","Emergency","Pre-Op","Post-Op","Discharge","Consultation","Routine","Treatment"]} />
        <FIn label="Status" value={f.status} onChange={v => set("status", v)} opts={["Confirmed","Pending","Cancelled","Completed"]} />
        <FIn label="Priority" value={f.priority} onChange={v => set("priority", v)} opts={["Normal","High","Urgent"]} />
        <FIn label="Treatment / Reason" value={f.treatment} onChange={v => set("treatment", v)} placeholder="Brief reason for appointment" req />
        <FIn label="Notes" value={f.notes} onChange={v => set("notes", v)} ta col="1 / -1" rows={2} />
      </div>
      {/* Preview */}
      {(selPat || selDoc) && (
        <div style={{ display: "flex", gap: 10, marginBottom: 16, padding: "12px 16px", background: C.tf, borderRadius: 13, border: `1px solid ${C.bo}` }}>
          {selPat && <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Av src={selPat.img} name={selPat.name} size={32} /><span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{selPat.name}</span></div>}
          {selPat && selDoc && <span style={{ color: C.mu }}>→</span>}
          {selDoc && <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Av src={selDoc.img} name={selDoc.name} size={32} /><span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{selDoc.name}</span><Badge s={selDoc.status} /></div>}
          {selNurse && <><span style={{ color: C.mu }}>→</span><div style={{ display: "flex", gap: 8, alignItems: "center" }}><Av src={selNurse.img} name={selNurse.name} size={32} /><span style={{ fontSize: 12, color: C.mu }}>{selNurse.name}</span></div></>}
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save Changes" : "Book Appointment"} v="primary" onClick={() => {
          if (!f.patientId || !f.doctorId || !f.treatment) return;
          const pat = pats.find(p => p.id === f.patientId);
          const doc = docs.find(d => d.id === f.doctorId);
          const nurse = nurses.find(n => n.id === f.nurseId);
          onSave({ ...f, id: init?.id || "a" + Date.now(), name: pat?.name || "", doctor: doc?.name || "", nurse: nurse?.name || "" });
        }} />
      </div>
    </Modal>
  );
}

export default function Appointments() {
  const { appts, setAppts, pats, docs, nurses, depts, toast } = useC();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [dept, setDept] = useState("All");
  const [priority, setPriority] = useState("All");
  const [view, setView] = useState("table");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editAppt, setEditAppt] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [calDay, setCalDay] = useState("2028-07-22");
  const PER = 10;

  const deptOpts = ["All", ...new Set(appts.map(a => a.dept).filter(Boolean))];
  const todayAppts = appts.filter(a => a.date === "2028-07-22");
  const urgentAppts = appts.filter(a => a.priority === "Urgent" && a.status !== "Cancelled");
  const pendingAppts = appts.filter(a => a.status === "Pending");
  const confirmedAppts = appts.filter(a => a.status === "Confirmed");

  const filtered = useMemo(() => {
    let r = appts;
    if (status !== "All") r = r.filter(a => a.status === status);
    if (dept !== "All") r = r.filter(a => a.dept === dept);
    if (priority !== "All") r = r.filter(a => a.priority === priority);
    if (search) r = r.filter(a => [a.name, a.treatment, a.doctor, a.nurse, a.dept, a.room].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    return [...r].sort((a, b) => {
      const dateComp = a.date?.localeCompare(b.date || "");
      return dateComp !== 0 ? dateComp : a.time?.localeCompare(b.time || "");
    });
  }, [appts, status, dept, priority, search]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  // Calendar view — appointments for selected day
  const calAppts = appts.filter(a => a.date === calDay).sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const save = (data) => {
    if (appts.find(a => a.id === data.id)) {
      setAppts(a => a.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Appointment updated", "success");
    } else {
      setAppts(a => [data, ...a]);
      toast("Appointment booked successfully", "success");
    }
    setShowForm(false); setEditAppt(null);
  };

  const del = (id) => {
    setAppts(a => a.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Appointment cancelled", "warn");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Appointments <span style={{ fontWeight: 400, fontSize: 15, color: C.mu }}>({appts.length})</span></div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{confirmedAppts.length} confirmed · {pendingAppts.length} pending · {urgentAppts.length} urgent today</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["table", "calendar"].map(v => (
            <Btn key={v} ch={v === "table" ? "≡ Table" : "📅 Calendar"} v={view === v ? "primary" : "outline"} sz="sm" onClick={() => setView(v)} />
          ))}
          <Btn ch="+ Book Appointment" v="primary" onClick={() => { setEditAppt(null); setShowForm(true); }} />
        </div>
      </div>

      {/* Stat chips */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { l: "Today", v: todayAppts.length, c: C.teal },
          { l: "Confirmed", v: confirmedAppts.length, c: C.gr },
          { l: "Pending", v: pendingAppts.length, c: C.am },
          { l: "Urgent", v: urgentAppts.length, c: C.re },
          { l: "Total", v: appts.length, c: C.navy },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "12px 16px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", cursor: "pointer", transition: "all .15s", borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Urgent appointments banner */}
      {urgentAppts.length > 0 && (
        <div style={{ padding: "12px 18px", borderRadius: 14, background: C.rbg, border: `1px solid #fca5a5`, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 20 }}>⚡</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.re }}>Urgent Appointments Today</div>
            <div style={{ fontSize: 12, color: C.re, opacity: .8 }}>{urgentAppts.map(a => `${a.name} · ${a.time}`).join(" | ")}</div>
          </div>
          <Btn ch="Filter Urgent" v="danger" sz="sm" onClick={() => setPriority("Urgent")} />
        </div>
      )}

      {/* Calendar view */}
      {view === "calendar" && (
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 18 }}>
          {/* Date selector */}
          <div style={card}>
            <SH title="Select Date" sub="July 2028" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, marginBottom: 6 }}>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => <div key={d} style={{ textAlign: "center", fontSize: 9.5, color: C.mu, fontWeight: 700, padding: "3px 0" }}>{d}</div>)}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 }}>
              {Array.from({ length: 35 }, (_, i) => {
                const d = i - 1;
                if (d < 1 || d > 31) return <div key={i} />;
                const dateStr = `2028-07-${String(d).padStart(2, "0")}`;
                const cnt = appts.filter(a => a.date === dateStr).length;
                const isSel = dateStr === calDay;
                const isToday = d === 22;
                return (
                  <div key={i} onClick={() => setCalDay(dateStr)} style={{ textAlign: "center", padding: "7px 2px", borderRadius: 9, fontSize: 12, cursor: "pointer", fontWeight: isSel ? 800 : 400, background: isSel ? C.teal : "transparent", color: isSel ? "#fff" : isToday ? C.teal : C.sl, border: isToday && !isSel ? `1px solid ${C.tl}` : "1px solid transparent", position: "relative", transition: "all .12s" }}>
                    {d}
                    {cnt > 0 && !isSel && <span style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: cnt > 2 ? C.re : C.teal, display: "block" }} />}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 16, padding: "12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 8 }}>{calAppts.length} appointment{calAppts.length !== 1 ? "s" : ""}</div>
              {calAppts.slice(0, 5).map(a => (
                <div key={a.id} onClick={() => setSel(a)} style={{ display: "flex", gap: 8, padding: "6px 0", borderBottom: `1px solid ${C.bo}`, cursor: "pointer" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.teal, minWidth: 42 }}>{a.time}</span>
                  <span style={{ fontSize: 11, color: C.navy, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Time slots */}
          <div style={card}>
            <SH title={`Schedule · ${calDay}`} sub={`${calAppts.length} appointments scheduled`} action={<Btn ch="+ Book" v="primary" sz="sm" onClick={() => setShowForm(true)} />} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {HOURS.map(hr => {
                const slot = calAppts.filter(a => a.time === hr);
                return (
                  <div key={hr} style={{ display: "flex", gap: 12, minHeight: 56, alignItems: "stretch" }}>
                    <div style={{ width: 52, fontSize: 12, color: C.mu, fontWeight: 700, paddingTop: 8, flexShrink: 0 }}>{hr}</div>
                    <div style={{ flex: 1, borderLeft: `2px solid ${slot.length > 0 ? C.teal : C.bo}`, paddingLeft: 12, paddingTop: 4 }}>
                      {slot.length === 0 ? (
                        <div style={{ fontSize: 11, color: C.gh, padding: "6px 0" }}>Available</div>
                      ) : slot.map(a => (
                        <div key={a.id} onClick={() => setSel(a)} style={{ padding: "10px 14px", borderRadius: 12, background: `${TYPE_COLORS[a.type] || C.teal}12`, border: `1px solid ${TYPE_COLORS[a.type] || C.teal}40`, cursor: "pointer", marginBottom: 6, display: "flex", gap: 12, alignItems: "center", transition: "all .15s" }}
                          onMouseEnter={e => { e.currentTarget.style.transform = "translateX(4px)"; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = ""; }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{a.name}</div>
                            <div style={{ fontSize: 11, color: C.mu }}>{a.treatment} · {a.doctor} · {a.room}</div>
                          </div>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: TYPE_COLORS[a.type] || C.teal, background: `${TYPE_COLORS[a.type] || C.teal}15`, padding: "2px 8px", borderRadius: 8 }}>{a.type}</span>
                            <Badge s={a.status} />
                            {a.priority === "Urgent" && <span style={{ fontSize: 11, fontWeight: 800, color: C.re }}>⚡</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Table view */}
      {view === "table" && (
        <>
          {/* Filters */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search patient, doctor, treatment…" w={280} />
            {[
              { val: status, set: v => { setStatus(v); setPage(1); }, opts: ["All", "Confirmed", "Pending", "Completed", "Cancelled"] },
              { val: dept, set: v => { setDept(v); setPage(1); }, opts: deptOpts },
              { val: priority, set: v => { setPriority(v); setPage(1); }, opts: ["All", "Normal", "High", "Urgent"] },
            ].map((s, i) => (
              <select key={i} value={s.val} onChange={e => s.set(e.target.value)} style={{ padding: "9px 14px", borderRadius: 11, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, fontFamily: "inherit" }}>
                {s.opts.map(o => <option key={o}>{o}</option>)}
              </select>
            ))}
            {(status !== "All" || dept !== "All" || priority !== "All" || search) && (
              <Btn ch="✕ Clear" v="outline" sz="sm" onClick={() => { setStatus("All"); setDept("All"); setPriority("All"); setSearch(""); setPage(1); }} />
            )}
            <span style={{ marginLeft: "auto", fontSize: 12, color: C.mu, fontWeight: 600 }}>{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
          </div>

          <div style={card}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <TH cols={["Patient", "Date / Time", "Doctor", "Nurse", "Treatment / Dept", "Room", "Type", "Status", "Priority", ""]} />
                <tbody>
                  {paginated.length === 0 && <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: C.mu }}>No appointments found</td></tr>}
                  {paginated.map(a => {
                    const doc = docs.find(d => d.id === a.doctorId);
                    const nurse = nurses.find(n => n.id === a.nurseId);
                    const pat = pats.find(p => p.id === a.patientId);
                    const isUrgent = a.priority === "Urgent" && a.status !== "Cancelled";
                    return (
                      <tr key={a.id} style={{ borderBottom: `1px solid ${C.tf}`, background: isUrgent ? "#fffaf5" : "transparent", cursor: "pointer", transition: "background .12s" }}
                        onMouseEnter={e => e.currentTarget.style.background = C.tf}
                        onMouseLeave={e => e.currentTarget.style.background = isUrgent ? "#fffaf5" : ""}
                        onClick={() => setSel(a)}>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            {pat && <Av src={pat.img} name={pat.name} size={32} />}
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{a.name}</div>
                              {pat && <div style={{ fontSize: 11, color: C.mu }}>{pat.age}y · {pat.diagnosis}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: C.teal }}>{a.time}</div>
                          <div style={{ fontSize: 11, color: C.mu }}>{a.date}</div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {doc && <Av src={doc.img} name={doc.name} size={26} />}
                            <span style={{ fontSize: 12, color: C.sl, fontWeight: 600 }}>{a.doctor?.replace("Dr. ", "")}</span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {nurse && <Av src={nurse.img} name={nurse.name} size={26} />}
                            <span style={{ fontSize: 12, color: C.sl }}>{a.nurse || "—"}</span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px", maxWidth: 180 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.treatment}</div>
                          <div style={{ fontSize: 11, color: C.mu }}>{a.dept}</div>
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{a.room}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 10, background: `${TYPE_COLORS[a.type] || C.teal}18`, color: TYPE_COLORS[a.type] || C.teal }}>{a.type}</span>
                        </td>
                        <td style={{ padding: "12px 14px" }}><Badge s={a.status} /></td>
                        <td style={{ padding: "12px 14px" }}>
                          {a.priority !== "Normal" ? <Badge s={a.priority === "Urgent" ? "Urgent" : "High"} /> : <span style={{ fontSize: 11, color: C.gh }}>Normal</span>}
                        </td>
                        <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                          <div style={{ display: "flex", gap: 5 }}>
                            <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditAppt(a); setShowForm(true); }} />
                            <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirm(a.id)} />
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

      {sel && <ApptDetail appt={sel} onClose={() => setSel(null)} onEdit={a => { setSel(null); save(a); }} onDelete={id => { setSel(null); setConfirm(id); }} pats={pats} docs={docs} nurses={nurses} />}
      {showForm && <ApptForm init={editAppt} pats={pats} docs={docs} nurses={nurses} depts={depts} onSave={save} onClose={() => { setShowForm(false); setEditAppt(null); }} />}
      {confirm && <Confirm title="Cancel Appointment" msg="Are you sure you want to cancel this appointment?" onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
