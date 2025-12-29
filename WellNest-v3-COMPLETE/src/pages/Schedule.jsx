import { useState, useMemo } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Btn, Av, Modal, Badge, Srch, FIn } from "../components/ui";

// ─── WEEK CONFIG ─────────────────────────────────────────────────────────────
const WEEK_START_OFFSET = 0; // offset from base date
const BASE_DATE = new Date("2028-07-15"); // Mon 15 Jul 2028

const getWeekDates = (offset = 0) => {
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return days.map((d, i) => {
    const dt = new Date(BASE_DATE);
    dt.setDate(dt.getDate() + i + offset * 7);
    return { key: d, label: d, date: dt.getDate(), month: months[dt.getMonth()], full: `${dt.getDate()} ${months[dt.getMonth()]}` };
  });
};

// ─── SHIFT COLORS ─────────────────────────────────────────────────────────────
const SHIFT_COLORS = {
  "06:00–14:00": { bg: "#fff3e0", c: "#e65100", border: "#ffcc80" }, // Early
  "07:00–15:00": { bg: "#e8f5e9", c: "#2e7d32", border: "#a5d6a7" }, // Morning
  "08:00–16:00": { bg: "#e0f7fa", c: "#00695c", border: "#80cbc4" }, // Day
  "09:00–17:00": { bg: "#e3f2fd", c: "#1565c0", border: "#90caf9" }, // Standard
  "10:00–18:00": { bg: "#f3e5f5", c: "#6a1b9a", border: "#ce93d8" }, // Mid
  "11:00–19:00": { bg: "#fce4ec", c: "#880e4f", border: "#f48fb1" }, // Late
  "13:00–20:00": { bg: "#f1f8e9", c: "#33691e", border: "#aed581" }, // Afternoon
  "14:00–20:00": { bg: "#fff8e1", c: "#f57f17", border: "#ffe082" }, // Evening
};

const shiftCol = (shift) => SHIFT_COLORS[shift] || { bg: C.tb, c: C.teal, border: C.tl };

// ─── COVERAGE INDICATOR ──────────────────────────────────────────────────────
const CoverageBar = ({ count, max }) => {
  const pct = (count / max) * 100;
  const col = count === 0 ? C.re : count <= 2 ? C.am : C.gr;
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ height: 5, background: C.bo, borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: col, borderRadius: 4, transition: "width .4s" }} />
      </div>
    </div>
  );
};

// ─── CONFLICT DETECTOR ───────────────────────────────────────────────────────
function findConflicts(docs, appts, weekDays) {
  const issues = [];
  weekDays.forEach(wd => {
    const onDuty = docs.filter(d => d.sch?.[wd.key]).length;
    if (onDuty === 0) {
      issues.push({ type: "no_coverage", day: wd.label, message: `No doctors scheduled on ${wd.label} ${wd.full}`, severity: "critical" });
    } else if (onDuty === 1) {
      issues.push({ type: "low_coverage", day: wd.label, message: `Only 1 doctor on ${wd.label} ${wd.full}`, severity: "warning" });
    }
    const dayAppts = appts.filter(a => a.date?.includes(wd.full.replace(" ", " ")));
    const urgentWithNoDoctor = dayAppts.filter(a => a.priority === "Urgent" && !docs.find(d => d.id === a.doctorId && d.sch?.[wd.key]));
    urgentWithNoDoctor.forEach(a => {
      issues.push({ type: "urgent_conflict", day: wd.label, message: `Urgent appt for ${a.name} — Dr. ${a.doctor?.split(" ").pop()} may be off`, severity: "critical" });
    });
  });
  return issues;
}

