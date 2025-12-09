import { useEffect, useState } from "react";
import { C, card } from "../theme";
import { SCFG } from "../data";

// ─── BADGE ────────────────────────────────────────────────────────────────────
export const Badge = ({ s, sz = "sm" }) => {
  const cf = SCFG[s] || { c: C.sl, bg: "#eceff1" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: sz === "sm" ? "3px 10px" : "5px 14px", borderRadius: 20, fontSize: sz === "sm" ? 11 : 12, fontWeight: 700, background: cf.bg, color: cf.c, whiteSpace: "nowrap" }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cf.c, flexShrink: 0 }} />
      {s}
    </span>
  );
};

// ─── BUTTON ───────────────────────────────────────────────────────────────────
export const Btn = ({ ch, onClick, v = "ghost", sz = "md", dis = false, style: ex = {}, title }) => {
  const vs = {
    primary: { background: C.grd, color: "#fff", border: "none", boxShadow: "0 4px 14px rgba(0,184,169,.35)" },
    ghost: { background: C.tb, color: C.teal, border: "none", boxShadow: "none" },
    outline: { background: "transparent", color: C.sl, border: `1.5px solid ${C.bo}`, boxShadow: "none" },
    danger: { background: C.rbg, color: C.re, border: "none", boxShadow: "none" },
    dark: { background: C.navy, color: "#fff", border: "none", boxShadow: "0 4px 14px rgba(15,41,68,.3)" },
    amber: { background: C.abg, color: C.am, border: "none", boxShadow: "none" },
    green: { background: C.gbg, color: C.gr, border: "none", boxShadow: "none" },
    purple: { background: C.pbg, color: C.pu, border: "none", boxShadow: "none" },
    blue: { background: C.bbg, color: C.bl, border: "none", boxShadow: "none" },
  };
  const szs = { sm: { padding: "5px 13px", fontSize: 12 }, md: { padding: "9px 18px", fontSize: 13 }, lg: { padding: "12px 24px", fontSize: 14 } };
  return (
    <button onClick={onClick} disabled={dis} title={title} style={{ ...szs[sz], borderRadius: 11, cursor: dis ? "not-allowed" : "pointer", fontWeight: 700, fontFamily: "inherit", transition: "all .2s", opacity: dis ? .5 : 1, ...vs[v], ...ex }}>
      {ch}
    </button>
  );
};

// ─── FORM INPUT ───────────────────────────────────────────────────────────────
export const FIn = ({ label, value, onChange, type = "text", placeholder, opts, ta, req, helper, col, rows = 3 }) => (
  <div style={{ marginBottom: 16, gridColumn: col }}>
    {label && <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>{label}{req && <span style={{ color: C.re }}> *</span>}</label>}
    {ta
      ? <textarea value={value} onChange={e => onChange(e.target.value)} rows={rows} placeholder={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, resize: "vertical", fontFamily: "inherit", color: C.navy, lineHeight: 1.5, boxSizing: "border-box" }} />
      : opts
        ? <select value={value} onChange={e => onChange(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, color: C.navy, boxSizing: "border-box" }}>
          {opts.map(o => typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, color: C.navy, boxSizing: "border-box" }} />
    }
    {helper && <div style={{ fontSize: 11, color: C.mu, marginTop: 4 }}>{helper}</div>}
  </div>
);

// ─── SEARCH ───────────────────────────────────────────────────────────────────
export const Srch = ({ val, set, ph, w = 220 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.wh, borderRadius: 13, padding: "9px 14px", border: `1.5px solid ${C.bo}`, width: w, boxSizing: "border-box", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,90,80,.04)" }}>
    <svg width={15} height={15} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><circle cx={11} cy={11} r={8} /><path d="m21 21-4.35-4.35" /></svg>
    <input value={val} onChange={e => set(e.target.value)} placeholder={ph || "Search…"} style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, color: C.navy, width: "100%" }} />
    {val && <button onClick={() => set("")} style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>}
  </div>
);

