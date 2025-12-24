import { useState, useEffect, useRef, useMemo } from "react";
import { C } from "../theme";
import { useC } from "../context/AppContext";
import { Btn, Srch, Av } from "../components/ui";

// ─── ONLINE STATUS INDICATOR ─────────────────────────────────────────────────
const OnlineDot = ({ online, size = 10 }) => (
  <span style={{
    width: size, height: size, borderRadius: "50%",
    background: online ? C.gl : "#d1d5db",
    display: "inline-block",
    boxShadow: online ? `0 0 0 2px ${C.gbg}` : "none",
    flexShrink: 0
  }} />
);

// ─── MESSAGE BUBBLE ───────────────────────────────────────────────────────────
const Bubble = ({ msg, avatarSrc, avatarName, isLast }) => {
  const isMine = msg.mine;
  return (
    <div style={{ display: "flex", gap: 10, justifyContent: isMine ? "flex-end" : "flex-start", alignItems: "flex-end", marginBottom: 6 }}>
      {!isMine && (
        <div style={{ flexShrink: 0, opacity: isLast ? 1 : 0 }}>
          <Av src={avatarSrc} name={avatarName} size={28} />
        </div>
      )}
      <div style={{ maxWidth: "68%" }}>
        <div style={{
          background: isMine ? "linear-gradient(135deg, #00b8a9, #0097a7)" : C.wh,
          color: isMine ? "#fff" : C.navy,
          padding: "10px 14px",
          borderRadius: isMine ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          fontSize: 13.5, lineHeight: 1.55,
          boxShadow: isMine ? "0 2px 12px rgba(0,184,169,.28)" : C.sh,
          border: isMine ? "none" : `1px solid ${C.bo}`,
          wordBreak: "break-word"
        }}>
          {msg.text}
          {msg.attachment && (
            <div style={{ marginTop: 8, padding: "6px 10px", borderRadius: 8, background: isMine ? "rgba(255,255,255,.15)" : C.tf, fontSize: 11.5, display: "flex", alignItems: "center", gap: 6 }}>
              <span>📎</span> <span style={{ fontWeight: 600 }}>{msg.attachment}</span>
            </div>
          )}
        </div>
        <div style={{ fontSize: 10, color: C.mu, marginTop: 3, textAlign: isMine ? "right" : "left", display: "flex", alignItems: "center", gap: 4, justifyContent: isMine ? "flex-end" : "flex-start" }}>
          {msg.time}
          {isMine && <span style={{ color: C.teal }}>{msg.read ? "✓✓" : "✓"}</span>}
        </div>
      </div>
      {isMine && (
        <div style={{ flexShrink: 0, opacity: isLast ? 1 : 0 }}>
          <Av src="https://i.pravatar.cc/30?img=20" name="Me" size={28} />
        </div>
      )}
    </div>
  );
};

