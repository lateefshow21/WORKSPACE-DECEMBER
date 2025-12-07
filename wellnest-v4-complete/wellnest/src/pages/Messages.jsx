import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C } from "../shared";
import { useC } from "../shared";
import { Btn, Srch, Av, Modal, FIn } from "../components";

const EMOJI_QUICK = ["👍","✅","❤️","🙏","😊","🚨","💊","📋"];

// ── Message bubble ─────────────────────────────────────────────
function Bubble({ msg, avatar, name }) {
  const isMine = msg.mine;
  return (
    <div style={{ display:"flex", gap:10,
      justifyContent:isMine?"flex-end":"flex-start",
      alignItems:"flex-end", marginBottom:4 }}>
      {!isMine && <Av src={avatar} name={name} size={30}/>}
      <div style={{ maxWidth:"68%" }}>
        {!isMine && (
          <div style={{ fontSize:10, color:C.mu, marginBottom:4, marginLeft:2 }}>{name}</div>
        )}
        <div style={{
          background:isMine?C.grd:C.wh,
          color:isMine?"#fff":C.navy,
          padding:"11px 15px",
          borderRadius:isMine?"18px 18px 4px 18px":"18px 18px 18px 4px",
          fontSize:13.5, lineHeight:1.55,
          boxShadow:C.sh,
          border:isMine?"none":`1px solid ${C.bo}`,
        }}>
          {msg.text}
        </div>
        <div style={{ fontSize:10, color:C.mu, marginTop:4,
          textAlign:isMine?"right":"left" }}>
          {msg.time}{isMine && <span style={{ marginLeft:5 }}>✓✓</span>}
        </div>
      </div>
      {isMine && <Av src="https://i.pravatar.cc/30?img=20" name="Me" size={30}/>}
    </div>
  );
}

// ── New conversation form ──────────────────────────────────────
function NewConvForm({ onSave, onClose }) {
  const { docs, pats } = useC();
  const [f, setF] = useState({ to:"", role:"", message:"" });
  const contacts = [
    ...docs.map(d=>({ v:d.id, l:`${d.name} (${d.spec})`, role:d.spec, avatar:d.img })),
    { v:"admin-finance", l:"Admin Finance (Finance Dept.)",   role:"Finance Dept.",  avatar:"https://i.pravatar.cc/40?img=70" },
    { v:"nurse-patricia", l:"Nurse Patricia Cole (Ward B)",   role:"Ward B Lead",    avatar:"https://i.pravatar.cc/40?img=32" },
  ];
  const sel = contacts.find(c=>c.v===f.to);
  return (
    <div>
      <FIn label="To" value={f.to} onChange={v=>{
        const c=contacts.find(x=>x.v===v);
        setF(p=>({...p,to:v,role:c?.role||""}));
      }} opts={[{v:"",l:"Select recipient…"},...contacts]}/>
      {sel && (
        <div style={{ display:"flex", gap:12, alignItems:"center",
          padding:"11px 14px", background:C.tf, borderRadius:12,
          border:`1px solid ${C.bo}`, marginBottom:14 }}>
          <Av src={sel.avatar} name={sel.l} size={38}/>
          <div>
            <div style={{ fontWeight:700, color:C.navy, fontSize:13 }}>{sel.l.split(" (")[0]}</div>
            <div style={{ fontSize:11, color:C.mu }}>{sel.role}</div>
          </div>
        </div>
      )}
      <div style={{ marginBottom:16 }}>
        <label style={{ display:"block", fontSize:11, fontWeight:700, color:C.mu,
          textTransform:"uppercase", letterSpacing:.8, marginBottom:5 }}>Message</label>
        <textarea value={f.message} onChange={e=>setF(p=>({...p,message:e.target.value}))}
          rows={4} placeholder="Type your message…"
          style={{ width:"100%", padding:"10px 14px", borderRadius:12,
            border:`1.5px solid ${C.bo}`, fontSize:13, outline:"none",
            background:C.tf, fontFamily:"inherit", color:C.navy,
            lineHeight:1.6, boxSizing:"border-box", resize:"vertical" }}/>
      </div>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end",
        paddingTop:16, borderTop:`1px solid ${C.bo}` }}>
        <Btn ch="Cancel"  v="outline" onClick={onClose}/>
        <Btn ch="✉️ Send" v="primary" onClick={()=>{
          if(!f.to||!f.message.trim()) return;
          onSave({ to:f.to, role:f.role, message:f.message.trim(), avatar:sel?.avatar||"" });
        }}/>
      </div>
    </div>
  );
}