// ─── MODAL ────────────────────────────────────────────────────────────────────
export function Modal({ title, sub, onClose, children, width = 620 }) {
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,37,64,.58)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, overflowY: "auto" }} onClick={onClose}>
      <div style={{ background: C.wh, borderRadius: 24, maxWidth: width, width: "100%", maxHeight: "95vh", overflowY: "auto", boxShadow: C.shl }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "22px 28px 18px", borderBottom: `1px solid ${C.bo}`, position: "sticky", top: 0, background: C.wh, zIndex: 1, borderRadius: "24px 24px 0 0" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: C.navy }}>{title}</div>
            {sub && <div style={{ fontSize: 12, color: C.mu, marginTop: 3 }}>{sub}</div>}
          </div>
          <button onClick={onClose} style={{ background: C.tf, border: `1px solid ${C.bo}`, cursor: "pointer", width: 34, height: 34, borderRadius: 11, color: C.mu, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontWeight: 300, transition: "all .15s" }} onMouseEnter={e => { e.currentTarget.style.background = C.rbg; e.currentTarget.style.color = C.re; }} onMouseLeave={e => { e.currentTarget.style.background = C.tf; e.currentTarget.style.color = C.mu; }}>×</button>
        </div>
        <div style={{ padding: 28 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── CONFIRM DIALOG ───────────────────────────────────────────────────────────
export function Confirm({ title, msg, onOk, onCancel, v = "danger", okLabel = "Confirm" }) {
  return (
    <Modal title={title} onClose={onCancel} width={440}>
      <div style={{ display: "flex", gap: 14, padding: "4px 0 20px" }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: v === "danger" ? C.rbg : C.abg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
          {v === "danger" ? "⚠️" : "❓"}
        </div>
        <p style={{ fontSize: 14, color: C.sl, lineHeight: 1.7, marginTop: 4 }}>{msg}</p>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onCancel} />
        <Btn ch={okLabel} v={v} onClick={onOk} />
      </div>
    </Modal>
  );
}

// ─── INFO FIELD ───────────────────────────────────────────────────────────────
export const IF = ({ label, value }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 13.5, color: C.navy, fontWeight: 500 }}>{value || <span style={{ color: C.gh }}>—</span>}</div>
  </div>
);

// ─── TOASTS ───────────────────────────────────────────────────────────────────
export function Toasts({ items }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, display: "flex", flexDirection: "column", gap: 10, pointerEvents: "none" }}>
      {items.map(t => (
        <div key={t.id} style={{ background: t.type === "error" ? C.rbg : t.type === "warn" ? C.abg : C.gbg, color: t.type === "error" ? C.re : t.type === "warn" ? C.am : C.gr, border: `1px solid ${t.type === "error" ? "#f5b8b8" : t.type === "warn" ? "#f5d98a" : "#a7dfc0"}`, borderRadius: 14, padding: "13px 18px", fontSize: 13, fontWeight: 600, boxShadow: C.shm, display: "flex", alignItems: "center", gap: 10, minWidth: 280, maxWidth: 380, animation: "fadeInUp .3s ease" }}>
          <span style={{ fontSize: 18 }}>{t.type === "error" ? "❌" : t.type === "warn" ? "⚠️" : "✅"}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

// ─── PAGER ────────────────────────────────────────────────────────────────────
export const Pager = ({ page, total, per, set }) => {
  const pages = Math.max(1, Math.ceil(total / per));
  if (pages <= 1) return null;
  const range = Array.from({ length: pages }, (_, i) => i + 1).filter(p => p === 1 || p === pages || Math.abs(p - page) <= 1);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, paddingTop: 14, borderTop: `1px solid ${C.tf}` }}>
      <span style={{ fontSize: 12, color: C.mu }}>Showing {Math.min((page - 1) * per + 1, total)}–{Math.min(page * per, total)} of {total}</span>
      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <Btn ch="‹" v="outline" sz="sm" onClick={() => set(p => Math.max(1, p - 1))} dis={page === 1} />
        {range.map((p, i) => (
          <>
            {i > 0 && range[i] - range[i - 1] > 1 && <span key={`e${i}`} style={{ color: C.mu, fontSize: 12 }}>…</span>}
            <button key={p} onClick={() => set(p)} style={{ width: 32, height: 32, borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, background: page === p ? C.teal : C.tf, color: page === p ? "#fff" : C.sl, fontFamily: "inherit", transition: "all .15s" }}>{p}</button>
          </>
        ))}
        <Btn ch="›" v="outline" sz="sm" onClick={() => set(p => Math.min(pages, p + 1))} dis={page === pages} />
      </div>
    </div>
  );
};

// ─── AVATAR ───────────────────────────────────────────────────────────────────
export const Av = ({ src, name, size = 36 }) => {
  const ini = (name || "?").split(" ").map(n => n[0]).slice(0, 2).join("");
  return src
    ? <img src={src} alt={name} style={{ width: size, height: size, borderRadius: "50%", border: `2px solid ${C.tl}`, objectFit: "cover", flexShrink: 0 }} />
    : <div style={{ width: size, height: size, borderRadius: "50%", background: C.grd, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * .36, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{ini}</div>;
};

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
export const PBar = ({ val, max, color, showLabel = true }) => {
  const pct = Math.min(100, max > 0 ? Math.round((val / max) * 100) : 0);
  const col = color || (pct > 85 ? C.rl : pct > 65 ? C.am : C.teal);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 7, background: C.tb, borderRadius: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: col, borderRadius: 6, transition: "width .5s" }} />
      </div>
      {showLabel && <span style={{ fontSize: 12, fontWeight: 700, color: col, minWidth: 36, textAlign: "right" }}>{pct}%</span>}
    </div>
  );
};