// ─── THREAD PREVIEW ──────────────────────────────────────────────────────────
const ThreadPreview = ({ thread, isActive, onClick }) => {
  const hasUnread = thread.unread > 0;
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex", gap: 12, padding: "13px 16px", cursor: "pointer",
        background: isActive ? C.tb : "transparent",
        borderBottom: `1px solid ${C.tf}`,
        borderLeft: isActive ? `3px solid ${C.teal}` : "3px solid transparent",
        transition: "all .15s"
      }}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = C.ow; }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{ position: "relative", flexShrink: 0 }}>
        <Av src={thread.avatar} name={thread.from} size={44} />
        <span style={{
          position: "absolute", bottom: 1, right: 1,
          width: 11, height: 11, borderRadius: "50%",
          background: thread.online ? C.gl : "#d1d5db",
          border: "2px solid white"
        }} />
        {hasUnread && (
          <span style={{
            position: "absolute", top: -3, right: -3,
            minWidth: 18, height: 18, background: C.rl, borderRadius: 9,
            fontSize: 9, fontWeight: 800, color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "2px solid white", padding: "0 3px"
          }}>{thread.unread}</span>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
          <div style={{ fontWeight: hasUnread ? 800 : 600, fontSize: 13, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {thread.from}
          </div>
          <div style={{ fontSize: 10, color: C.mu, flexShrink: 0, marginLeft: 6 }}>{thread.time}</div>
        </div>
        <div style={{ fontSize: 11, color: isActive ? C.teal : C.mu, marginBottom: 2, fontWeight: 600 }}>{thread.role}</div>
        <div style={{ fontSize: 12, color: hasUnread ? C.navy : C.mu, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: hasUnread ? 600 : 400 }}>
          {thread.preview}
        </div>
      </div>
    </div>
  );
};

// ─── NEW MESSAGE MODAL ────────────────────────────────────────────────────────
function NewMessageModal({ docs, pats, onClose, onSend }) {
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState("");
  const [urgency, setUrgency] = useState("Normal");
  const recipients = [
    ...docs.map(d => ({ id: d.id, name: d.name, role: d.spec, avatar: d.img, type: "doctor" })),
    ...pats.map(p => ({ id: p.id, name: p.name, role: `Patient · ${p.ward}`, avatar: p.img, type: "patient" })),
  ];
  const selected = recipients.find(r => r.id === to);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
      <div style={{ background: C.wh, borderRadius: 20, padding: "24px", width: 500, boxShadow: "0 20px 60px rgba(0,0,0,.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontWeight: 800, fontSize: 16, color: C.navy }}>New Message</div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: C.mu }}>×</button>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 6 }}>To</label>
          <select value={to} onChange={e => setTo(e.target.value)} style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, background: C.wh, cursor: "pointer", fontFamily: "inherit", outline: "none" }}>
            <option value="">Select recipient…</option>
            <optgroup label="Doctors">{docs.map(d => <option key={d.id} value={d.id}>{d.name} ({d.spec})</option>)}</optgroup>
            <optgroup label="Patients">{pats.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
          </select>
          {selected && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, padding: "8px 10px", background: C.tf, borderRadius: 10, border: `1px solid ${C.bo}` }}>
              <Av src={selected.avatar} name={selected.name} size={28} />
              <div><div style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>{selected.name}</div><div style={{ fontSize: 10.5, color: C.mu }}>{selected.role}</div></div>
            </div>
          )}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 6 }}>Urgency</label>
          <div style={{ display: "flex", gap: 6 }}>
            {["Normal","High","Urgent"].map(u => (
              <button key={u} onClick={() => setUrgency(u)} style={{
                flex: 1, padding: "7px 10px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit",
                fontWeight: 700, fontSize: 12,
                border: `1.5px solid ${urgency===u?(u==="Urgent"?C.re:u==="High"?C.am:C.teal):C.bo}`,
                background: urgency===u?(u==="Urgent"?"#fde8e8":u==="High"?C.abg:C.tb):C.wh,
                color: urgency===u?(u==="Urgent"?C.re:u==="High"?C.am:C.teal):C.sl,
              }}>
                {u==="Urgent"?"🚨 ":u==="High"?"⚠️ ":"📋 "}{u}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.mu, textTransform: "uppercase", letterSpacing: .7, marginBottom: 6 }}>Message</label>
          <textarea value={msg} onChange={e => setMsg(e.target.value)} placeholder="Type your message…" rows={4}
            style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${C.bo}`, fontSize: 13, color: C.navy, resize: "vertical", outline: "none", background: C.wh, fontFamily: "inherit", boxSizing: "border-box" }} />
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn ch="Cancel" v="outline" onClick={onClose} />
          <Btn ch={urgency === "Urgent" ? "🚨 Send Urgent" : "Send Message →"} v="primary" dis={!to || !msg.trim()}
            onClick={() => { if (to && msg.trim()) { onSend(to, msg, urgency); onClose(); } }} />
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function Messages() {
  const { msgs, setMsgs, docs, pats, nurses } = useC();
  const [active, setActive] = useState(msgs[0]);
  const [newMsg, setNewMsg] = useState("");
  const [search, setSrch] = useState("");
  const [filter, setFilter] = useState("All"); // All | Unread | Doctors | Patients
  const [showNewMsg, setShowNewMsg] = useState(false);
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  const send = () => {
    if (!newMsg.trim()) return;
    const msg = { id: "msg" + Date.now(), by: "me", text: newMsg.trim(), time: "Just now", mine: true, read: false };
    setMsgs(prev => prev.map(t =>
      t.id === active.id ? { ...t, thread: [...t.thread, msg], preview: newMsg.trim(), unread: 0, time: "now" } : t
    ));
    setActive(prev => ({ ...prev, thread: [...prev.thread, msg] }));
    setNewMsg("");

    // Simulate typing indicator then response
    setTimeout(() => setTyping(true), 800);
    setTimeout(() => {
      setTyping(false);
      const replies = [
        "Understood, I'll review this right away.",
        "Thank you for the update.",
        "Got it — I'll handle this.",
        "On my way. Is there anything else I should know?",
        "Noted. I'll check the chart and respond shortly.",
        "Thanks for flagging this. I'll prioritise accordingly.",
      ];
      const reply = {
        id: "msg" + (Date.now() + 1),
        by: active.from,
        text: replies[Math.floor(Math.random() * replies.length)],
        time: "Just now",
        mine: false,
        read: true
      };
      setMsgs(prev => prev.map(t =>
        t.id === active.id ? { ...t, thread: [...t.thread.filter(x=>!x.mine||x.id!==msg.id), msg, reply], preview: reply.text, time: "now" } : t
      ));
      setActive(prev => ({ ...prev, thread: [...prev.thread, reply] }));
    }, 2400);
  };

  const markRead = (threadId) => {
    setMsgs(prev => prev.map(t => t.id === threadId ? { ...t, unread: 0 } : t));
  };

  const handleNewMessage = (to, text, urgency) => {
    const recipient = [...docs, ...pats].find(r => r.id === to);
    if (!recipient) return;
    const newThread = {
      id: "thread" + Date.now(),
      from: recipient.name,
      role: recipient.spec || `Patient · ${recipient.ward || ""}`,
      avatar: recipient.img,
      online: true,
      unread: 0,
      time: "now",
      preview: text,
      thread: [
        { id: "msg" + Date.now(), by: "me", text, time: "Just now", mine: true, urgency }
      ]
    };
    setMsgs(prev => [newThread, ...prev]);
    setActive(newThread);
  };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.thread?.length, typing]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return msgs.filter(m => {
      const matchSearch = [m.from, m.preview, m.role].join(" ").toLowerCase().includes(q);
      const matchFilter = filter === "All"
        || (filter === "Unread" && m.unread > 0)
        || (filter === "Doctors" && docs.find(d => d.name === m.from))
        || (filter === "Patients" && pats.find(p => p.name === m.from));
      return matchSearch && matchFilter;
    });
  }, [msgs, search, filter, docs, pats]);

  const totalUnread = msgs.reduce((s, m) => s + m.unread, 0);

  const handleSelectThread = (thread) => {
    setActive(thread);
    markRead(thread.id);
    inputRef.current?.focus();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {/* Header */}
      <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: C.navy, margin: 0 }}>Messages</h2>
          <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>
            {msgs.length} conversations
            {totalUnread > 0 && <span style={{ fontWeight: 800, color: C.re, marginLeft: 8 }}>· {totalUnread} unread</span>}
          </p>
        </div>
        <Btn ch="✉️ New Message" v="primary" onClick={() => setShowNewMsg(true)} />
      </div>

      {/* Main chat layout */}
      <div style={{ display: "flex", height: "calc(100vh - 185px)", minHeight: 540, background: C.wh, borderRadius: 20, overflow: "hidden", boxShadow: C.shm, border: `1px solid ${C.bo}` }}>

        {/* Left sidebar */}
        <div style={{ width: 310, borderRight: `1px solid ${C.bo}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
          {/* Search + filter */}
          <div style={{ padding: "14px 14px 10px", borderBottom: `1px solid ${C.bo}` }}>
            <Srch val={search} set={setSrch} ph="Search conversations…" w="100%" />
            <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
              {["All","Unread","Doctors","Patients"].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  flex: 1, padding: "4px 0", borderRadius: 8, border: `1.5px solid ${filter===f?C.teal:C.bo}`,
                  background: filter===f?C.teal:C.wh, color: filter===f?"#fff":C.sl,
                  fontWeight: 700, fontSize: 10.5, cursor: "pointer", fontFamily: "inherit",
                  position: "relative", transition: "all .15s"
                }}>
                  {f}
                  {f === "Unread" && totalUnread > 0 && (
                    <span style={{ position: "absolute", top: -6, right: -4, width: 14, height: 14, background: C.rl, borderRadius: "50%", fontSize: 8, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid white" }}>{totalUnread}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Thread list */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 30, color: C.mu }}>
                <div style={{ fontSize: 28, marginBottom: 6 }}>💬</div>
                <div style={{ fontWeight: 700, fontSize: 12 }}>No conversations found</div>
              </div>
            ) : filtered.map(m => (
              <ThreadPreview
                key={m.id}
                thread={m}
                isActive={active?.id === m.id}
                onClick={() => handleSelectThread(m)}
              />
            ))}
          </div>

          {/* New message button */}
          <div style={{ padding: "12px 14px", borderTop: `1px solid ${C.bo}` }}>
            <Btn ch="+ New Message" v="primary" sz="sm" onClick={() => setShowNewMsg(true)} style={{ width: "100%" }} />
          </div>
        </div>

        {/* Right: chat area */}
        {active ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            {/* Chat header */}
            <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.bo}`, display: "flex", alignItems: "center", gap: 12, background: C.ow }}>
              <div style={{ position: "relative" }}>
                <Av src={active.avatar} name={active.from} size={44} />
                <span style={{ position: "absolute", bottom: 1, right: 1, width: 11, height: 11, borderRadius: "50%", background: active.online ? C.gl : "#d1d5db", border: "2px solid white" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: C.navy }}>{active.from}</div>
                <div style={{ fontSize: 11, color: C.teal, fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}>
                  <OnlineDot online={active.online} size={7} />
                  {active.online ? "Online" : "Offline"} · {active.role}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {[
                  { icon: "📞", title: "Call" },
                  { icon: "📹", title: "Video" },
                  { icon: "📎", title: "Attach" },
                  { icon: "⋮",  title: "More" },
                ].map(btn => (
                  <button key={btn.icon} title={btn.title} style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${C.bo}`, background: C.wh, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.mu, fontSize: 15, transition: "all .15s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = C.tb; e.currentTarget.style.color = C.teal; }}
                    onMouseLeave={e => { e.currentTarget.style.background = C.wh; e.currentTarget.style.color = C.mu; }}>
                    {btn.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 10px", display: "flex", flexDirection: "column", gap: 2, background: "#f9fafb" }}>
              {/* Date separator */}
              <div style={{ textAlign: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 11, color: C.mu, background: "#e8edf2", padding: "3px 12px", borderRadius: 20, fontWeight: 600 }}>Today</span>
              </div>

              {active.thread.map((msg, i) => (
                <Bubble
                  key={msg.id}
                  msg={msg}
                  avatarSrc={active.avatar}
                  avatarName={active.from}
                  isLast={i === active.thread.length - 1 || active.thread[i+1]?.mine !== msg.mine}
                />
              ))}

              {/* Typing indicator */}
              {typing && (
                <div style={{ display: "flex", gap: 10, alignItems: "flex-end", marginBottom: 6 }}>
                  <Av src={active.avatar} name={active.from} size={28} />
                  <div style={{ padding: "10px 14px", background: C.wh, borderRadius: "18px 18px 18px 4px", border: `1px solid ${C.bo}`, boxShadow: C.sh, display: "flex", gap: 4, alignItems: "center" }}>
                    {[0.1, 0.25, 0.4].map((d, i) => (
                      <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: C.mu, display: "inline-block", animation: `bounce .8s infinite ${d}s`, opacity: .6 }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input area */}
            <div style={{ padding: "12px 20px", borderTop: `1px solid ${C.bo}`, background: C.wh }}>
              {/* Quick replies */}
              <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
                {["On my way", "Noted, thank you", "Please confirm", "Urgent — respond ASAP"].map(q => (
                  <button key={q} onClick={() => setNewMsg(q)} style={{ padding: "4px 10px", borderRadius: 20, border: `1px solid ${C.bo}`, background: C.wh, color: C.sl, fontSize: 11, cursor: "pointer", fontFamily: "inherit", transition: "all .15s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = C.tb; e.currentTarget.style.color = C.teal; e.currentTarget.style.borderColor = C.teal; }}
                    onMouseLeave={e => { e.currentTarget.style.background = C.wh; e.currentTarget.style.color = C.sl; e.currentTarget.style.borderColor = C.bo; }}>
                    {q}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                <div style={{ flex: 1, position: "relative" }}>
                  <input
                    ref={inputRef}
                    value={newMsg}
                    onChange={e => setNewMsg(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                    placeholder={`Message ${active.from}… (Enter to send)`}
                    style={{ width: "100%", padding: "11px 16px", borderRadius: 14, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.wh, color: C.navy, boxSizing: "border-box", fontFamily: "inherit" }}
                    onFocus={e => e.target.style.borderColor = C.teal}
                    onBlur={e => e.target.style.borderColor = C.bo}
                  />
                </div>
                <button style={{ width: 44, height: 44, borderRadius: 14, border: "none", background: C.teal, color: "#fff", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s", opacity: newMsg.trim() ? 1 : 0.5 }}
                  onClick={send} disabled={!newMsg.trim()}
                  onMouseEnter={e => { if(newMsg.trim()) e.currentTarget.style.background = "#00a297"; }}
                  onMouseLeave={e => e.currentTarget.style.background = C.teal}>
                  ➤
                </button>
              </div>
              <div style={{ fontSize: 10, color: C.mu, marginTop: 6, textAlign: "center" }}>Press Enter to send · Shift+Enter for new line</div>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.mu, background: "#f9fafb" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: C.navy, marginBottom: 6 }}>Select a conversation</div>
            <div style={{ fontSize: 13, color: C.mu, marginBottom: 20 }}>Choose from the list on the left to start messaging</div>
            <Btn ch="+ New Message" v="primary" onClick={() => setShowNewMsg(true)} />
          </div>
        )}
      </div>

      {showNewMsg && (
        <NewMessageModal docs={docs} pats={pats} onClose={() => setShowNewMsg(false)} onSend={handleNewMessage} />
      )}

      {/* Bounce animation */}
      <style>{`
        @keyframes bounce {
          0%,80%,100% { transform:translateY(0); }
          40% { transform:translateY(-5px); }
        }
      `}</style>
    </div>
  );
}
