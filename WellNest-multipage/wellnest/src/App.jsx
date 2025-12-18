import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Shared
import { C, Ctx, DOCS, PATS, APPTS, PAYS, INV, MSGS } from "./shared";

// Layout
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Toasts } from "./components";

// Pages
import Dashboard    from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import Patients     from "./pages/Patients";
import Doctors      from "./pages/Doctors";
import Departments  from "./pages/Departments";
import Schedule     from "./pages/Schedule";
import Payments     from "./pages/Payments";
import Inventory    from "./pages/Inventory";
import Messages     from "./pages/Messages";

export default function App() {
  const [search, setSearch]   = useState("");
  const [docs,   setDocs]     = useState(DOCS);
  const [pats,   setPats]     = useState(PATS);
  const [appts,  setAppts]    = useState(APPTS);
  const [pays,   setPays]     = useState(PAYS);
  const [inv,    setInv]      = useState(INV);
  const [msgs,   setMsgs]     = useState(MSGS);
  const [toasts, setToasts]   = useState([]);

  const toast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  };

  return (
    <Ctx.Provider value={{ docs, setDocs, pats, setPats, appts, setAppts, pays, setPays, inv, setInv, msgs, setMsgs, toast }}>
      <div style={{ fontFamily: "'DM Sans',system-ui,sans-serif", background: C.ow, minHeight: "100vh", display: "flex" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          ::-webkit-scrollbar { width: 5px; height: 5px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: ${C.tl}; border-radius: 10px; }
          ::-webkit-scrollbar-thumb:hover { background: ${C.teal}; }
        `}</style>

        <Sidebar />

        <div style={{ marginLeft: 230, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          <Header search={search} setSearch={setSearch} toast={toast} />

          <main style={{ flex: 1, padding: "24px 28px 40px" }}>
            <Routes>
              <Route path="/"              element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"     element={<Dashboard />} />
              <Route path="/appointments"  element={<Appointments />} />
              <Route path="/patients"      element={<Patients />} />
              <Route path="/doctors"       element={<Doctors />} />
              <Route path="/departments"   element={<Departments />} />
              <Route path="/schedule"      element={<Schedule />} />
              <Route path="/payments"      element={<Payments />} />
              <Route path="/inventory"     element={<Inventory />} />
              <Route path="/messages"      element={<Messages />} />
              <Route path="*"              element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>

          <footer style={{ padding: "14px 28px", borderTop: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between", alignItems: "center", background: C.wh, fontSize: 11, color: C.mu }}>
            <span>© 2028 WellNest HMS v2.0 — All rights reserved.</span>
            <span>Built with ❤️ for better patient care</span>
          </footer>
        </div>

        <Toasts items={toasts} />
      </div>
    </Ctx.Provider>
  );
}
