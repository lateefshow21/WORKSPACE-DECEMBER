import { C, card } from "../shared";
import { useC } from "../shared";
import { Btn, Av, Badge } from "../components";

export default function Schedule() {
  const { docs } = useC();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today = "Thu";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Doctors Schedule</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>Week of 15–21 July 2028</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn ch="‹ Previous" v="outline" />
          <Btn ch="Today"      v="ghost" />
          <Btn ch="Next ›"     v="outline" />
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 12, color: C.mu }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 20, height: 14, background: C.teal, borderRadius: 4, display: "inline-block" }} /> Active Shift</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ fontSize: 14 }}>—</span> Day Off</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 20, height: 14, background: C.tb, borderRadius: 4, display: "inline-block", border: `1px solid ${C.tl}` }} /> Today</div>
      </div>
      <div style={{ ...card, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr>
            <th style={{ textAlign: "left", padding: "14px 16px", color: C.mu, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: .6, borderBottom: `2px solid ${C.bo}`, minWidth: 220 }}>Doctor</th>
            {days.map((d, i) => (
              <th key={d} style={{ textAlign: "center", padding: "14px 10px", color: d === today ? C.teal : C.mu, fontWeight: 700, fontSize: 11, textTransform: "uppercase", borderBottom: `2px solid ${C.bo}`, minWidth: 95, background: d === today ? C.tb : "transparent" }}>
                {d}<br /><span style={{ fontWeight: 400, fontSize: 10, opacity: .8 }}>{15 + i} Jul</span>
              </th>
            ))}
          </tr></thead>
          <tbody>
            {docs.map(doc => (
              <tr key={doc.id} style={{ borderBottom: `1px solid ${C.tf}` }}>
                <td style={{ padding: "13px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                    <div style={{ position: "relative" }}>
                      <Av src={doc.img} name={doc.name} size={36} />
                      <span style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: doc.status === "Available" ? C.gl : C.rl, border: "2px solid white" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>{doc.name}</div>
                      <div style={{ fontSize: 11, color: C.teal }}>{doc.spec}</div>
                    </div>
                  </div>
                </td>
                {days.map(d => {
                  const on = doc.sch?.[d];
                  return (
                    <td key={d} style={{ textAlign: "center", padding: "10px 6px", background: d === today ? C.tb : "transparent" }}>
                      {on
                        ? <div style={{ background: C.teal, color: "#fff", borderRadius: 10, padding: "6px 8px", fontSize: 11, fontWeight: 700, display: "inline-block", cursor: "pointer", transition: "transform .15s" }}
                            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                            onMouseLeave={e => e.currentTarget.style.transform = ""}>{doc.shift}</div>
                        : <span style={{ fontSize: 13, color: C.gh }}>—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {days.map((d, i) => {
          const on = docs.filter(doc => doc.sch?.[d]).length;
          return (
            <div key={d} style={{ ...card, flex: 1, padding: "14px 10px", textAlign: "center", borderTop: `3px solid ${d === today ? C.teal : on >= 5 ? C.gr : on >= 3 ? C.am : C.re}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.mu, marginBottom: 4 }}>{d}</div>
              <div style={{ fontWeight: 800, fontSize: 20, color: C.navy }}>{on}</div>
              <div style={{ fontSize: 10, color: C.mu }}>doctors</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
