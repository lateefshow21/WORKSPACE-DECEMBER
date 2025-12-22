import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH } from "../components/ui";

const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const SHIFTS = [
  { id: "morning", label: "Morning", time: "06:00–14:00", color: C.am },
  { id: "afternoon", label: "Afternoon", time: "14:00–22:00", color: C.teal },
  { id: "night", label: "Night", time: "22:00–06:00", color: C.navy },
];
const LEAVE_TYPES = ["Annual Leave","Sick Leave","Conference Leave","CPD Leave","Maternity Leave","Paternity Leave","Emergency Leave"];

function ORCard({ or, onEdit, onClick }) {
  const statusColor = { Completed: C.gr, "In Progress": C.or, Scheduled: C.bl, Cancelled: C.re };
  const priorityBg = { Emergency: C.rbg, Elective: C.gbg, Urgent: C.abg };
  return (
    <div onClick={onClick} style={{ padding: "14px 16px", borderRadius: 14, background: or.status === "In Progress" ? "#fffcf5" : or.status === "Completed" ? C.gbg : C.wh, border: `1.5px solid ${statusColor[or.status] || C.bo}30`, borderLeft: `4px solid ${statusColor[or.status] || C.teal}`, cursor: "pointer", transition: "all .2s", marginBottom: 10 }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateX(3px)"; e.currentTarget.style.boxShadow = C.shm; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "none"; }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <div style={{ flex: 1, paddingRight: 10 }}>
          <div style={{ fontWeight: 800, fontSize: 13.5, color: C.navy }}>{or.procedure}</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{or.patient || "Patient TBD"}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <Badge s={or.status} />
          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: priorityBg[or.priority] || C.tf, color: or.priority === "Emergency" ? C.re : or.priority === "Urgent" ? C.am : C.gr }}>{or.priority}</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, color: C.sl, fontWeight: 600 }}>🏥 {or.room}</span>
        <span style={{ fontSize: 11, color: C.teal, fontWeight: 700 }}>⏰ {or.startTime} · {or.duration}min</span>
        <span style={{ fontSize: 11, color: C.sl }}>👨‍⚕️ {or.surgeon?.replace("Dr.", "Dr.")}</span>
        <span style={{ fontSize: 11, color: C.sl }}>💉 {or.anaesthetist?.replace("Dr.", "Dr.")}</span>
        <span style={{ fontSize: 11, color: C.sl }}>🩹 {or.scrubNurse}</span>
      </div>
    </div>
  );
}

function ORDetailModal({ or, onClose, onEdit }) {
  return (
    <Modal title="OR Details" sub={`${or.date} · ${or.room}`} onClose={onClose} width={580}>
      <div style={{ padding: "14px 18px", background: C.tf, borderRadius: 14, marginBottom: 20, border: `1px solid ${C.bo}` }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, marginBottom: 6 }}>{or.procedure}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Badge s={or.status} sz="md" />
          <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 10, background: or.priority === "Emergency" ? C.rbg : or.priority === "Urgent" ? C.abg : C.gbg, color: or.priority === "Emergency" ? C.re : or.priority === "Urgent" ? C.am : C.gr }}>{or.priority}</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {[
          { l: "Patient", v: or.patient || "TBD" },
          { l: "OR Room", v: or.room },
          { l: "Date", v: or.date },
          { l: "Start Time", v: or.startTime },
          { l: "Duration", v: `${or.duration} minutes` },
          { l: "End Time (est.)", v: (() => { const [h, m] = or.startTime?.split(":").map(Number) || [9, 0]; const end = h * 60 + m + (or.duration || 60); return `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`; })() },
        ].map(f => <IF key={f.l} label={f.l} value={f.v} />)}
      </div>
      <div style={{ marginTop: 16, borderTop: `1px solid ${C.bo}`, paddingTop: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 12 }}>Surgical Team</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { role: "Surgeon", name: or.surgeon, icon: "🩺" },
            { role: "Anaesthetist", name: or.anaesthetist, icon: "💉" },
            { role: "Scrub Nurse", name: or.scrubNurse, icon: "🩹" },
          ].map(m => (
            <div key={m.role} style={{ display: "flex", gap: 10, padding: "10px 14px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
              <span style={{ fontSize: 18 }}>{m.icon}</span>
              <div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{m.role}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>{m.name}</div>
              </div>
            </div>
          ))}
        </div>
        {or.notes && <div style={{ marginTop: 14, padding: "10px 14px", background: C.abg, borderRadius: 11, fontSize: 12, color: C.am, fontStyle: "italic" }}>📋 {or.notes}</div>}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
        <Btn ch="Close" v="outline" onClick={onClose} />
        <Btn ch="✏️ Edit" v="primary" onClick={() => { onClose(); onEdit(or); }} />
      </div>
    </Modal>
  );
}