// ── Main Messages page ─────────────────────────────────────────
export default function Messages() {
  const { msgs, setMsgs } = useC();
  const navigate = useNavigate();

  const [active, setActive]       = useState(msgs[0]);
  const [newMsg, setNewMsg]       = useState("");
  const [search, setSrch]         = useState("");
  const [msgSearch, setMsgSrch]   = useState("");
  const [showNewConv, setNewConv] = useState(false);
  const [showEmoji, setEmoji]     = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  const send = (text) => {
    const t = (text || newMsg).trim();
    if(!t) return;
    const msg = { id:"msg"+Date.now(), by:"me", text:t, time:"Just now", mine:true };
    setMsgs(prev=>prev.map(conv=>
      conv.id===active.id
        ? { ...conv, thread:[...conv.thread,msg], preview:t, unread:0 }
        : conv
    ));
    setActive(prev=>({ ...prev, thread:[...prev.thread,msg], unread:0 }));
    setNewMsg(""); setEmoji(false);
  };

  const markRead = (convId) => {
    setMsgs(prev=>prev.map(c=>c.id===convId?{...c,unread:0}:c));
  };

  const openConv = (conv) => {
    setActive(conv);
    markRead(conv.id);
    setMsgSrch("");
  };

  const createConv = ({ to, role, message, avatar }) => {
    const newConv = {
      id:"conv"+Date.now(),
      from:to.startsWith("d")?msgs.find(m=>m.from.startsWith("Dr"))?.from||"New Contact":to,
      role, avatar,
      time:"Just now", unread:0,
      preview:message,
      thread:[{ id:"m"+Date.now(), by:"me", text:message, time:"Just now", mine:true }]
    };
    setMsgs(prev=>[newConv,...prev]);
    setActive(newConv);
    setNewConv(false);
  };

  useEffect(()=>{ endRef.current?.scrollIntoView({ behavior:"smooth" }); },[active?.thread?.length]);

  const totalUnread = msgs.reduce((s,m)=>s+m.unread,0);

  const filteredConvs = useMemo(()=>
    msgs.filter(m=>[m.from,m.preview,m.role].join(" ").toLowerCase().includes(search.toLowerCase()))
  ,[msgs,search]);

  const filteredMsgs = useMemo(()=>{
    if(!active) return [];
    if(!msgSearch) return active.thread;
    return active.thread.filter(m=>m.text.toLowerCase().includes(msgSearch.toLowerCase()));
  },[active,msgSearch]);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
      {/* Header */}
      <div style={{ marginBottom:20, display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:C.navy, margin:0 }}>Messages</h2>
          <p style={{ fontSize:13, color:C.mu, margin:"4px 0 0" }}>
            {totalUnread>0 ? `${totalUnread} unread · ` : ""}{msgs.length} conversations
          </p>
        </div>
        <Btn ch="✉️ New Message" v="primary" onClick={()=>setNewConv(true)}/>
      </div>

      {/* Main chat interface */}
      <div style={{ display:"flex", height:"calc(100vh - 210px)", minHeight:540,
        background:C.wh, borderRadius:20, overflow:"hidden",
        boxShadow:C.shm, border:`1px solid ${C.bo}` }}>

        {/* ── Sidebar ── */}
        <div style={{ width:300, borderRight:`1px solid ${C.bo}`,
          display:"flex", flexDirection:"column", flexShrink:0, background:C.ow }}>
          {/* Search */}
          <div style={{ padding:"14px 14px 10px", borderBottom:`1px solid ${C.bo}` }}>
            <Srch val={search} set={setSrch} ph="Search conversations…" w="100%"/>
          </div>
          {/* Conversation list */}
          <div style={{ flex:1, overflowY:"auto" }}>
            {filteredConvs.length===0 && (
              <div style={{ padding:30, textAlign:"center", color:C.mu, fontSize:13 }}>
                No conversations found.
              </div>
            )}
            {filteredConvs.map(m=>{
              const isActive = active?.id===m.id;
              return (
                <div key={m.id} onClick={()=>openConv(m)}
                  style={{ display:"flex", gap:12, padding:"14px 14px",
                    cursor:"pointer", transition:"background .15s",
                    borderBottom:`1px solid ${C.tf}`,
                    background:isActive?C.tb:"transparent",
                    borderLeft:isActive?`3px solid ${C.teal}`:"3px solid transparent" }}
                  onMouseEnter={e=>{ if(!isActive) e.currentTarget.style.background=C.ow; }}
                  onMouseLeave={e=>{ if(!isActive) e.currentTarget.style.background="transparent"; }}>
                  <div style={{ position:"relative", flexShrink:0 }}>
                    <Av src={m.avatar} name={m.from} size={44}/>
                    {m.unread>0 && (
                      <span style={{ position:"absolute", top:-3, right:-3, width:17, height:17,
                        background:C.rl, borderRadius:"50%", fontSize:9, fontWeight:700,
                        color:"#fff", display:"flex", alignItems:"center",
                        justifyContent:"center", border:"2px solid white" }}>{m.unread}</span>
                    )}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", justifyContent:"space-between",
                      alignItems:"center", marginBottom:2 }}>
                      <div style={{ fontWeight:m.unread>0?800:600, fontSize:13,
                        color:C.navy, overflow:"hidden", textOverflow:"ellipsis",
                        whiteSpace:"nowrap" }}>{m.from}</div>
                      <div style={{ fontSize:10, color:C.mu, flexShrink:0, marginLeft:6 }}>{m.time}</div>
                    </div>
                    <div style={{ fontSize:11, color:C.teal, fontWeight:600, marginBottom:2 }}>{m.role}</div>
                    <div style={{ fontSize:12, overflow:"hidden", textOverflow:"ellipsis",
                      whiteSpace:"nowrap",
                      color:m.unread>0?C.navy:C.mu,
                      fontWeight:m.unread>0?600:400 }}>{m.preview}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* New message btn */}
          <div style={{ padding:"12px 14px", borderTop:`1px solid ${C.bo}` }}>
            <button onClick={()=>setNewConv(true)}
              style={{ width:"100%", padding:"10px", borderRadius:12,
                border:`1.5px dashed ${C.bo}`, background:"transparent",
                color:C.teal, fontWeight:700, fontSize:13, cursor:"pointer",
                fontFamily:"inherit", transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.background=C.tb;e.currentTarget.style.borderColor=C.teal;}}
              onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor=C.bo;}}>
              ✉️ New Conversation
            </button>
          </div>
        </div>

        {/* ── Chat area ── */}
        {active ? (
          <div style={{ flex:1, display:"flex", flexDirection:"column" }}>
            {/* Chat header */}
            <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.bo}`,
              display:"flex", alignItems:"center", gap:12, background:C.ow }}>
              <Av src={active.avatar} name={active.from} size={44}/>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:14, color:C.navy }}>{active.from}</div>
                <div style={{ fontSize:11, color:C.teal, fontWeight:600 }}>
                  🟢 Online · {active.role}
                </div>
              </div>
              {/* Chat search */}
              <div style={{ width:200 }}>
                <Srch val={msgSearch} set={setMsgSrch} ph="Search messages…" w="100%"/>
              </div>
              {/* Quick links */}
              <div style={{ display:"flex", gap:6 }}>
                <button title="View Patients" onClick={()=>navigate("/patients")}
                  style={{ width:34, height:34, borderRadius:10, border:`1px solid ${C.bo}`,
                    background:C.wh, cursor:"pointer", fontSize:16 }}>👤</button>
                <button title="View Doctors" onClick={()=>navigate("/doctors")}
                  style={{ width:34, height:34, borderRadius:10, border:`1px solid ${C.bo}`,
                    background:C.wh, cursor:"pointer", fontSize:16 }}>🩺</button>
                <button title="View Appointments" onClick={()=>navigate("/appointments")}
                  style={{ width:34, height:34, borderRadius:10, border:`1px solid ${C.bo}`,
                    background:C.wh, cursor:"pointer", fontSize:16 }}>📅</button>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 8px",
              display:"flex", flexDirection:"column", gap:6,
              background:"linear-gradient(180deg,#f8fcfd,#f2fdfb)" }}>
              {/* Date divider */}
              <div style={{ textAlign:"center", margin:"8px 0" }}>
                <span style={{ fontSize:11, color:C.mu, background:C.wh,
                  padding:"3px 12px", borderRadius:20, border:`1px solid ${C.bo}` }}>
                  Today, Jul 21 2028
                </span>
              </div>
              {filteredMsgs.map(msg=>(
                <Bubble key={msg.id} msg={msg} avatar={active.avatar} name={active.from}/>
              ))}
              {msgSearch && filteredMsgs.length===0 && (
                <div style={{ textAlign:"center", padding:20, color:C.mu, fontSize:13 }}>
                  No messages matching "{msgSearch}"
                </div>
              )}
              <div ref={endRef}/>
            </div>

            {/* Emoji quick-react bar */}
            {showEmoji && (
              <div style={{ display:"flex", gap:8, padding:"8px 20px",
                background:C.ow, borderTop:`1px solid ${C.tf}` }}>
                {EMOJI_QUICK.map(e=>(
                  <button key={e} onClick={()=>send(e)}
                    style={{ width:38, height:38, borderRadius:10, border:`1px solid ${C.bo}`,
                      background:C.wh, cursor:"pointer", fontSize:18, transition:"transform .15s" }}
                    onMouseEnter={ev=>ev.currentTarget.style.transform="scale(1.2)"}
                    onMouseLeave={ev=>ev.currentTarget.style.transform=""}>
                    {e}
                  </button>
                ))}
                <button onClick={()=>setEmoji(false)}
                  style={{ width:38, height:38, borderRadius:10, border:`1px solid ${C.bo}`,
                    background:C.wh, cursor:"pointer", fontSize:14, color:C.mu }}>✕</button>
              </div>
            )}

            {/* Input bar */}
            <div style={{ padding:"12px 20px", borderTop:`1px solid ${C.bo}`,
              display:"flex", gap:10, alignItems:"center", background:C.ow }}>
              {/* Emoji toggle */}
              <button onClick={()=>setEmoji(e=>!e)}
                title="Quick emoji"
                style={{ width:38, height:38, borderRadius:10, border:`1px solid ${C.bo}`,
                  background:showEmoji?C.tb:C.wh, cursor:"pointer", fontSize:18,
                  flexShrink:0, transition:"all .15s" }}>
                😊
              </button>
              {/* Attach (UI only) */}
              <button title="Attach file"
                style={{ width:38, height:38, borderRadius:10, border:`1px solid ${C.bo}`,
                  background:C.wh, cursor:"pointer", fontSize:16, flexShrink:0, color:C.mu }}>
                📎
              </button>
              <input
                ref={inputRef}
                value={newMsg}
                onChange={e=>setNewMsg(e.target.value)}
                onKeyDown={e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); send(); } }}
                placeholder="Type a message… (Enter to send)"
                style={{ flex:1, padding:"11px 16px", borderRadius:14,
                  border:`1.5px solid ${C.bo}`, fontSize:13, outline:"none",
                  background:C.wh, color:C.navy, transition:"border-color .2s" }}
                onFocus={e=>e.target.style.borderColor=C.teal}
                onBlur={e=>e.target.style.borderColor=C.bo}
              />
              <Btn ch="Send →" v="primary" onClick={()=>send()} dis={!newMsg.trim()}/>
            </div>
          </div>
        ) : (
          <div style={{ flex:1, display:"flex", flexDirection:"column",
            alignItems:"center", justifyContent:"center", color:C.mu }}>
            <div style={{ fontSize:48, marginBottom:16 }}>💬</div>
            <div style={{ fontWeight:700, fontSize:16, color:C.navy, marginBottom:6 }}>
              No conversation selected
            </div>
            <div style={{ fontSize:13, marginBottom:20 }}>
              Choose a conversation from the left or start a new one
            </div>
            <Btn ch="✉️ Start New Conversation" v="primary" onClick={()=>setNewConv(true)}/>
          </div>
        )}
      </div>

      {/* Stats bar */}
      <div style={{ display:"flex", gap:12, marginTop:16 }}>
        {[
          { l:"Conversations", v:msgs.length,                            c:C.navy, bg:C.tb,  ic:"💬" },
          { l:"Unread",        v:totalUnread,                            c:totalUnread>0?C.re:C.gr, bg:totalUnread>0?C.rbg:C.gbg, ic:"📬" },
          { l:"Sent Today",    v:msgs.reduce((s,m)=>s+m.thread.filter(x=>x.mine&&x.time==="Just now").length,0), c:C.teal, bg:C.tf, ic:"📤" },
          { l:"Contacts",      v:msgs.length,                            c:C.am,   bg:C.abg, ic:"👥" },
        ].map(s=>(
          <div key={s.l} style={{ flex:1, background:C.wh, borderRadius:14,
            padding:"12px 16px", border:`1px solid ${C.bo}`,
            display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:9, background:s.bg,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{s.ic}</div>
            <div>
              <div style={{ fontWeight:800, fontSize:18, color:s.c, lineHeight:1 }}>{s.v}</div>
              <div style={{ fontSize:11, color:C.mu, marginTop:2 }}>{s.l}</div>
            </div>
          </div>
        ))}
      </div>

      {/* New conversation modal */}
      {showNewConv && (
        <Modal title="New Conversation" sub="Send a message to a team member"
          onClose={()=>setNewConv(false)} width={520}>
          <NewConvForm onSave={createConv} onClose={()=>setNewConv(false)}/>
        </Modal>
      )}
    </div>
  );
}
