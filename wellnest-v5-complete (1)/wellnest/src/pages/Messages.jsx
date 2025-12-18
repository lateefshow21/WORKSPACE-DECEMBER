import { useState, useMemo } from "react";
import { C, card } from "../shared";
import { useC } from "../shared";
import { Av, Btn, Srch } from "../components";

export default function Messages() {
  const { msgs, setMsgs, docs, nurses, pats, toast } = useC();

  const [sel,     setSel]     = useState(msgs[0]||null);
  const [q,       setQ]       = useState("");
  const [input,   setInput]   = useState("");
  const [catF,    setCatF]    = useState("All");
  const [compose, setCompose] = useState(false);
  const [newTo,   setNewTo]   = useState("");
  const [newSubj, setNewSubj] = useState("");
  const [newBody, setNewBody] = useState("");

  const totalUnread = msgs.reduce((s,m)=>s+m.unread,0);

  const filtered = useMemo(()=>msgs.filter(m=>{
    if(q&&![m.from,m.subject,m.preview].some(x=>(x||"").toLowerCase().includes(q.toLowerCase())))return false;
    if(catF!=="All"&&m.tag!==catF)return false;
    return true;
  }),[msgs,q,catF]);

  const tags = useMemo(()=>{
    const all=["All",...new Set(msgs.map(m=>m.tag).filter(Boolean))];
    return all;
  },[msgs]);

  const openThread = m => {
    setSel(m);
    if(m.unread>0){
      setMsgs(ms=>ms.map(x=>x.id===m.id?{...x,unread:0}:x));
    }
  };

  const sendReply = () => {
    if(!input.trim()||!sel)return;
    const reply = {
      id:`r${Date.now()}`,from:"You",time:"Just now",body:input,
      avatar:"https://i.pravatar.cc/36?img=20",self:true,
    };
    setMsgs(ms=>ms.map(m=>m.id===sel.id?{...m,messages:[...m.messages,reply],preview:input,unread:0}:m));
    setSel(s=>({...s,messages:[...s.messages,reply]}));
    setInput("");
    toast("Message sent");
  };

  const sendNew = () => {
    if(!newTo.trim()||!newSubj.trim())return;
    const nm = {
      id:`m${Date.now()}`,from:newTo,subject:newSubj,preview:newBody.slice(0,60),
      time:"Now",unread:0,tag:"General",avatar:"",
      messages:[
        {id:`msg${Date.now()}`,from:"You",time:"Just now",body:newBody,avatar:"https://i.pravatar.cc/36?img=20",self:true},
      ],
    };
    setMsgs(ms=>[nm,...ms]);
    setSel(nm);setCompose(false);setNewTo("");setNewSubj("");setNewBody("");
    toast("Message sent");
  };

  const markUnread = id => {
    setMsgs(ms=>ms.map(m=>m.id===id?{...m,unread:1}:m));
    toast("Marked as unread");
  };

  const deleteThread = id => {
    setMsgs(ms=>ms.filter(m=>m.id!==id));
    if(sel?.id===id)setSel(null);
    toast("Thread deleted","warn");
  };

  const tagColor = t=>({Clinical:C.teal,Admin:C.am,Emergency:C.re,Finance:C.bl,General:C.sl,Lab:C.pu,Nursing:C.gr}[t]||C.sl);

  return (
    <div style={{display:"flex",gap:0,height:"calc(100vh - 180px)",minHeight:500,background:C.wh,borderRadius:20,overflow:"hidden",boxShadow:C.sh,border:`1px solid ${C.bo}`}}>

      {/* Left: Thread list */}
      <div style={{width:320,borderRight:`1px solid ${C.bo}`,display:"flex",flexDirection:"column",flexShrink:0}}>
        {/* Header */}
        <div style={{padding:"18px 18px 12px",borderBottom:`1px solid ${C.bo}`}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <div style={{fontWeight:800,fontSize:15,color:C.navy}}>
              Messages {totalUnread>0&&<span style={{background:C.rl,color:"#fff",borderRadius:"50%",width:20,height:20,fontSize:11,fontWeight:800,display:"inline-flex",alignItems:"center",justifyContent:"center",marginLeft:6}}>{totalUnread}</span>}
            </div>
            <Btn ch="+ New" v="primary" sz="sm" onClick={()=>setCompose(true)}/>
          </div>
          <Srch val={q} set={setQ} ph="Search messages…" w="100%"/>
          {/* Tag filter */}
          <div style={{display:"flex",gap:6,marginTop:10,flexWrap:"wrap"}}>
            {tags.map(t=>(
              <button key={t} onClick={()=>setCatF(t)}
                style={{padding:"3px 10px",borderRadius:20,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"inherit",background:catF===t?C.teal:C.tf,color:catF===t?"#fff":C.sl}}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Thread list */}
        <div style={{flex:1,overflowY:"auto"}}>
          {filtered.length===0&&(
            <div style={{padding:"40px 20px",textAlign:"center",color:C.mu,fontSize:13}}>No messages found</div>
          )}
          {filtered.map(m=>(
            <div key={m.id} onClick={()=>openThread(m)}
              style={{padding:"14px 16px",borderBottom:`1px solid ${C.tf}`,cursor:"pointer",background:sel?.id===m.id?C.tb:m.unread>0?`${C.tb}88`:"transparent",borderLeft:sel?.id===m.id?`3px solid ${C.teal}`:"3px solid transparent",transition:"background .15s"}}
              onMouseEnter={e=>{if(sel?.id!==m.id)e.currentTarget.style.background=C.tf;}}
              onMouseLeave={e=>{if(sel?.id!==m.id)e.currentTarget.style.background=m.unread>0?`${C.tb}88`:"transparent";}}>
              <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                <div style={{position:"relative",flexShrink:0}}>
                  <Av src={m.avatar} name={m.from} size={40}/>
                  {m.unread>0&&<span style={{position:"absolute",top:-3,right:-3,width:16,height:16,background:C.rl,borderRadius:"50%",fontSize:9,fontWeight:800,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid white"}}>{m.unread}</span>}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
                    <span style={{fontWeight:m.unread>0?800:600,fontSize:13,color:C.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1}}>{m.from}</span>
                    <span style={{fontSize:10,color:C.mu,flexShrink:0,marginLeft:6}}>{m.time}</span>
                  </div>
                  <div style={{fontWeight:m.unread>0?700:500,fontSize:12,color:C.navy,marginBottom:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.subject}</div>
                  <div style={{fontSize:11.5,color:C.mu,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.preview}</div>
                  {m.tag&&<span style={{fontSize:10,fontWeight:700,color:tagColor(m.tag),marginTop:4,display:"inline-block"}}>{m.tag}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Active thread */}
      {sel ? (
        <div style={{flex:1,display:"flex",flexDirection:"column"}}>
          {/* Thread header */}
          <div style={{padding:"16px 22px",borderBottom:`1px solid ${C.bo}`,display:"flex",alignItems:"center",gap:12,background:C.wh}}>
            <Av src={sel.avatar} name={sel.from} size={44}/>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:15,color:C.navy}}>{sel.from}</div>
              <div style={{fontSize:12,color:C.mu}}>{sel.subject}{sel.tag&&<span style={{fontWeight:700,color:tagColor(sel.tag),marginLeft:8}}>{sel.tag}</span>}</div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <Btn ch="Mark Unread" v="ghost" sz="sm" onClick={()=>markUnread(sel.id)}/>
              <Btn ch="🗑️ Delete" v="danger" sz="sm" onClick={()=>deleteThread(sel.id)}/>
            </div>
          </div>

          {/* Messages */}
          <div style={{flex:1,overflowY:"auto",padding:"20px 24px",display:"flex",flexDirection:"column",gap:16,background:C.ow}}>
            {(sel.messages||[]).map((msg,i)=>(
              <div key={msg.id||i} style={{display:"flex",gap:12,alignItems:"flex-start",flexDirection:msg.self?"row-reverse":"row"}}>
                <Av src={msg.avatar||(msg.self?"https://i.pravatar.cc/36?img=20":sel.avatar)} name={msg.self?"You":sel.from} size={36}/>
                <div style={{maxWidth:"68%"}}>
                  <div style={{background:msg.self?C.gnv:C.wh,borderRadius:msg.self?"16px 4px 16px 16px":"4px 16px 16px 16px",padding:"12px 16px",boxShadow:C.sh,border:msg.self?"none":`1px solid ${C.bo}`}}>
                    <div style={{fontSize:13.5,color:msg.self?"#fff":C.navy,lineHeight:1.6}}>{msg.body}</div>
                  </div>
                  <div style={{fontSize:10.5,color:C.mu,marginTop:4,textAlign:msg.self?"right":"left"}}>
                    {msg.self?"You":sel.from} · {msg.time}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Reply box */}
          <div style={{padding:"14px 22px",borderTop:`1px solid ${C.bo}`,background:C.wh,display:"flex",gap:12,alignItems:"flex-end"}}>
            <Av src="https://i.pravatar.cc/36?img=20" name="You" size={36}/>
            <div style={{flex:1,background:C.tf,borderRadius:14,padding:"10px 16px",border:`1.5px solid ${C.bo}`,display:"flex",gap:10,alignItems:"flex-end",minHeight:52}}>
              <textarea value={input} onChange={e=>setInput(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))sendReply();}}
                placeholder="Write a reply… (Ctrl+Enter to send)"
                style={{flex:1,border:"none",background:"transparent",resize:"none",fontSize:13,color:C.navy,outline:"none",fontFamily:"inherit",minHeight:28,maxHeight:120}}
                rows={2}/>
              <Btn ch="Send →" v="primary" sz="sm" onClick={sendReply} dis={!input.trim()}/>
            </div>
          </div>
        </div>
      ) : (
        <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:14,background:C.ow}}>
          <div style={{fontSize:48}}>💬</div>
          <div style={{fontWeight:700,fontSize:16,color:C.navy}}>Select a conversation</div>
          <div style={{fontSize:13,color:C.mu}}>Choose a thread on the left to start reading</div>
          <Btn ch="+ Compose New" v="primary" onClick={()=>setCompose(true)}/>
        </div>
      )}

      {/* Compose Modal */}
      {compose&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.4)",zIndex:400,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setCompose(false)}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.wh,borderRadius:20,padding:"24px",width:540,boxShadow:C.shl}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontWeight:800,fontSize:16,color:C.navy}}>New Message</div>
              <button onClick={()=>setCompose(false)} style={{border:"none",background:"none",cursor:"pointer",fontSize:22,color:C.mu}}>×</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div>
                <label style={{display:"block",fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.8,marginBottom:5}}>To</label>
                <input value={newTo} onChange={e=>setNewTo(e.target.value)} list="contacts-dl"
                  placeholder="Recipient name or role…"
                  style={{width:"100%",padding:"10px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,color:C.navy,outline:"none",background:C.tf,boxSizing:"border-box"}}/>
                <datalist id="contacts-dl">
                  {[...docs.map(d=>d.name),...(nurses||[]).map(n=>n.name)].map(n=><option key={n} value={n}/>)}
                </datalist>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.8,marginBottom:5}}>Subject</label>
                <input value={newSubj} onChange={e=>setNewSubj(e.target.value)}
                  placeholder="Message subject…"
                  style={{width:"100%",padding:"10px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,color:C.navy,outline:"none",background:C.tf,boxSizing:"border-box"}}/>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,fontWeight:700,color:C.mu,textTransform:"uppercase",letterSpacing:.8,marginBottom:5}}>Message</label>
                <textarea value={newBody} onChange={e=>setNewBody(e.target.value)}
                  placeholder="Write your message…"
                  rows={5}
                  style={{width:"100%",padding:"10px 14px",borderRadius:11,border:`1.5px solid ${C.bo}`,fontSize:13,color:C.navy,outline:"none",background:C.tf,resize:"vertical",fontFamily:"inherit",boxSizing:"border-box"}}/>
              </div>
              <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
                <Btn ch="Cancel" v="outline" onClick={()=>setCompose(false)}/>
                <Btn ch="Send Message" v="primary" onClick={sendNew} dis={!newTo.trim()||!newSubj.trim()}/>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
