import { useState, useMemo, useRef, useEffect } from "react";
import { C, card } from "../theme";
import { useC } from "../context/AppContext";
import { Badge, Btn, Av, Modal, FIn, Srch, Empty } from "../components/ui";

const CATEGORY_COLORS = { Clinical: C.teal, Lab: C.pu, Pharmacy: C.gr, Emergency: C.re, Admin: C.sl, Finance: C.am };
const CATEGORY_ICONS = { Clinical: "🩺", Lab: "🧪", Pharmacy: "💊", Emergency: "🚨", Admin: "📋", Finance: "💳" };

function ComposeModal({ onSend, onClose, docs, nurses }) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Clinical");
  const [priority, setPriority] = useState("Normal");
  const allStaff = [
    ...docs.map(d => ({ id: d.id, name: d.name, role: d.spec, img: d.img })),
    ...nurses.map(n => ({ id: n.id, name: n.name, role: n.grade, img: n.img })),
  ];
  return (
    <Modal title="New Message" sub="Compose and send a message to staff" onClose={onClose} width={560}>
      <FIn label="To" value={to} onChange={setTo} opts={[{ v: "", l: "Select recipient…" }, ...allStaff.map(s => ({ v: s.id, l: `${s.name} — ${s.role}` }))]} req />
      <FIn label="Category" value={category} onChange={setCategory} opts={["Clinical","Lab","Pharmacy","Emergency","Admin","Finance"]} />
      <FIn label="Priority" value={priority} onChange={setPriority} opts={["Normal","High","Urgent"]} />
      <FIn label="Subject" value={subject} onChange={setSubject} placeholder="Message subject…" req />
      <FIn label="Message" value={body} onChange={setBody} ta rows={5} placeholder="Type your message here…" req />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <Btn ch="Cancel" v="outline" onClick={onClose} />
        <Btn ch={priority === "Urgent" ? "⚡ Send Urgent" : "Send Message"} v={priority === "Urgent" ? "danger" : "primary"} onClick={() => {
          if (!to || !subject || !body) return;
          const recip = allStaff.find(s => s.id === to);
          onSend({
            id: "m" + Date.now(), from: "You", avatar: "https://i.pravatar.cc/36?img=20", category, priority, subject,
            unread: 0, time: "Just now", online: true, initials: "ME",
            thread: [{ from: "You", text: body, time: "Just now", mine: true }]
          });
          onClose();
        }} />
      </div>
    </Modal>
  );
}