function LeaveForm({ init, docs, nurses, onSave, onClose }) {
  const blank = { staffId: "", staffName: "", staffType: "Nurse", dept: "", leaveType: "Annual Leave", startDate: "2028-07-22", endDate: "2028-07-22", reason: "", cover: "" };
  const [f, setF] = useState(init || blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const staffPool = [
    ...docs.map(d => ({ id: d.id, name: d.name, type: "Doctor", dept: d.dept })),
    ...nurses.map(n => ({ id: n.id, name: n.name, type: "Nurse", dept: n.dept })),
  ];
  return (
    <Modal title={init ? "Edit Leave" : "Apply Leave"} onClose={onClose} width={580}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Staff Member" value={f.staffId} onChange={v => { const s = staffPool.find(x => x.id === v); set("staffId", v); if (s) { set("staffName", s.name); set("staffType", s.type); set("dept", s.dept); } }} opts={[{ v: "", l: "Select staff…" }, ...staffPool.map(s => ({ v: s.id, l: `${s.name} (${s.type})` }))]} req col="1 / -1" />
        <FIn label="Leave Type" value={f.leaveType} onChange={v => set("leaveType", v)} opts={LEAVE_TYPES} />
        <FIn label="Department" value={f.dept} onChange={v => set("dept", v)} />
        <FIn label="Start Date" value={f.startDate} onChange={v => set("startDate", v)} type="date" req />
        <FIn label="End Date" value={f.endDate} onChange={v => set("endDate", v)} type="date" req />
        <FIn label="Cover Arrangements" value={f.cover} onChange={v => set("cover", v)} col="1 / -1" />
        <FIn label="Reason" value={f.reason} onChange={v => set("reason", v)} ta col="1 / -1" />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save" : "Submit Leave"} v="primary" onClick={() => { if (!f.staffId || !f.startDate || !f.endDate) return; onSave({ ...f, id: init?.id || "sl" + Date.now(), status: "Approved", approvedBy: "Admin" }); }} />
      </div>
    </Modal>
  );
}

export default function Schedule() {
  const { appts, docs, nurses, orSchedule, setOrSchedule, staffLeave, setStaffLeave, pats, toast } = useC();
  const navigate = useNavigate();
  const [tab, setTab] = useState("or");
  const [selOR, setSelOR] = useState(null);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [editLeave, setEditLeave] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(null);
  const [shiftDay, setShiftDay] = useState("Mon");
  const [dateFilter, setDateFilter] = useState("all");

  const today = "2028-07-22";
  const todayOR = orSchedule?.filter(o => o.date === today) || [];
  const upcomingOR = orSchedule?.filter(o => o.date > today) || [];
  const activeLeave = staffLeave?.filter(l => l.status === "Approved") || [];

  const saveLeave = (data) => {
    if (staffLeave.find(l => l.id === data.id)) {
      setStaffLeave(s => s.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Leave updated", "success");
    } else {
      setStaffLeave(s => [data, ...s]);
      toast("Leave submitted", "success");
    }
    setShowLeaveForm(false); setEditLeave(null);
  };

  const delLeave = (id) => {
    setStaffLeave(s => s.filter(x => x.id !== id));
    setConfirmLeave(null);
    toast("Leave cancelled", "warn");
  };

  // Build shift grid — which staff are on which day
  const shiftGrid = useMemo(() => {
    const dayIndex = DAYS.indexOf(shiftDay);
    const dayKey = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][dayIndex];
    const onDutyDocs = docs.filter(d => d.sch?.[dayKey]);
    const onDutyNurses = nurses.filter(n => n.sch?.[dayKey]);
    const onLeave = staffLeave?.filter(l => l.status === "Approved") || [];
    return { docs: onDutyDocs, nurses: onDutyNurses, onLeave };
  }, [docs, nurses, staffLeave, shiftDay]);

  const TABS = [
    { id: "or", label: "OR Schedule", icon: "🔪", count: orSchedule?.length },
    { id: "shifts", label: "Staff Shifts", icon: "👥" },
    { id: "leave", label: "Leave Management", icon: "🏖️", count: activeLeave.length },
    { id: "daily", label: "Daily Appointments", icon: "📅", count: appts.filter(a => a.date === today).length },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Schedule & Planning</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            {todayOR.length} OR procedures today · {activeLeave.length} staff on leave · {appts.filter(a => a.date === today).length} appointments
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn ch="+ Leave Request" v="outline" onClick={() => { setEditLeave(null); setShowLeaveForm(true); }} />
          <Btn ch="+ Book Appointment" v="primary" onClick={() => navigate("/appointments")} />
        </div>
      </div>

      {/* Quick stats */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { l: "OR Today", v: todayOR.length, c: C.pu },
          { l: "In Progress", v: orSchedule?.filter(o => o.status === "In Progress").length || 0, c: C.or },
          { l: "Doctors Today", v: shiftGrid.docs.length, c: C.teal },
          { l: "Nurses On Duty", v: nurses.filter(n => n.status === "On Duty").length, c: C.gr },
          { l: "On Leave", v: activeLeave.length, c: C.am },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "12px 16px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {/* OR Schedule */}
      {tab === "or" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={card}>
            <SH title={`Today's OR Schedule`} sub={`${today} · ${todayOR.length} procedures`} />
            {todayOR.length === 0 ? <Empty icon="🔪" title="No OR procedures today" /> : todayOR.map(or => <ORCard key={or.id} or={or} onClick={() => setSelOR(or)} />)}
          </div>
          <div style={card}>
            <SH title="Upcoming Procedures" sub="Scheduled operations" />
            {upcomingOR.length === 0 ? <Empty icon="📅" title="No upcoming procedures" /> : upcomingOR.map(or => <ORCard key={or.id} or={or} onClick={() => setSelOR(or)} />)}
          </div>
        </div>
      )}

      {/* Shifts */}
      {tab === "shifts" && (
        <div style={card}>
          <SH title="Staff Shift Overview" sub="Click a day to see who's on duty" />
          {/* Day selector */}
          <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
            {DAYS.map(d => (
              <button key={d} onClick={() => setShiftDay(d)} style={{ flex: 1, padding: "10px 4px", borderRadius: 12, border: `1.5px solid ${shiftDay === d ? C.teal : C.bo}`, background: shiftDay === d ? C.teal : C.tf, color: shiftDay === d ? "#fff" : C.sl, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit", transition: "all .15s" }}>
                {d}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Doctors on duty */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 12 }}>
                Doctors ({shiftGrid.docs.length})
              </div>
              {shiftGrid.docs.length === 0 ? <Empty icon="🩺" title="No doctors scheduled" /> : (
                shiftGrid.docs.map(doc => (
                  <div key={doc.id} onClick={() => navigate("/doctors")} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}`, marginBottom: 8, cursor: "pointer", transition: "all .15s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                    onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                    <Av src={doc.img} name={doc.name} size={36} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{doc.name}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{doc.spec} · {doc.shift}</div>
                    </div>
                    <Badge s={doc.status} />
                  </div>
                ))
              )}
            </div>

            {/* Nurses on duty */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 12 }}>
                Nurses ({shiftGrid.nurses.length})
              </div>
              {shiftGrid.nurses.length === 0 ? <Empty icon="🩹" title="No nurses scheduled" /> : (
                shiftGrid.nurses.map(nurse => (
                  <div key={nurse.id} onClick={() => navigate("/nurses")} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 12, background: C.tf, border: `1px solid ${C.bo}`, marginBottom: 8, cursor: "pointer", transition: "all .15s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                    onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                    <Av src={nurse.img} name={nurse.name} size={36} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{nurse.name}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{nurse.grade} · {nurse.ward} · {nurse.shift}</div>
                    </div>
                    <Badge s={nurse.status} />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Shift summary table */}
          <div style={{ marginTop: 24, borderTop: `1px solid ${C.bo}`, paddingTop: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 14 }}>Weekly Shift Summary</div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <TH cols={["Staff", "Role", ...DAYS]} />
                <tbody>
                  {[...docs, ...nurses].slice(0, 10).map(s => (
                    <tr key={s.id} style={{ borderBottom: `1px solid ${C.tf}` }}>
                      <td style={{ padding: "9px 14px" }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <Av src={s.img} name={s.name} size={26} />
                          <span style={{ fontWeight: 600, color: C.navy }}>{s.name.split(" ").slice(0, 2).join(" ")}</span>
                        </div>
                      </td>
                      <td style={{ padding: "9px 14px", color: C.mu }}>{s.spec || s.grade || "Staff"}</td>
                      {DAYS.map(d => (
                        <td key={d} style={{ padding: "9px 8px", textAlign: "center" }}>
                          <span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 6, background: s.sch?.[d] ? C.teal : C.tf, border: `1px solid ${s.sch?.[d] ? C.td : C.bo}`, fontSize: 11, lineHeight: "22px", color: s.sch?.[d] ? "#fff" : C.gh }}>
                            {s.sch?.[d] ? "✓" : ""}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Leave management */}
      {tab === "leave" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
            <Btn ch="+ New Leave Request" v="primary" onClick={() => { setEditLeave(null); setShowLeaveForm(true); }} />
          </div>
          <div style={card}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["Staff", "Type", "Department", "Dates", "Cover", "Status", ""]} />
              <tbody>
                {(staffLeave || []).length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: C.mu }}>No leave records</td></tr>
                )}
                {(staffLeave || []).map(l => (
                  <tr key={l.id} style={{ borderBottom: `1px solid ${C.tf}` }}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{l.staffName}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>{l.staffType}</div>
                    </td>
                    <td style={{ padding: "12px 14px" }}><Badge s={l.leaveType} /></td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl }}>{l.dept}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{l.startDate}</div>
                      <div style={{ fontSize: 11, color: C.mu }}>to {l.endDate}</div>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.sl, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.cover || "—"}</td>
                    <td style={{ padding: "12px 14px" }}><Badge s={l.status} /></td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", gap: 5 }}>
                        <Btn ch="✏️" v="outline" sz="sm" onClick={() => { setEditLeave(l); setShowLeaveForm(true); }} />
                        <Btn ch="🗑️" v="danger" sz="sm" onClick={() => setConfirmLeave(l.id)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Daily appointments */}
      {tab === "daily" && (
        <div style={card}>
          <SH title={`Daily Appointments — ${today}`} sub={`${appts.filter(a => a.date === today).length} scheduled today`} action={<Btn ch="Book Appointment →" v="primary" sz="sm" onClick={() => navigate("/appointments")} />} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {appts.filter(a => a.date === today).sort((a, b) => (a.time || "").localeCompare(b.time || "")).map(a => {
              const doc = docs.find(d => d.id === a.doctorId);
              const nurse = nurses.find(n => n.id === a.nurseId);
              const pat = pats.find(p => p.id === a.patientId);
              const urgBg = a.priority === "Urgent" ? "#fffaf5" : C.tf;
              return (
                <div key={a.id} style={{ display: "flex", gap: 14, padding: "13px 16px", borderRadius: 14, background: urgBg, border: `1px solid ${a.priority === "Urgent" ? C.al + "50" : C.bo}`, borderLeft: `4px solid ${a.priority === "Urgent" ? C.am : C.teal}`, transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateX(3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; }}>
                  <div style={{ minWidth: 50, textAlign: "center" }}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: C.teal }}>{a.time}</div>
                    <div style={{ fontSize: 10, color: C.mu }}>{a.duration}min</div>
                  </div>
                  {pat && <Av src={pat.img} name={pat.name} size={38} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{a.name}</div>
                    <div style={{ fontSize: 12, color: C.mu }}>{a.treatment} · {a.dept} · {a.room}</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                      {doc && <div style={{ display: "flex", gap: 5, alignItems: "center" }}><Av src={doc.img} name={doc.name} size={20} /><span style={{ fontSize: 11, color: C.sl }}>{a.doctor}</span></div>}
                      {nurse && <div style={{ display: "flex", gap: 5, alignItems: "center" }}><Av src={nurse.img} name={nurse.name} size={20} /><span style={{ fontSize: 11, color: C.mu }}>{a.nurse}</span></div>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <Badge s={a.status} />
                    {a.priority !== "Normal" && <Badge s={a.priority === "Urgent" ? "Urgent" : "High"} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selOR && <ORDetailModal or={selOR} onClose={() => setSelOR(null)} onEdit={() => setSelOR(null)} />}
      {showLeaveForm && <LeaveForm init={editLeave} docs={docs} nurses={nurses} onSave={saveLeave} onClose={() => { setShowLeaveForm(false); setEditLeave(null); }} />}
      {confirmLeave && <Confirm title="Cancel Leave" msg="Are you sure you want to cancel this leave request?" onOk={() => delLeave(confirmLeave)} onCancel={() => setConfirmLeave(null)} okLabel="Yes, Cancel" />}
    </div>
  );
}
