import { useState, useEffect } from "react";
import { C, SCFG, card } from "./shared";

export const Badge = ({ s, sz = "sm" }) => {
  const cf = SCFG[s] || { c: C.sl, bg: "#eceff1" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: sz === "sm" ? "3px 10px" : "5px 14px", borderRadius: 20, fontSize: sz === "sm" ? 11 : 12, fontWeight: 700, background: cf.bg, color: cf.c, whiteSpace: "nowrap" }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cf.c, flexShrink: 0 }} />
      {s}
    </span>
  );
};

export const Btn = ({ ch, onClick, v = "ghost", sz = "md", dis = false, style: ex = {} }) => {
  const vs = {
    primary: { background: C.grd, color: "#fff", border: "none", boxShadow: "0 4px 14px rgba(0,184,169,.35)" },
    ghost:   { background: C.tb,  color: C.teal, border: "none", boxShadow: "none" },
    outline: { background: "transparent", color: C.sl, border: `1.5px solid ${C.bo}`, boxShadow: "none" },
    danger:  { background: C.rbg, color: C.re,   border: "none", boxShadow: "none" },
    dark:    { background: C.navy, color: "#fff", border: "none", boxShadow: "0 4px 14px rgba(15,41,68,.3)" },
    amber:   { background: C.abg, color: C.am,   border: "none", boxShadow: "none" },
    green:   { background: C.gbg, color: C.gr,   border: "none", boxShadow: "none" },
  };
  const szs = { sm: { padding: "5px 13px", fontSize: 12 }, md: { padding: "9px 18px", fontSize: 13 }, lg: { padding: "12px 24px", fontSize: 14 } };
  return (
    <button onClick={onClick} disabled={dis} style={{ ...szs[sz], borderRadius: 11, cursor: dis ? "not-allowed" : "pointer", fontWeight: 700, fontFamily: "inherit", transition: "all .2s", opacity: dis ? .5 : 1, ...vs[v], ...ex }}>
      {ch}
    </button>
  );
};

export const FIn = ({ label, value, onChange, type = "text", placeholder, opts, ta, req, helper, col }) => (
  <div style={{ marginBottom: 16, gridColumn: col }}>
    {label && <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>{label}{req && <span style={{ color: C.re }}> *</span>}</label>}
    {ta
      ? <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} placeholder={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, resize: "vertical", fontFamily: "inherit", color: C.navy, lineHeight: 1.5, boxSizing: "border-box" }} />
      : opts
        ? <select value={value} onChange={e => onChange(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, color: C.navy, boxSizing: "border-box" }}>
            {opts.map(o => typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.tf, color: C.navy, boxSizing: "border-box" }} />
    }
    {helper && <div style={{ fontSize: 11, color: C.mu, marginTop: 4 }}>{helper}</div>}
  </div>
);

export const Srch = ({ val, set, ph, w = 220 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.tf, borderRadius: 12, padding: "9px 14px", border: `1.5px solid ${C.bo}`, width: w, boxSizing: "border-box", flexShrink: 0 }}>
    <svg width={15} height={15} fill="none" stroke={C.mu} strokeWidth={2} viewBox="0 0 24 24"><circle cx={11} cy={11} r={8} /><path d="m21 21-4.35-4.35" /></svg>
    <input value={val} onChange={e => set(e.target.value)} placeholder={ph || "Search…"} style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, color: C.navy, width: "100%" }} />
    {val && <button onClick={() => set("")} style={{ background: "none", border: "none", cursor: "pointer", color: C.mu, fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>}
  </div>
);

export function Modal({ title, sub, onClose, children, width = 600 }) {
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,41,68,.55)", backdropFilter: "blur(6px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, overflowY: "auto" }} onClick={onClose}>
      <div style={{ background: C.wh, borderRadius: 22, maxWidth: width, width: "100%", maxHeight: "93vh", overflowY: "auto", boxShadow: C.shl }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "22px 26px 18px", borderBottom: `1px solid ${C.bo}`, position: "sticky", top: 0, background: C.wh, zIndex: 1, borderRadius: "22px 22px 0 0" }}>
          <div><div style={{ fontWeight: 800, fontSize: 17, color: C.navy }}>{title}</div>{sub && <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{sub}</div>}</div>
          <button onClick={onClose} style={{ background: C.tb, border: "none", cursor: "pointer", width: 32, height: 32, borderRadius: 10, color: C.teal, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>×</button>
        </div>
        <div style={{ padding: 26 }}>{children}</div>
      </div>
    </div>
  );
}