// ─── DOCTOR SHIFT DETAIL ─────────────────────────────────────────────────────
function ShiftDetail({ doc, day, onClose }) {
  const { appts, pats } = useC();
  const dayAppts = appts.filter(a => a.doctorId === doc.id && a.status !== "Cancelled");
  const docPats = pats.filter(p => p.doctorId === doc.id && !["Discharged","Outpatient"].includes(p.status));
  const sc = shiftCol(doc.shift);

  return (
    <div>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 20 }}>
        <Av src={doc.img} name={doc.name} size={60} />
        <div>
          <div style={{ fontWeight: 900, fontSize: 17, color: C.navy }}>{doc.name}</div>
          <div style={{ color: C.teal, fontWeight: 700, marginTop: 2 }}>{doc.spec} · {doc.dept}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: sc.bg, color: sc.c, border: `1px solid ${sc.border}` }}>🕐 {doc.shift}</span>
            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: doc.status === "Available" ? C.gbg : "#fde8e8", color: doc.status === "Available" ? C.gr : C.re }}>
              {doc.status}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        {[
          ["📋 Appointments", dayAppts.length, C.bl],
          ["👥 Active Patients", docPats.length, C.teal],
          ["⭐ Rating", doc.rating, C.am],
          ["🏅 Experience", `${doc.exp}y`, C.navy],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: C.tf, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.bo}`, textAlign: "center" }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: c }}>{v}</div>
            <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      {dayAppts.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Scheduled Appointments</div>
          {dayAppts.slice(0, 5).map(a => (
            <div key={a.id} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 10, border: `1px solid ${a.priority === "Urgent" ? C.re : C.bo}`, marginBottom: 7, background: a.priority === "Urgent" ? "#fff8f8" : C.tf }}>
              <span style={{ fontSize: 16 }}>{a.priority === "Urgent" ? "🚨" : "📅"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>{a.name}</div>
                <div style={{ fontSize: 11, color: C.mu }}>{a.time} · {a.treatment} · {a.room || "—"}</div>
              </div>
              <Badge s={a.status} />
            </div>
          ))}
        </div>
      )}

      {docPats.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 10 }}>Active Patients</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {docPats.map(p => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 20, background: p.status === "Critical" ? "#fde8e8" : C.bbg, border: `1px solid ${p.status === "Critical" ? C.re : C.bo}` }}>
                <Av src={p.img} name={p.name} size={20} />
                <span style={{ fontSize: 11, fontWeight: 700, color: p.status === "Critical" ? C.re : C.navy }}>{p.name}</span>
                {p.status === "Critical" && <span style={{ fontSize: 11 }}>🚨</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Schedule() {
  const { docs, setDocs, appts, toast } = useC();
  const [weekOffset, setWeekOffset] = useState(0);
  const [search, setSrch] = useState("");
  const [specFilter, setSpec] = useState("All");
  const [selShift, setSelShift] = useState(null); // { doc, day }
  const [editDoc, setEditDoc] = useState(null);
  const [view, setView] = useState("week"); // week | day

  const weekDays = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const today = "Thu"; // static for demo

  const specs = ["All", ...Array.from(new Set(docs.map(d => d.spec)))];

  const filteredDocs = useMemo(() => {
    const q = search.toLowerCase();
    return docs.filter(d => {
      const matchSearch = [d.name, d.spec, d.dept].join(" ").toLowerCase().includes(q);
      const matchSpec = specFilter === "All" || d.spec === specFilter;
      return matchSearch && matchSpec;
    });
  }, [docs, search, specFilter]);

  const conflicts = useMemo(() => findConflicts(docs, appts, weekDays), [docs, appts, weekDays]);

  const toggleDay = (docId, day) => {
    setDocs(prev => prev.map(d => d.id === docId ? { ...d, sch: { ...d.sch, [day]: !d.sch?.[day] } } : d));
    toast("Schedule updated.", "success");
  };

  // Per-day doctor counts
  const dayCounts = weekDays.map(wd => ({
    ...wd,
    count: docs.filter(d => d.sch?.[wd.key]).length,
    available: docs.filter(d => d.sch?.[wd.key] && d.status === "Available").length,
  }));

  const maxCount = Math.max(...dayCounts.map(d => d.count), 1);
  const totalShifts = docs.reduce((s, d) => s + Object.values(d.sch || {}).filter(Boolean).length, 0);
  const fullyStaffedDays = dayCounts.filter(d => d.count >= 4).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ─ Header ─ */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: C.navy, margin: 0 }}>Doctors Schedule</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>
            Week of {weekDays[0].full} – {weekDays[6].full} 2028 · {totalShifts} shift slots active
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn ch="‹ Prev" v="outline" sz="sm" onClick={() => setWeekOffset(w => w - 1)} />
          <Btn ch="This Week" v="ghost" sz="sm" onClick={() => setWeekOffset(0)} />
          <Btn ch="Next ›" v="outline" sz="sm" onClick={() => setWeekOffset(w => w + 1)} />
        </div>
      </div>

      {/* ─ Stats row ─ */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "Total Doctors", value: docs.length, icon: "🩺", color: C.navy },
          { label: "On Duty Today", value: docs.filter(d => d.sch?.[today]).length, icon: "✅", color: C.gr },
          { label: "Off Today", value: docs.filter(d => !d.sch?.[today]).length, icon: "🔴", color: C.re },
          { label: "Fully Staffed Days", value: `${fullyStaffedDays}/7`, icon: "📅", color: C.teal },
          { label: "Schedule Conflicts", value: conflicts.filter(c => c.severity === "critical").length, icon: "⚠️", color: conflicts.some(c => c.severity === "critical") ? C.re : C.gr },
        ].map(s => (
          <div key={s.label} style={{ ...card, flex: 1, padding: "14px 16px", borderTop: `3px solid ${s.color}`, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ fontSize: 22 }}>{s.icon}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 22, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5, marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─ Conflicts banner ─ */}
      {conflicts.length > 0 && (
        <div style={{ background: "#fff8f5", border: `1.5px solid #f5d98a`, borderRadius: 14, padding: "14px 18px" }}>
          <div style={{ fontWeight: 800, color: C.am, fontSize: 13, marginBottom: 8 }}>⚠️ Schedule Alerts ({conflicts.length})</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {conflicts.map((c, i) => (
              <div key={i} style={{ padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: c.severity === "critical" ? "#fde8e8" : C.abg, color: c.severity === "critical" ? C.re : C.am, border: `1px solid ${c.severity === "critical" ? "#f5b8b8" : "#f5d98a"}` }}>
                {c.severity === "critical" ? "🚨" : "⚠️"} {c.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─ Filters ─ */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Srch val={search} set={setSrch} ph="Search by name or specialty…" w={240} />
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
          {specs.map(s => (
            <button key={s} onClick={() => setSpec(s)} style={{
              padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
              border: `1.5px solid ${specFilter === s ? C.teal : C.bo}`,
              background: specFilter === s ? C.teal : C.wh,
              color: specFilter === s ? "#fff" : C.sl,
              fontWeight: 600, fontSize: 11.5, transition: "all .15s"
            }}>{s}</button>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 12, fontSize: 11, color: C.mu, marginLeft: "auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 16, height: 12, background: C.teal, borderRadius: 3, display: "inline-block" }} /> On shift
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 16, height: 12, background: C.tb, borderRadius: 3, border: `1px solid ${C.tl}`, display: "inline-block" }} /> Today
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 13 }}>—</span> Off
          </div>
        </div>
      </div>

      {/* ─ Main Schedule Grid ─ */}
      <div style={{ ...card, overflowX: "auto", padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "16px 18px", color: C.mu, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: .6, borderBottom: `2px solid ${C.bo}`, minWidth: 230, background: C.wh }}>
                Doctor
              </th>
              {weekDays.map(wd => (
                <th key={wd.key} style={{
                  textAlign: "center", padding: "14px 8px", fontWeight: 700, fontSize: 11,
                  textTransform: "uppercase", letterSpacing: .5,
                  borderBottom: `2px solid ${C.bo}`, minWidth: 100,
                  background: wd.key === today ? C.tb : C.wh,
                  color: wd.key === today ? C.teal : C.mu,
                  borderLeft: `1px solid ${C.bo}`
                }}>
                  <div>{wd.label}</div>
                  <div style={{ fontWeight: 500, fontSize: 10, opacity: .8, marginTop: 1 }}>{wd.full}</div>
                  {wd.key === today && <div style={{ fontSize: 9, fontWeight: 800, color: C.teal, marginTop: 2, textTransform: "none", letterSpacing: 0 }}>TODAY</div>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredDocs.map((doc, ri) => {
              const sc = shiftCol(doc.shift);
              return (
                <tr key={doc.id} style={{ borderBottom: `1px solid ${C.tf}`, transition: "background .1s" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.ow}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 18px", background: "inherit" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                      <div style={{ position: "relative", flexShrink: 0 }}>
                        <Av src={doc.img} name={doc.name} size={36} />
                        <span style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: C.navy, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.name}</div>
                        <div style={{ fontSize: 11, color: C.teal, fontWeight: 600 }}>{doc.spec}</div>
                        <div style={{ fontSize: 10, color: C.mu, marginTop: 1 }}>{doc.shift}</div>
                      </div>
                    </div>
                  </td>
                  {weekDays.map(wd => {
                    const on = doc.sch?.[wd.key];
                    return (
                      <td key={wd.key} style={{
                        textAlign: "center", padding: "8px 5px",
                        background: wd.key === today ? C.tb + "80" : "inherit",
                        borderLeft: `1px solid ${C.bo}`
                      }}>
                        {on ? (
                          <div
                            onClick={() => setSelShift({ doc, day: wd })}
                            style={{
                              background: sc.bg, color: sc.c, border: `1.5px solid ${sc.border}`,
                              borderRadius: 10, padding: "5px 6px", fontSize: 10.5, fontWeight: 700,
                              cursor: "pointer", transition: "all .15s", lineHeight: 1.3
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.06)"; e.currentTarget.style.boxShadow = "0 3px 10px rgba(0,0,0,.12)"; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
                            title={`${doc.name} · ${doc.shift} · Click for details`}
                          >
                            {doc.shift.split("–")[0]}
                            <br />
                            <span style={{ fontSize: 9, opacity: .8 }}>–{doc.shift.split("–")[1]}</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => toggleDay(doc.id, wd.key)}
                            style={{ background: "none", border: "none", cursor: "pointer", color: C.gh, fontSize: 14, padding: 4 }}
                            title={`Add ${doc.name} on ${wd.label}`}
                          >
                            <span style={{ transition: "color .15s" }} onMouseEnter={e => e.currentTarget.style.color = C.teal} onMouseLeave={e => e.currentTarget.style.color = C.gh}>+</span>
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {filteredDocs.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: C.mu }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
                <div style={{ fontWeight: 700 }}>No doctors match your search</div>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ─ Daily Coverage Summary ─ */}
      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: 14, color: C.navy, marginBottom: 14 }}>Daily Coverage Summary</div>
        <div style={{ display: "flex", gap: 10 }}>
          {dayCounts.map(dc => {
            const coverageLevel = dc.count === 0 ? "critical" : dc.count <= 2 ? "warning" : dc.count <= 4 ? "moderate" : "good";
            const coverageColor = { critical: C.re, warning: C.am, moderate: C.teal, good: C.gr }[coverageLevel];
            const coverageBg = { critical: "#fde8e8", warning: C.abg, moderate: C.tb, good: C.gbg }[coverageLevel];
            const isToday = dc.key === today;
            return (
              <div key={dc.key} style={{
                flex: 1, textAlign: "center", padding: "14px 8px", borderRadius: 14,
                background: isToday ? C.tb : coverageBg,
                border: `2px solid ${isToday ? C.teal : coverageColor + "40"}`,
                transition: "all .2s"
              }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: isToday ? C.teal : coverageColor, marginBottom: 2, textTransform: "uppercase", letterSpacing: .5 }}>
                  {dc.label}
                </div>
                <div style={{ fontSize: 10, color: C.mu, marginBottom: 6 }}>{dc.full}</div>
                <div style={{ fontWeight: 900, fontSize: 24, color: coverageColor, lineHeight: 1 }}>{dc.count}</div>
                <div style={{ fontSize: 10, color: C.mu, marginTop: 2 }}>doctors</div>
                <CoverageBar count={dc.count} max={maxCount} />
                {isToday && <div style={{ fontSize: 9, fontWeight: 800, color: C.teal, marginTop: 4, textTransform: "uppercase" }}>TODAY</div>}
                {dc.count === 0 && <div style={{ fontSize: 9, fontWeight: 800, color: C.re, marginTop: 2 }}>⚠️ EMPTY</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* ─ Shift Types Legend ─ */}
      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: 14, color: C.navy, marginBottom: 12 }}>Shift Types in Use This Week</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {Array.from(new Set(docs.map(d => d.shift))).sort().map(shift => {
            const sc = shiftCol(shift);
            const docCount = docs.filter(d => d.shift === shift).length;
            return (
              <div key={shift} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 12, background: sc.bg, border: `1.5px solid ${sc.border}` }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: sc.c, flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: sc.c }}>{shift}</span>
                <span style={{ fontSize: 11, color: sc.c, opacity: .7 }}>({docCount} doctor{docCount !== 1 ? "s" : ""})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─ Shift Detail Modal ─ */}
      {selShift && (
        <Modal
          title={`${selShift.doc.name}`}
          sub={`${selShift.day.label} ${selShift.day.full} 2028 · ${selShift.doc.shift}`}
          onClose={() => setSelShift(null)}
          width={620}
        >
          <ShiftDetail doc={selShift.doc} day={selShift.day} onClose={() => setSelShift(null)} />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${C.bo}`, marginTop: 16 }}>
            <Btn ch="Remove from Day" v="danger" sz="sm" onClick={() => {
              toggleDay(selShift.doc.id, selShift.day.key);
              setSelShift(null);
            }} />
            <Btn ch="Close" v="outline" onClick={() => setSelShift(null)} />
          </div>
        </Modal>
      )}
    </div>
  );
}