// ─── TABLE HEADER ─────────────────────────────────────────────────────────────
export const TH = ({ cols }) => (
  <thead>
    <tr style={{ background: `linear-gradient(to right, ${C.tf}, ${C.wh})` }}>
      {cols.map(h => (
        <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: C.mu, fontWeight: 700, fontSize: 10.5, textTransform: "uppercase", letterSpacing: .7, borderBottom: `2px solid ${C.bo}`, whiteSpace: "nowrap" }}>{h}</th>
      ))}
    </tr>
  </thead>
);

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export const StatCard = ({ label, value, icon, color, sub, change, pos, onClick, gradient }) => (
  <div onClick={onClick} style={{ ...card, flex: 1, minWidth: 0, position: "relative", overflow: "hidden", cursor: onClick ? "pointer" : "default", transition: "all .22s", borderTop: `3px solid ${color}` }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = C.shm; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = C.shc; } }}>
    <div style={{ position: "absolute", top: -25, right: -25, width: 100, height: 100, borderRadius: "50%", background: `${color}10`, pointerEvents: "none" }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
      <div style={{ width: 46, height: 46, borderRadius: 14, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{icon}</div>
      {change && <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: pos ? C.gbg : C.rbg, color: pos ? C.gr : C.re }}>{pos ? "↑" : "↓"} {change}</span>}
    </div>
    <div style={{ fontWeight: 900, fontSize: 30, color: C.navy, marginBottom: 3, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 12, color: C.mu, fontWeight: 600 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: C.gh, marginTop: 3 }}>{sub}</div>}
    {onClick && <div style={{ fontSize: 11, color, marginTop: 8, fontWeight: 700 }}>View all →</div>}
  </div>
);

// ─── SECTION HEADER ──────────────────────────────────────────────────────────
export const SH = ({ title, sub, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
    <div>
      <div style={{ fontWeight: 800, fontSize: 16, color: C.navy }}>{title}</div>
      {sub && <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{sub}</div>}
    </div>
    {action}
  </div>
);

// ─── RISK BADGE ───────────────────────────────────────────────────────────────
export const RiskBadge = ({ level }) => {
  const cfg = { Critical: { c: C.re, bg: C.rbg, icon: "🔴" }, High: { c: C.rl, bg: "#fff1f0", icon: "🟠" }, Medium: { c: C.am, bg: C.abg, icon: "🟡" }, Low: { c: C.gr, bg: C.gbg, icon: "🟢" } };
  const s = cfg[level] || cfg.Low;
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: s.bg, color: s.c }}>{s.icon} {level}</span>;
};

// ─── MINI METRIC ─────────────────────────────────────────────────────────────
export const MM = ({ icon, label, value, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: C.tf, borderRadius: 12, border: `1px solid ${C.bo}` }}>
    <span style={{ fontSize: 18 }}>{icon}</span>
    <div>
      <div style={{ fontWeight: 800, fontSize: 18, color: color || C.navy, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, marginTop: 1 }}>{label}</div>
    </div>
  </div>
);

// ─── TABS ─────────────────────────────────────────────────────────────────────
export const Tabs = ({ tabs, active, setActive }) => (
  <div style={{ display: "flex", gap: 0, borderBottom: `2px solid ${C.bo}`, marginBottom: 20 }}>
    {tabs.map(t => (
      <button key={t.id} onClick={() => setActive(t.id)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12.5, fontFamily: "inherit", background: "transparent", color: active === t.id ? C.teal : C.mu, borderBottom: active === t.id ? `2.5px solid ${C.teal}` : "2.5px solid transparent", marginBottom: -2, transition: "all .2s", whiteSpace: "nowrap" }}>
        {t.icon && <span>{t.icon}</span>}{t.label}
        {t.count !== undefined && <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 10, background: active === t.id ? C.tb : C.tf, color: active === t.id ? C.teal : C.mu }}>{t.count}</span>}
      </button>
    ))}
  </div>
);

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
export const Empty = ({ icon = "🔍", title, sub, action }) => (
  <div style={{ textAlign: "center", padding: "48px 20px", color: C.mu }}>
    <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
    <div style={{ fontWeight: 700, color: C.sl, fontSize: 15, marginBottom: 6 }}>{title}</div>
    {sub && <div style={{ fontSize: 13, marginBottom: 16 }}>{sub}</div>}
    {action}
  </div>
);

// ─── ALERT BANNER ─────────────────────────────────────────────────────────────
export const AlertBanner = ({ icon, title, sub, color, bg, borderColor, action }) => (
  <div style={{ background: bg || "#fff5f5", border: `1.5px solid ${borderColor || "#fca5a5"}`, borderRadius: 16, padding: "14px 20px", display: "flex", alignItems: "center", gap: 14 }}>
    <span style={{ fontSize: 24, flexShrink: 0 }}>{icon}</span>
    <div style={{ flex: 1 }}>
      <div style={{ fontWeight: 800, fontSize: 13.5, color: color || C.re }}>{title}</div>
      {sub && <div style={{ fontSize: 12, color: color || C.re, opacity: .75, marginTop: 2 }}>{sub}</div>}
    </div>
    {action}
  </div>
);
