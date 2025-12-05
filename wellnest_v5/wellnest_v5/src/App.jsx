import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { C } from "./theme";
import { DOCS, PATS, APPTS, PAYS, INV, MSGS, NURSES, NURSE_TASKS, DEPTS, LAB_ORDERS, OR_SCHEDULE, STAFF_LEAVE } from "./data";
import { Ctx } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import { Toasts } from "./components/ui";

import Dashboard from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Nurses from "./pages/Nurses";
import Departments from "./pages/Departments";
import Schedule from "./pages/Schedule";
import Payments from "./pages/Payments";
import Inventory from "./pages/Inventory";
import Messages from "./pages/Messages";

export default function App() {
  const [docs, setDocs] = useState(DOCS);
  const [pats, setPats] = useState(PATS);
  const [appts, setAppts] = useState(APPTS);
  const [pays, setPays] = useState(PAYS);
  const [inv, setInv] = useState(INV);
  const [msgs, setMsgs] = useState(MSGS);
  const [nurses, setNurses] = useState(NURSES);
  const [nurseTasks, setNurseTasks] = useState(NURSE_TASKS);
  const [depts, setDepts] = useState(DEPTS);
  const [labOrders, setLabOrders] = useState(LAB_ORDERS);
  const [orSchedule, setOrSchedule] = useState(OR_SCHEDULE);
  const [staffLeave, setStaffLeave] = useState(STAFF_LEAVE);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800);
  };

  const msgCount = msgs.reduce((s, m) => s + m.unread, 0);

  return (
    <Ctx.Provider value={{
      docs, setDocs, pats, setPats, appts, setAppts,
      pays, setPays, inv, setInv, msgs, setMsgs,
      nurses, setNurses, nurseTasks, setNurseTasks,
      depts, setDepts, labOrders, setLabOrders,
      orSchedule, setOrSchedule, staffLeave, setStaffLeave,
      toast
    }}>
      <div style={{ fontFamily: "'DM Sans',system-ui,sans-serif", background: C.ow, minHeight: "100vh", display: "flex" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;0,9..40,900&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          ::-webkit-scrollbar { width: 5px; height: 5px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: ${C.tl}; border-radius: 10px; }
          ::-webkit-scrollbar-thumb:hover { background: ${C.teal}; }
          button, input, select, textarea { font-family: inherit; }
          a { text-decoration: none; }
          ::selection { background: ${C.tb}; color: ${C.teal}; }
        `}</style>
        <Sidebar msgCount={msgCount} />
        <div style={{ marginLeft: 242, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          <Header toast={toast} />
          <main style={{ flex: 1, padding: "24px 28px 40px" }}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/nurses" element={<Nurses />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/messages" element={<Messages />} />
            </Routes>
          </main>
          <footer style={{ padding: "12px 28px", borderTop: `1px solid ${C.bo}`, display: "flex", justifyContent: "space-between", alignItems: "center", background: C.wh, fontSize: 11, color: C.mu }}>
            <span style={{ fontWeight: 600 }}>© 2028 WellNest HMS v5.0 — All rights reserved · WellNest Memorial Hospital</span>
            <span>HIPAA Compliant · 🔒 Encrypted · Built for better patient care</span>
          </footer>
        </div>
        <Toasts items={toasts} />
      </div>
    </Ctx.Provider>
  );
}