export function Confirm({ title, msg, onOk, onCancel, v = "danger" }) {
  return (
    <Modal title={title} onClose={onCancel} width={420}>
      <p style={{ fontSize: 14, color: C.sl, lineHeight: 1.6, marginBottom: 24 }}>{msg}</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn ch="Cancel" v="outline" onClick={onCancel} />
        <Btn ch="Confirm" v={v} onClick={onOk} />
      </div>
    </Modal>
  );
}

export const IF = ({ label, value }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ fontSize: 10.5, color: C.mu, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 13.5, color: C.navy, fontWeight: 500 }}>{value || <span style={{ color: C.gh }}>—</span>}</div>
  </div>
);

export function Toasts({ items }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, display: "flex", flexDirection: "column", gap: 10, pointerEvents: "none" }}>
      {items.map(t => (
        <div key={t.id} style={{ background: t.type === "error" ? C.rbg : t.type === "warn" ? C.abg : C.gbg, color: t.type === "error" ? C.re : t.type === "warn" ? C.am : C.gr, border: `1px solid ${t.type === "error" ? "#f5b8b8" : t.type === "warn" ? "#f5d98a" : "#a7dfc0"}`, borderRadius: 14, padding: "13px 18px", fontSize: 13, fontWeight: 600, boxShadow: C.shm, display: "flex", alignItems: "center", gap: 10, minWidth: 260, maxWidth: 360 }}>
          <span style={{ fontSize: 18 }}>{t.type === "error" ? "❌" : t.type === "warn" ? "⚠️" : "✅"}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export const Pager = ({ page, total, per, set }) => {
  const pages = Math.max(1, Math.ceil(total / per));
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, paddingTop: 14, borderTop: `1px solid ${C.tf}` }}>
      <span style={{ fontSize: 12, color: C.mu }}>Showing {Math.min((page - 1) * per + 1, total)}–{Math.min(page * per, total)} of {total}</span>
      <div style={{ display: "flex", gap: 6 }}>
        <Btn ch="‹" v="outline" sz="sm" onClick={() => set(p => Math.max(1, p - 1))} dis={page === 1} />
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} onClick={() => set(i + 1)} style={{ width: 32, height: 32, borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, background: page === i + 1 ? C.teal : C.tf, color: page === i + 1 ? "#fff" : C.sl, fontFamily: "inherit" }}>{i + 1}</button>
        ))}
        <Btn ch="›" v="outline" sz="sm" onClick={() => set(p => Math.min(pages, p + 1))} dis={page === pages} />
      </div>
    </div>
  );
};

export const Av = ({ src, name, size = 36 }) => {
  const ini = (name || "?").split(" ").map(n => n[0]).slice(0, 2).join("");
  return src
    ? <img src={src} alt={name} style={{ width: size, height: size, borderRadius: "50%", border: `2px solid ${C.tl}`, objectFit: "cover", flexShrink: 0 }} />
    : <div style={{ width: size, height: size, borderRadius: "50%", background: C.grd, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * .36, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{ini}</div>;
};

export const PBar = ({ val, max, color }) => {
  const pct = Math.min(100, Math.round((val / max) * 100));
  const col = color || (pct > 85 ? C.rl : pct > 65 ? C.am : C.teal);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 7, background: C.tb, borderRadius: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: col, borderRadius: 6, transition: "width .5s" }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color: col, minWidth: 34, textAlign: "right" }}>{pct}%</span>
    </div>
  );
};

export const TH = ({ cols }) => (
  <thead><tr style={{ background: C.tf }}>
    {cols.map(h => <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: C.mu, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: .6, borderBottom: `1.5px solid ${C.bo}`, whiteSpace: "nowrap" }}>{h}</th>)}
  </tr></thead>
);
