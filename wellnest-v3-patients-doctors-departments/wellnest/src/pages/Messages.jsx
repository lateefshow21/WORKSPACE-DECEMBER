import { useState, useEffect, useRef } from "react";
import { C } from "../shared";
import { useC } from "../shared";
import { Btn, Srch, Av } from "../components";

export default function Messages() {
  const { msgs, setMsgs } = useC();
  const [active, setActive] = useState(msgs[0]);
  const [newMsg, setNewMsg] = useState("");
  const [search, setSrch] = useState("");
  const endRef = useRef(null);

  const send = () => {
    if (!newMsg.trim()) return;
    const msg = { id: "msg" + Date.now(), by: "me", text: newMsg.trim(), time: "Just now", mine: true };
    setMsgs(prev => prev.map(t => t.id === active.id ? { ...t, thread: [...t.thread, msg], preview: newMsg.trim(), unread: 0 } : t));
    setActive(prev => ({ ...prev, thread: [...prev.thread, msg] }));
    setNewMsg("");
  };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.thread?.length]);
  const filtered = msgs.filter(m => [m.from, m.preview].join(" ").toLowerCase().includes(search.toLowerCase()));
  const totalUnread = msgs.reduce((s, m) => s + m.unread, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontWeight: 800, fontSize: 21, color: C.navy, margin: 0 }}>Messages</h2>
        <p style={{ fontSize: 13, color: C.mu, margin: "4px 0 0" }}>{totalUnread} unread messages</p>
      </div>
      <div style={{ display: "flex", height: "calc(100vh - 200px)", minHeight: 500, background: C.wh, borderRadius: 20, overflow: "hidden", boxShadow: C.shm, border: `1px solid ${C.bo}` }}>
        {/* Sidebar list */}
        <div style={{ width: 300, borderRight: `1px solid ${C.bo}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
          <div style={{ padding: "16px 16px 12px", borderBottom: `1px solid ${C.bo}` }}>
            <Srch val={search} set={setSrch} ph="Search conversations…" w="100%" />
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filtered.map(m => {
              const isA = active?.id === m.id;
              return (
                <div key={m.id} onClick={() => setActive(m)} style={{ display: "flex", gap: 12, padding: "14px 16px", cursor: "pointer", background: isA ? C.tb : "transparent", borderBottom: `1px solid ${C.tf}`, transition: "background .15s" }}
                  onMouseEnter={e => { if (!isA) e.currentTarget.style.background = C.ow; }}
                  onMouseLeave={e => { if (!isA) e.currentTarget.style.background = "transparent"; }}>
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <Av src={m.avatar} name={m.from} size={42} />
                    {m.unread > 0 && (
                      <span style={{ position: "absolute", top: -3, right: -3, width: 16, height: 16, background: C.rl, borderRadius: "50%", fontSize: 9, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" }}>{m.unread}</span>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                      <div style={{ fontWeight: m.unread > 0 ? 800 : 600, fontSize: 13, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.from}</div>
                      <div style={{ fontSize: 10, color: C.mu, flexShrink: 0, marginLeft: 6 }}>{m.time}</div>
                    </div>
                    <div style={{ fontSize: 11, color: C.mu, marginBottom: 1, fontWeight: 500 }}>{m.role}</div>
                    <div style={{ fontSize: 12, color: m.unread > 0 ? C.navy : C.mu, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: m.unread > 0 ? 600 : 400 }}>{m.preview}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ padding: "12px 16px", borderTop: `1px solid ${C.bo}` }}>
            <Btn ch="+ New Message" v="primary" sz="sm" style={{ width: "100%" }} />
          </div>
        </div>
        {/* Chat area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {active ? (
            <>
              <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.bo}`, display: "flex", alignItems: "center", gap: 12, background: C.ow }}>
                <Av src={active.avatar} name={active.from} size={42} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>{active.from}</div>
                  <div style={{ fontSize: 11, color: C.teal, fontWeight: 600 }}>● Online · {active.role}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${C.bo}`, background: C.wh, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.mu }}>📎</button>
                  <button style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${C.bo}`, background: C.wh, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.mu }}>⋮</button>
                </div>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 14 }}>
                {active.thread.map(msg => (
                  <div key={msg.id} style={{ display: "flex", gap: 10, justifyContent: msg.mine ? "flex-end" : "flex-start", alignItems: "flex-end" }}>
                    {!msg.mine && <Av src={active.avatar} name={active.from} size={30} />}
                    <div style={{ maxWidth: "68%" }}>
                      <div style={{ background: msg.mine ? C.grd : C.wh, color: msg.mine ? "#fff" : C.navy, padding: "11px 15px", borderRadius: msg.mine ? "18px 18px 4px 18px" : "18px 18px 18px 4px", fontSize: 13.5, lineHeight: 1.5, boxShadow: C.sh, border: msg.mine ? "none" : `1px solid ${C.bo}` }}>
                        {msg.text}
                      </div>
                      <div style={{ fontSize: 10, color: C.mu, marginTop: 4, textAlign: msg.mine ? "right" : "left" }}>{msg.time}</div>
                    </div>
                    {msg.mine && <Av src="https://i.pravatar.cc/30?img=20" name="Me" size={30} />}
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <div style={{ padding: "14px 20px", borderTop: `1px solid ${C.bo}`, display: "flex", gap: 12, alignItems: "center", background: C.ow }}>
                <input value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Type a message… (Enter to send)"
                  style={{ flex: 1, padding: "11px 16px", borderRadius: 14, border: `1.5px solid ${C.bo}`, fontSize: 13, outline: "none", background: C.wh, color: C.navy }} />
                <Btn ch="Send →" v="primary" onClick={send} dis={!newMsg.trim()} />
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: C.mu, fontSize: 14 }}>Select a conversation to start messaging</div>
          )}
        </div>
      </div>
    </div>
  );
}