export default function Messages() {
  const { msgs, setMsgs, docs, nurses, pats, labOrders, toast } = useC();
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [sel, setSel] = useState(null);
  const [compose, setCompose] = useState(false);
  const [newMsg, setNewMsg] = useState("");
  const threadRef = useRef(null);

  const unreadTotal = msgs.reduce((s, m) => s + m.unread, 0);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [sel]);

  const filtered = useMemo(() => {
    let r = msgs;
    if (activeCat !== "All") r = r.filter(m => m.category === activeCat);
    if (search) r = r.filter(m => [m.from, m.subject, m.thread?.[m.thread.length - 1]?.text].some(v => v?.toLowerCase().includes(search.toLowerCase())));
    return [...r].sort((a, b) => {
      if (a.unread > 0 && b.unread === 0) return -1;
      if (b.unread > 0 && a.unread === 0) return 1;
      return 0;
    });
  }, [msgs, activeCat, search]);

  const markRead = (id) => {
    setMsgs(m => m.map(x => x.id === id ? { ...x, unread: 0 } : x));
  };

  const openMsg = (msg) => {
    setSel(msg);
    markRead(msg.id);
  };

  const sendReply = () => {
    if (!newMsg.trim() || !sel) return;
    const updated = { ...sel, unread: 0, time: "Just now", thread: [...(sel.thread || []), { from: "You", text: newMsg, time: "Just now", mine: true }] };
    setMsgs(m => m.map(x => x.id === sel.id ? updated : x));
    setSel(updated);
    setNewMsg("");
    toast("Message sent", "success");
  };

  const sendNew = (msgData) => {
    setMsgs(m => [msgData, ...m]);
    toast("Message sent", "success");
  };

  const deleteMsg = (id) => {
    setMsgs(m => m.filter(x => x.id !== id));
    if (sel?.id === id) setSel(null);
    toast("Message deleted", "warn");
  };

  const cats = ["All", ...new Set(msgs.map(m => m.category))];

  // Auto-alerts from clinical data
  const clinicalAlerts = useMemo(() => {
    const alerts = [];
    const statLabs = labOrders?.filter(l => l.priority === "STAT" && l.status !== "Completed") || [];
    statLabs.forEach(l => alerts.push({ type: "lab", icon: "🧪", text: `STAT: ${l.test} for ${l.patientName} — Dr. ${l.doctor}`, color: C.pu }));
    const critPats = pats.filter(p => p.status === "Critical");
    critPats.forEach(p => alerts.push({ type: "critical", icon: "🚨", text: `CRITICAL: ${p.name} — ${p.diagnosis} (${p.room})`, color: C.re }));
    return alerts.slice(0, 5);
  }, [labOrders, pats]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 20, color: C.navy }}>
            Messages
            {unreadTotal > 0 && <span style={{ marginLeft: 10, fontWeight: 800, fontSize: 13, padding: "2px 10px", borderRadius: 12, background: C.re, color: "#fff" }}>{unreadTotal}</span>}
          </div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>
            {msgs.length} conversations · {unreadTotal} unread · {clinicalAlerts.length} live clinical alerts
          </div>
        </div>
        <Btn ch="✏️ Compose" v="primary" onClick={() => setCompose(true)} />
      </div>

      {/* Clinical alerts banner */}
      {clinicalAlerts.length > 0 && (
        <div style={{ padding: "14px 18px", borderRadius: 14, background: "linear-gradient(135deg,#fff5f5,#fff9f0)", border: `1px solid #fca5a5`, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 12, color: C.re, marginBottom: 2 }}>🔔 Live Clinical Alerts</div>
          {clinicalAlerts.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 10px", borderRadius: 10, background: `${a.color}10`, border: `1px solid ${a.color}30` }}>
              <span style={{ fontSize: 16 }}>{a.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: a.color, flex: 1 }}>{a.text}</span>
              <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: a.color, color: "#fff" }}>LIVE</span>
            </div>
          ))}
        </div>
      )}

      {/* Main 2-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 18, minHeight: 600 }}>
        {/* Left: message list */}
        <div style={{ ...card, padding: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Search + filter */}
          <div style={{ padding: "16px 18px 12px", borderBottom: `1px solid ${C.bo}` }}>
            <Srch val={search} set={setSearch} ph="Search messages…" w="100%" />
            <div style={{ display: "flex", gap: 4, marginTop: 10, overflowX: "auto", paddingBottom: 2 }}>
              {cats.map(c => (
                <button key={c} onClick={() => setActiveCat(c)} style={{ padding: "4px 12px", borderRadius: 20, border: `1.5px solid ${activeCat === c ? C.teal : C.bo}`, background: activeCat === c ? C.teal : "transparent", color: activeCat === c ? "#fff" : C.mu, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", transition: "all .15s" }}>
                  {c !== "All" && (CATEGORY_ICONS[c] || "💬")} {c}
                  {c !== "All" && msgs.filter(m => m.category === c && m.unread > 0).length > 0 && (
                    <span style={{ marginLeft: 5, fontSize: 10, background: C.re, color: "#fff", borderRadius: "50%", padding: "0 5px" }}>
                      {msgs.filter(m => m.category === c && m.unread > 0).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Message threads list */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filtered.length === 0 && (
              <div style={{ padding: 40, textAlign: "center", color: C.mu }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: C.sl }}>No messages found</div>
              </div>
            )}
            {filtered.map(m => {
              const lastMsg = m.thread?.[m.thread.length - 1];
              const isActive = sel?.id === m.id;
              const catColor = CATEGORY_COLORS[m.category] || C.teal;
              return (
                <div key={m.id} onClick={() => openMsg(m)} style={{ display: "flex", gap: 12, padding: "14px 18px", borderBottom: `1px solid ${C.tf}`, cursor: "pointer", background: isActive ? `${C.teal}08` : m.unread > 0 ? "#fafeff" : "transparent", borderLeft: isActive ? `3px solid ${C.teal}` : `3px solid transparent`, transition: "all .15s" }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = C.tf; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = m.unread > 0 ? "#fafeff" : "transparent"; }}>
                  {/* Avatar */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    {m.avatar ? (
                      <img src={m.avatar} alt={m.from} style={{ width: 44, height: 44, borderRadius: "50%", border: `2px solid ${catColor}30`, objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: 44, height: 44, borderRadius: "50%", background: catColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#fff" }}>{m.initials || m.from?.slice(0, 2).toUpperCase()}</div>
                    )}
                    {m.online && <span style={{ position: "absolute", bottom: 1, right: 1, width: 10, height: 10, borderRadius: "50%", background: C.gl, border: "2px solid white" }} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 3 }}>
                      <span style={{ fontWeight: m.unread > 0 ? 800 : 600, fontSize: 13.5, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, paddingRight: 6 }}>{m.from}</span>
                      <span style={{ fontSize: 10.5, color: C.mu, flexShrink: 0 }}>{m.time}</span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: m.unread > 0 ? 700 : 500, color: m.unread > 0 ? C.navy : C.sl, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 4 }}>{m.subject}</div>
                    <div style={{ fontSize: 11.5, color: C.mu, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lastMsg?.text || ""}</div>
                    <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 8, background: `${catColor}15`, color: catColor }}>{CATEGORY_ICONS[m.category] || "💬"} {m.category}</span>
                      {m.unread > 0 && <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 7px", borderRadius: 20, background: C.re, color: "#fff" }}>{m.unread}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: thread view */}
        {sel ? (
          <div style={{ ...card, padding: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Thread header */}
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.bo}`, display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ position: "relative" }}>
                {sel.avatar ? (
                  <img src={sel.avatar} alt={sel.from} style={{ width: 46, height: 46, borderRadius: "50%", border: `2px solid ${C.tl}`, objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 46, height: 46, borderRadius: "50%", background: C.grd, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: "#fff" }}>{sel.initials || sel.from?.slice(0, 2).toUpperCase()}</div>
                )}
                {sel.online && <span style={{ position: "absolute", bottom: 1, right: 1, width: 11, height: 11, borderRadius: "50%", background: C.gl, border: "2px solid white" }} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: C.navy }}>{sel.from}</div>
                <div style={{ fontSize: 12, color: C.mu }}>{sel.subject}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 8px", borderRadius: 8, background: `${CATEGORY_COLORS[sel.category] || C.teal}15`, color: CATEGORY_COLORS[sel.category] || C.teal }}>{CATEGORY_ICONS[sel.category] || "💬"} {sel.category}</span>
                  {sel.online ? <span style={{ fontSize: 10, color: C.gl, fontWeight: 700 }}>● Online</span> : <span style={{ fontSize: 10, color: C.mu }}>Offline</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn ch="📞 Call" v="outline" sz="sm" onClick={() => toast("Calling…", "success")} />
                <Btn ch="🗑️" v="danger" sz="sm" onClick={() => deleteMsg(sel.id)} />
              </div>
            </div>

            {/* Thread messages */}
            <div ref={threadRef} style={{ flex: 1, overflowY: "auto", padding: "20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
              {(sel.thread || []).map((msg, i) => {
                const isMine = msg.mine || msg.from === "You";
                return (
                  <div key={i} style={{ display: "flex", flexDirection: isMine ? "row-reverse" : "row", gap: 10, alignItems: "flex-end" }}>
                    {!isMine && (
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: C.tl, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.teal, flexShrink: 0 }}>
                        {sel.initials || sel.from?.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div style={{ maxWidth: "72%", display: "flex", flexDirection: "column", gap: 4, alignItems: isMine ? "flex-end" : "flex-start" }}>
                      {!isMine && <span style={{ fontSize: 11, color: C.mu, fontWeight: 600 }}>{msg.from}</span>}
                      <div style={{ padding: "12px 16px", borderRadius: isMine ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: isMine ? C.grd : C.tf, color: isMine ? "#fff" : C.navy, fontSize: 13.5, lineHeight: 1.6, border: isMine ? "none" : `1px solid ${C.bo}`, boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
                        {msg.text}
                      </div>
                      <span style={{ fontSize: 10.5, color: C.mu }}>{msg.time}</span>
                    </div>
                    {isMine && (
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: C.grd, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#fff", flexShrink: 0 }}>Me</div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Reply box */}
            <div style={{ padding: "14px 18px", borderTop: `1px solid ${C.bo}`, display: "flex", gap: 10, alignItems: "flex-end" }}>
              <div style={{ flex: 1, position: "relative" }}>
                <textarea value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendReply(); } }} placeholder="Type a reply… (Enter to send)" rows={2} style={{ width: "100%", padding: "10px 14px", borderRadius: 14, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", resize: "none", background: C.tf, fontFamily: "inherit", color: C.navy, lineHeight: 1.5, transition: "border-color .2s", boxSizing: "border-box" }}
                  onFocus={e => e.target.style.borderColor = C.teal}
                  onBlur={e => e.target.style.borderColor = C.bo} />
              </div>
              <Btn ch="Send →" v="primary" onClick={sendReply} dis={!newMsg.trim()} />
            </div>
          </div>
        ) : (
          <div style={{ ...card, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
            <div style={{ fontSize: 56, marginBottom: 14 }}>💬</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, marginBottom: 6 }}>Select a conversation</div>
            <div style={{ fontSize: 13, color: C.mu, marginBottom: 22 }}>Click any message on the left to open a thread</div>
            <Btn ch="✏️ Compose New Message" v="primary" onClick={() => setCompose(true)} />
          </div>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { l: "Total Conversations", v: msgs.length, c: C.navy },
          { l: "Unread", v: unreadTotal, c: unreadTotal > 0 ? C.re : C.gr },
          { l: "Clinical", v: msgs.filter(m => m.category === "Clinical").length, c: C.teal },
          { l: "Lab", v: msgs.filter(m => m.category === "Lab").length, c: C.pu },
          { l: "Emergency", v: msgs.filter(m => m.category === "Emergency").length, c: C.re },
          { l: "Online Now", v: msgs.filter(m => m.online).length, c: C.gr },
        ].map(s => (
          <div key={s.l} style={{ flex: 1, padding: "12px 14px", borderRadius: 13, background: C.wh, border: `1.5px solid ${C.bo}`, textAlign: "center", borderTop: `3px solid ${s.c}` }}>
            <div style={{ fontWeight: 900, fontSize: 20, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 10, color: C.mu, fontWeight: 600, textTransform: "uppercase" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {compose && <ComposeModal onSend={sendNew} onClose={() => setCompose(false)} docs={docs} nurses={nurses} />}
    </div>
  );
}
