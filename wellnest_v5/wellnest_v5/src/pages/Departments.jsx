import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, CartesianGrid } from "recharts";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, Confirm, FIn, Srch, TH, Pager, IF, Tabs, Empty, SH, PBar } from "../components/ui";

const DEPT_ICONS = { "General Medicine": "🩺", Cardiology: "❤️", Orthopedics: "🦴", Pediatrics: "👶", Dermatology: "🔬", Neurology: "🧠", Oncology: "🎗️", Emergency: "🚨", Ophthalmology: "👁️", "General Surgery": "🔪", Psychiatry: "🧘", "Obstetrics & Gynaecology": "🤰" };
const DEPT_COLORS = { "General Medicine": C.teal, Cardiology: C.re, Orthopedics: C.bl, Pediatrics: C.am, Dermatology: C.pu, Neurology: C.navy, Oncology: C.gr, Emergency: C.rl, Ophthalmology: C.cy, "General Surgery": C.or, Psychiatry: C.pi, "Obstetrics & Gynaecology": C.pi };

function DeptDetail({ dept, onClose, onEdit, onDelete, pats, docs, nurses, toast, navigate }) {
  const [tab, setTab] = useState("overview");
  const dPats = pats.filter(p => p.dept === dept.name);
  const dDocs = docs.filter(d => d.dept === dept.name);
  const dNurses = nurses.filter(n => n.dept === dept.name);
  const dColor = DEPT_COLORS[dept.name] || C.teal;
  const head = docs.find(d => d.id === dept.headId);
  const occupancy = dept.beds > 0 ? Math.round((dept.occupied / dept.beds) * 100) : 0;
  const budgetPct = dept.budget > 0 ? Math.round((dept.spent / dept.budget) * 100) : 0;

  const TABS = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "patients", label: "Patients", icon: "👥", count: dPats.length },
    { id: "staff", label: "Staff", icon: "🩺", count: dDocs.length + dNurses.length },
    { id: "metrics", label: "Performance", icon: "📈" },
  ];

  return (
    <Modal title={`${DEPT_ICONS[dept.name] || "🏥"} ${dept.name}`} sub={`${dept.building} · Ext. ${dept.ext}`} onClose={onClose} width={820}>
      {/* Header banner */}
      <div style={{ background: `linear-gradient(135deg,${dColor}12,${C.tb})`, borderRadius: 18, padding: "18px 22px", marginBottom: 20, border: `1px solid ${dColor}25` }}>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {[
            { l: "Beds Occupied", v: `${dept.occupied}/${dept.beds}`, sub: `${occupancy}%`, c: occupancy >= 90 ? C.re : occupancy >= 75 ? C.am : C.gr },
            { l: "Patients Today", v: dPats.length, sub: "assigned", c: dColor },
            { l: "Doctors", v: dDocs.length, sub: "in dept.", c: C.teal },
            { l: "Nurses", v: dNurses.length, sub: "in dept.", c: C.gr },
            { l: "Budget Used", v: `${budgetPct}%`, sub: `$${(dept.spent / 1000).toFixed(0)}k/$${(dept.budget / 1000).toFixed(0)}k`, c: budgetPct > 90 ? C.re : budgetPct > 75 ? C.am : C.gr },
            { l: "Avg LOS", v: `${dept.avgLOS}d`, sub: "avg stay", c: C.navy },
          ].map(m => (
            <div key={m.l} style={{ flex: 1, minWidth: 100 }}>
              <div style={{ fontWeight: 900, fontSize: 22, color: m.c, lineHeight: 1 }}>{m.v}</div>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 600 }}>{m.sub}</div>
              <div style={{ fontSize: 10, color: C.gh, textTransform: "uppercase", letterSpacing: .5, marginTop: 2 }}>{m.l}</div>
            </div>
          ))}
        </div>
        {/* Bed occupancy bar */}
        <div style={{ marginTop: 16 }}>
          <div style={{ height: 8, background: "rgba(255,255,255,.3)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${occupancy}%`, height: "100%", background: occupancy >= 90 ? C.re : occupancy >= 75 ? C.am : dColor, borderRadius: 6, transition: "width .5s" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.mu, marginTop: 4 }}>
            <span>Bed Occupancy: {occupancy}%</span>
            <span>{dept.beds - dept.occupied} beds available</span>
          </div>
        </div>
      </div>

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <IF label="Building / Location" value={`${dept.building} · ${dept.location}`} />
            <IF label="Phone" value={`${dept.phone} (Ext. ${dept.ext})`} />
            <IF label="Total Beds" value={dept.beds} />
            <IF label="Occupied Beds" value={dept.occupied} />
            <IF label="Target Patients/month" value={dept.targetPatients} />
            <IF label="Actual Patients/month" value={dept.actualPatients} />
            <IF label="Avg Length of Stay" value={`${dept.avgLOS} days`} />
          </div>
          <div>
            <IF label="Annual Budget" value={`$${dept.budget?.toLocaleString()}`} />
            <IF label="Budget Spent" value={`$${dept.spent?.toLocaleString()}`} />
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>Budget Utilisation</div>
              <div style={{ height: 8, background: C.bo, borderRadius: 6, overflow: "hidden", marginBottom: 4 }}>
                <div style={{ width: `${budgetPct}%`, height: "100%", background: budgetPct > 90 ? C.re : budgetPct > 75 ? C.am : C.gr, borderRadius: 6 }} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: budgetPct > 90 ? C.re : budgetPct > 75 ? C.am : C.gr }}>{budgetPct}% of annual budget used</div>
            </div>
            {head && (
              <div>
                <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Department Head</div>
                <div onClick={() => { onClose(); navigate("/doctors"); }} style={{ display: "flex", gap: 10, padding: "12px 14px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                  onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                  <Av src={head.img} name={head.name} size={40} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{head.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{head.spec} · {head.exp}y exp</div>
                  </div>
                  <Badge s={head.status} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "patients" && (
        <div>
          {dPats.length === 0 ? <Empty icon="👥" title="No patients in this department" /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {dPats.map(p => (
                <div key={p.id} onClick={() => { onClose(); navigate("/patients"); }} style={{ display: "flex", gap: 12, padding: "12px 14px", borderRadius: 13, background: p.status === "Critical" ? "#fff8f8" : C.tf, border: `1.5px solid ${p.status === "Critical" ? "#fca5a5" : C.bo}`, cursor: "pointer", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateX(3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; }}>
                  <Av src={p.img} name={p.name} size={38} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: C.mu }}>{p.diagnosis} · {p.room} · Admitted {p.admitted}</div>
                  </div>
                  <Badge s={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "staff" && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 10 }}>Doctors ({dDocs.length})</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
            {dDocs.map(d => (
              <div key={d.id} onClick={() => { onClose(); navigate("/doctors"); }} style={{ display: "flex", gap: 10, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                <Av src={d.img} name={d.name} size={36} />
                <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>{d.name}</div><div style={{ fontSize: 10.5, color: C.mu }}>{d.spec}</div></div>
                <Badge s={d.status} />
              </div>
            ))}
          </div>
          <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 10 }}>Nurses ({dNurses.length})</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {dNurses.map(n => (
              <div key={n.id} onClick={() => { onClose(); navigate("/nurses"); }} style={{ display: "flex", gap: 10, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}`, cursor: "pointer", transition: "all .15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.tb; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.tf; }}>
                <Av src={n.img} name={n.name} size={36} />
                <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>{n.name}</div><div style={{ fontSize: 10.5, color: C.mu }}>{n.grade}</div></div>
                <Badge s={n.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "metrics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { l: "Bed Occupancy", v: occupancy, max: 100, c: occupancy >= 90 ? C.re : occupancy >= 75 ? C.am : C.gr, suffix: "%", target: "Target: <85%" },
            { l: "Budget Utilisation", v: budgetPct, max: 100, c: budgetPct > 90 ? C.re : budgetPct > 75 ? C.am : C.gr, suffix: "%", target: "Target: <85%" },
            { l: "Patient Volume vs Target", v: dept.actualPatients, max: dept.targetPatients || 1, c: dept.actualPatients >= dept.targetPatients ? C.gr : C.am, suffix: " pts", target: `Target: ${dept.targetPatients}` },
          ].map(m => (
            <div key={m.l} style={{ padding: "14px 16px", borderRadius: 14, background: C.tf, border: `1px solid ${C.bo}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>{m.l}</span>
                <div style={{ textAlign: "right" }}>
                  <span style={{ fontWeight: 900, fontSize: 20, color: m.c }}>{m.v}{m.suffix}</span>
                  <div style={{ fontSize: 10.5, color: C.mu }}>{m.target}</div>
                </div>
              </div>
              <div style={{ height: 10, background: C.bo, borderRadius: 6, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, (m.v / m.max) * 100)}%`, height: "100%", background: m.c, borderRadius: 6 }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

function DeptForm({ init, docs, onSave, onClose }) {
  const blank = { name: "", building: "Main Block", location: "", phone: "", ext: "", beds: 20, occupied: 0, budget: 0, spent: 0, headId: "", targetPatients: 0, actualPatients: 0, avgLOS: 3 };
  const [f, setF] = useState(init ? { ...blank, ...init } : blank);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <Modal title={init ? "Edit Department" : "Add Department"} onClose={onClose} width={600}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FIn label="Department Name" value={f.name} onChange={v => set("name", v)} req col="1 / -1" />
        <FIn label="Building" value={f.building} onChange={v => set("building", v)} />
        <FIn label="Floor / Location" value={f.location} onChange={v => set("location", v)} placeholder="e.g. Floor 2, East Wing" />
        <FIn label="Phone" value={f.phone} onChange={v => set("phone", v)} />
        <FIn label="Extension" value={f.ext} onChange={v => set("ext", v)} />
        <FIn label="Total Beds" value={String(f.beds)} onChange={v => set("beds", parseInt(v) || 0)} type="number" />
        <FIn label="Occupied Beds" value={String(f.occupied)} onChange={v => set("occupied", parseInt(v) || 0)} type="number" />
        <FIn label="Annual Budget ($)" value={String(f.budget)} onChange={v => set("budget", parseInt(v) || 0)} type="number" />
        <FIn label="Spent ($)" value={String(f.spent)} onChange={v => set("spent", parseInt(v) || 0)} type="number" />
        <FIn label="Department Head" value={f.headId} onChange={v => set("headId", v)} opts={[{ v: "", l: "Select doctor…" }, ...docs.map(d => ({ v: d.id, l: d.name }))]} />
        <FIn label="Avg LOS (days)" value={String(f.avgLOS)} onChange={v => set("avgLOS", parseFloat(v) || 0)} type="number" />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={init ? "Save" : "Add Department"} v="primary" onClick={() => { if (!f.name) return; onSave({ ...f, id: init?.id || "dept" + Date.now() }); }} />
      </div>
    </Modal>
  );
}

export default function Departments() {
  const { depts, setDepts, pats, docs, nurses, toast } = useC();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("cards");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [editDept, setEditDept] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const PER = 6;

  const totalBeds = depts.reduce((s, d) => s + d.beds, 0);
  const totalOccupied = depts.reduce((s, d) => s + d.occupied, 0);
  const highOccupancy = depts.filter(d => d.beds > 0 && (d.occupied / d.beds) >= 0.85);
  const totalBudget = depts.reduce((s, d) => s + (d.budget || 0), 0);
  const totalSpent = depts.reduce((s, d) => s + (d.spent || 0), 0);

  const filtered = useMemo(() => {
    if (!search) return depts;
    return depts.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));
  }, [depts, search]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  const bedData = depts.map(d => ({
    name: d.name.split(" ")[0],
    occupancy: d.beds > 0 ? Math.round((d.occupied / d.beds) * 100) : 0,
    available: d.beds - d.occupied,
    occupied: d.occupied,
  }));

  const budgetData = depts.filter(d => d.budget > 0).map(d => ({
    name: d.name.split(" ")[0],
    budget: d.budget,
    spent: d.spent,
    pct: Math.round((d.spent / d.budget) * 100),
  }));

  const save = (data) => {
    if (depts.find(d => d.id === data.id)) {
      setDepts(d => d.map(x => x.id === data.id ? { ...x, ...data } : x));
      toast("Department updated", "success");
    } else {
      setDepts(d => [data, ...d]);
      toast("Department added", "success");
    }
    setShowForm(false); setEditDept(null);
  };

  const del = (id) => {
    setDepts(d => d.filter(x => x.id !== id));
    setSel(null); setConfirm(null);
    toast("Department removed", "warn");
  };

  const TABS = [
    { id: "cards", label: "Department Cards", icon: "🏥", count: depts.length },
    { id: "beds", label: "Bed Management", icon: "🛏️" },
    { id: "budget", label: "Budget Overview", icon: "💰" },
    { id: "staffing", label: "Staff Allocation", icon: "👥" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>Departments <span style={{ fontWeight: 400, fontSize: 15, color: C.mu }}>({depts.length})</span></div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            {totalOccupied}/{totalBeds} beds · ${(totalSpent / 1000).toFixed(0)}k/${(totalBudget / 1000).toFixed(0)}k budget
            {highOccupancy.length > 0 && <span style={{ color: C.am, fontWeight: 700 }}> · ⚠️ {highOccupancy.length} dept{highOccupancy.length > 1 ? "s" : ""} high occupancy</span>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Srch val={search} set={v => { setSearch(v); setPage(1); }} ph="Search departments…" w={220} />
          <Btn ch="+ Add Department" v="primary" onClick={() => { setEditDept(null); setShowForm(true); }} />
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { l: "Total Beds", v: totalBeds, c: C.navy },
          { l: "Occupied", v: totalOccupied, c: C.teal },
          { l: "Available", v: totalBeds - totalOccupied, c: C.gr },
          { l: "High Occupancy", v: highOccupancy.length, c: highOccupancy.length > 2 ? C.re : highOccupancy.length > 0 ? C.am : C.gr },
          { l: "Budget Utilisation", v: `${totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%`, c: C.bl },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "12px 16px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      <Tabs tabs={TABS} active={tab} setActive={setTab} />

      {/* Cards tab */}
      {tab === "cards" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {paginated.map(d => {
              const dColor = DEPT_COLORS[d.name] || C.teal;
              const head = docs.find(x => x.id === d.headId);
              const occ = d.beds > 0 ? Math.round((d.occupied / d.beds) * 100) : 0;
              const budgetPct = d.budget > 0 ? Math.round((d.spent / d.budget) * 100) : 0;
              const dPats = pats.filter(p => p.dept === d.name).length;
              const dDocs = docs.filter(x => x.dept === d.name).length;
              const dNurses = nurses.filter(n => n.dept === d.name).length;
              return (
                <div key={d.id} onClick={() => setSel(d)} style={{ ...card, cursor: "pointer", transition: "all .2s", borderTop: `3px solid ${dColor}`, borderLeft: occ >= 90 ? `3px solid ${C.re}` : undefined }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = C.shm; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "flex-start" }}>
                    <div style={{ width: 46, height: 46, borderRadius: 14, background: `${dColor}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                      {DEPT_ICONS[d.name] || "🏥"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: C.navy, lineHeight: 1.3 }}>{d.name}</div>
                      <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{d.building} · Ext. {d.ext}</div>
                    </div>
                    {occ >= 90 && <span style={{ fontSize: 10, fontWeight: 700, color: C.re, background: C.rbg, padding: "2px 7px", borderRadius: 8 }}>FULL</span>}
                  </div>

                  {/* Bed occupancy */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 5 }}>
                      <span style={{ color: C.mu, fontWeight: 600 }}>Beds: {d.occupied}/{d.beds}</span>
                      <span style={{ fontWeight: 700, color: occ >= 90 ? C.re : occ >= 75 ? C.am : C.gr }}>{occ}%</span>
                    </div>
                    <div style={{ height: 6, background: C.bo, borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ width: `${occ}%`, height: "100%", background: occ >= 90 ? C.re : occ >= 75 ? C.am : dColor, borderRadius: 4 }} />
                    </div>
                  </div>

                  {/* Staff metrics */}
                  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    {[{ l: "Patients", v: dPats, ic: "👥" }, { l: "Doctors", v: dDocs, ic: "🩺" }, { l: "Nurses", v: dNurses, ic: "🩹" }].map(s => (
                      <div key={s.l} style={{ flex: 1, textAlign: "center", padding: "7px 4px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}` }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: C.navy }}>{s.v}</div>
                        <div style={{ fontSize: 9.5, color: C.mu, fontWeight: 600 }}>{s.l}</div>
                      </div>
                    ))}
                  </div>

                  {/* Budget */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                      <span style={{ color: C.mu }}>Budget: ${(d.spent / 1000).toFixed(0)}k/${(d.budget / 1000).toFixed(0)}k</span>
                      <span style={{ fontWeight: 700, color: budgetPct > 90 ? C.re : budgetPct > 75 ? C.am : C.gr }}>{budgetPct}%</span>
                    </div>
                    <div style={{ height: 4, background: C.bo, borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ width: `${Math.min(100, budgetPct)}%`, height: "100%", background: budgetPct > 90 ? C.re : budgetPct > 75 ? C.am : C.gr, borderRadius: 4 }} />
                    </div>
                  </div>

                  {/* Head */}
                  {head && (
                    <div style={{ display: "flex", gap: 8, padding: "8px 10px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}`, alignItems: "center" }}>
                      <Av src={head.img} name={head.name} size={24} />
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: C.sl, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{head.name}</span>
                      <Badge s={head.status} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={card}><Pager page={page} total={filtered.length} per={PER} set={setPage} /></div>
        </>
      )}

      {/* Bed management */}
      {tab === "beds" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={card}>
            <SH title="Bed Occupancy by Department" sub="Current occupancy rate %" />
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={bedData} margin={{ left: -10, right: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} angle={-15} textAnchor="end" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v, n) => [`${v}${n === "occupancy" ? "%" : " beds"}`, n === "occupancy" ? "Occupancy" : "Available"]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="occupancy" name="occupancy" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {bedData.map((d, i) => <Cell key={i} fill={d.occupancy >= 90 ? C.re : d.occupancy >= 75 ? C.am : C.teal} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={card}>
            <SH title="Bed Summary Table" />
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <TH cols={["Department", "Total Beds", "Occupied", "Available", "Occupancy %", "Avg LOS", "Status"]} />
              <tbody>
                {depts.map(d => {
                  const occ = d.beds > 0 ? Math.round((d.occupied / d.beds) * 100) : 0;
                  return (
                    <tr key={d.id} style={{ borderBottom: `1px solid ${C.tf}`, background: occ >= 90 ? "#fff8f8" : "transparent" }}>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <span>{DEPT_ICONS[d.name] || "🏥"}</span>
                          <span style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{d.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: C.navy }}>{d.beds}</td>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: C.teal }}>{d.occupied}</td>
                      <td style={{ padding: "11px 14px", fontWeight: 700, color: C.gr }}>{d.beds - d.occupied}</td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <div style={{ width: 60, height: 6, background: C.bo, borderRadius: 4 }}>
                            <div style={{ width: `${occ}%`, height: "100%", background: occ >= 90 ? C.re : occ >= 75 ? C.am : C.gr, borderRadius: 4 }} />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: occ >= 90 ? C.re : occ >= 75 ? C.am : C.gr }}>{occ}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px", fontSize: 12, color: C.sl }}>{d.avgLOS}d</td>
                      <td style={{ padding: "11px 14px" }}><Badge s={occ >= 90 ? "Critical" : occ >= 75 ? "High" : "In Stock"} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Budget tab */}
      {tab === "budget" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", gap: 14 }}>
            {[
              { l: "Total Budget", v: `$${(totalBudget / 1000).toFixed(0)}k`, c: C.navy },
              { l: "Total Spent", v: `$${(totalSpent / 1000).toFixed(0)}k`, c: C.teal },
              { l: "Remaining", v: `$${((totalBudget - totalSpent) / 1000).toFixed(0)}k`, c: totalBudget - totalSpent < 0 ? C.re : C.gr },
              { l: "Utilisation", v: `${totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%`, c: C.bl },
            ].map(s => (
              <div key={s.l} style={{ flex: 1, padding: "14px 18px", borderRadius: 14, background: C.wh, border: `1.5px solid ${C.bo}`, borderTop: `3px solid ${s.c}` }}>
                <div style={{ fontWeight: 900, fontSize: 22, color: s.c }}>{s.v}</div>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 600, textTransform: "uppercase", marginTop: 2 }}>{s.l}</div>
              </div>
            ))}
          </div>
          <div style={card}>
            <SH title="Budget vs Spend by Department" />
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={budgetData} margin={{ left: -10, right: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bo} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10, fill: C.mu }} axisLine={false} tickLine={false} />
                <Tooltip formatter={v => [`$${v.toLocaleString()}`, ""]} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="budget" name="Budget" fill={C.tb} radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="spent" name="Spent" fill={C.teal} radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Staffing tab */}
      {tab === "staffing" && (
        <div style={card}>
          <SH title="Staff Allocation by Department" />
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <TH cols={["Department", "Head", "Doctors", "Nurses", "Ratio", "Patients", "Pt per Nurse"]} />
            <tbody>
              {depts.map(d => {
                const head = docs.find(x => x.id === d.headId);
                const dDocs = docs.filter(x => x.dept === d.name).length;
                const dNurses = nurses.filter(n => n.dept === d.name).length;
                const dPats = pats.filter(p => p.dept === d.name).length;
                const ratio = dNurses > 0 ? (dPats / dNurses).toFixed(1) : "—";
                return (
                  <tr key={d.id} style={{ borderBottom: `1px solid ${C.tf}`, cursor: "pointer", transition: "background .12s" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.tf}
                    onMouseLeave={e => e.currentTarget.style.background = ""}
                    onClick={() => setSel(d)}>
                    <td style={{ padding: "11px 14px" }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span>{DEPT_ICONS[d.name] || "🏥"}</span>
                        <span style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{d.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      {head ? (
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <Av src={head.img} name={head.name} size={24} />
                          <span style={{ fontSize: 11.5, color: C.sl }}>{head.name.replace("Dr. ", "")}</span>
                        </div>
                      ) : <span style={{ color: C.gh, fontSize: 12 }}>Unassigned</span>}
                    </td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: C.teal, fontSize: 14 }}>{dDocs}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: C.gr, fontSize: 14 }}>{dNurses}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: C.navy }}>{dDocs}:{dNurses}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: C.navy }}>{dPats}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: parseFloat(ratio) > 8 ? C.re : parseFloat(ratio) > 5 ? C.am : C.gr }}>{ratio}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {sel && <DeptDetail dept={sel} onClose={() => setSel(null)} onEdit={d => { setSel(null); setEditDept(d); setShowForm(true); }} onDelete={id => { setSel(null); setConfirm(id); }} pats={pats} docs={docs} nurses={nurses} toast={toast} navigate={navigate} />}
      {showForm && <DeptForm init={editDept} docs={docs} onSave={save} onClose={() => { setShowForm(false); setEditDept(null); }} />}
      {confirm && <Confirm title="Remove Department" msg="Are you sure you want to remove this department?" onOk={() => del(confirm)} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
