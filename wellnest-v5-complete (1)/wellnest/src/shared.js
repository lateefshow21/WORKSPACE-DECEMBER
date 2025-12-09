import { createContext, useContext } from "react";

// ── COLORS ───────────────────────────────────────────────────
export const C = {
  teal: "#00B8A9", td: "#007a73", tl: "#b2dfdb", tb: "#e0f7fa", tf: "#f2fdfb",
  navy: "#0f2944", nl: "#1e4068", sl: "#4a6278", mu: "#7a9ab0", gh: "#b0c4d4",
  bo: "#d8edf0", wh: "#ffffff", ow: "#f8fcfd",
  gr: "#1b7a4e", gl: "#22a366", gbg: "#e6f7ef",
  am: "#c47a0a", al: "#f59e0b", abg: "#fef7e6",
  re: "#b71c1c", rl: "#e53935", rbg: "#fde8e8",
  pu: "#5b21b6", pl: "#7c3aed", pbg: "#ede9fe",
  bl: "#1565c0", bbg: "#e3f0ff",
  pi: "#be185d", pibg: "#fce7f3",
  sh: "0 2px 20px rgba(0,90,80,0.08)",
  shm: "0 8px 32px rgba(0,90,80,0.13)",
  shl: "0 24px 60px rgba(0,0,0,0.16)",
  grd: "linear-gradient(135deg,#00B8A9,#007a73)",
  gnv: "linear-gradient(180deg,#0f2944,#1a3a5c)",
  gna: "linear-gradient(135deg,#1565c0,#0f2944)",
};

export const card = {
  background: C.wh, borderRadius: 18, padding: 22,
  boxShadow: C.sh, border: `1px solid ${C.bo}`
};

export const mkId = () => Math.random().toString(36).slice(2, 9);

// ── CONTEXT ──────────────────────────────────────────────────
export const Ctx = createContext();
export const useC = () => useContext(Ctx);

// ── STATUS CONFIG ────────────────────────────────────────────
export const SCFG = {
  Confirmed:    { c: C.teal, bg: C.tb    },
  Available:    { c: C.gr,   bg: C.gbg   },
  Admitted:     { c: C.bl,   bg: C.bbg   },
  Recovering:   { c: C.gr,   bg: C.gbg   },
  Outpatient:   { c: C.teal, bg: C.tb    },
  Surgery:      { c: C.pu,   bg: C.pbg   },
  Critical:     { c: C.re,   bg: C.rbg   },
  Discharged:   { c: C.sl,   bg: "#eceff1"},
  Paid:         { c: C.gr,   bg: C.gbg   },
  Pending:      { c: C.am,   bg: C.abg   },
  Partial:      { c: C.bl,   bg: C.bbg   },
  Cancelled:    { c: C.re,   bg: C.rbg   },
  Overdue:      { c: C.re,   bg: C.rbg   },
  Unavailable:  { c: C.re,   bg: C.rbg   },
  "Low Stock":  { c: C.am,   bg: C.abg   },
  "In Stock":   { c: C.gr,   bg: C.gbg   },
  Normal:       { c: C.sl,   bg: "#eceff1"},
  High:         { c: C.am,   bg: C.abg   },
  Urgent:       { c: C.re,   bg: C.rbg   },
  "On Duty":    { c: C.gr,   bg: C.gbg   },
  "Off Duty":   { c: C.sl,   bg: "#eceff1"},
  "On Leave":   { c: C.am,   bg: C.abg   },
  Completed:    { c: C.gr,   bg: C.gbg   },
  "In Progress":{ c: C.bl,   bg: C.bbg   },
  Scheduled:    { c: C.teal, bg: C.tb    },
  Due:          { c: C.am,   bg: C.abg   },
  Administered: { c: C.gr,   bg: C.gbg   },
  Missed:       { c: C.re,   bg: C.rbg   },
};

// ── NAV ──────────────────────────────────────────────────────
export const NAV = [
  { id: "dashboard",    label: "Dashboard",    ic: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { id: "appointments", label: "Appointments", ic: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { id: "patients",     label: "Patients",     ic: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" },
  { id: "doctors",      label: "Doctors",      ic: "M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { id: "nurses",       label: "Nurses",       ic: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" },
  { id: "departments",  label: "Departments",  ic: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" },
  { id: "schedule",     label: "Schedule",     ic: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
  { id: "payments",     label: "Payments",     ic: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" },
  { id: "inventory",    label: "Inventory",    ic: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
  { id: "messages",     label: "Messages",     ic: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z", badge: true },
];

// ─────────────────────────────────────────────────────────────
// DOCTORS  (d1–d10)
// ─────────────────────────────────────────────────────────────
export const DOCS = [
  { id:"d1",  name:"Dr. Petra Winsbury",   spec:"General Medicine", dept:"General Medicine", deptId:"dept1", shift:"09:00–12:00", status:"Available",   img:"https://i.pravatar.cc/80?img=1",  phone:"+1 555-0101", email:"p.winsbury@wellnest.com",   pts:142, exp:12, rating:4.9, license:"LIC-GM-0041", blood:"A+", bio:"Board-certified internist with 12 years of clinical experience in preventive care and chronic disease management.", sch:{Mon:true,Tue:true,Wed:false,Thu:true,Fri:true,Sat:false,Sun:false} },
  { id:"d2",  name:"Dr. Ameena Karim",     spec:"Orthopedics",      dept:"Orthopedics",      deptId:"dept3", shift:"10:00–13:00", status:"Unavailable", img:"https://i.pravatar.cc/80?img=5",  phone:"+1 555-0102", email:"a.karim@wellnest.com",       pts:98,  exp:8,  rating:4.7, license:"LIC-OR-0052", blood:"O-", bio:"Specialises in joint reconstruction, sports injuries and minimally invasive spine surgery.", sch:{Mon:true,Tue:true,Wed:true,Thu:false,Fri:true,Sat:true,Sun:false} },
  { id:"d3",  name:"Dr. Olivia Martinez",  spec:"Cardiology",       dept:"Cardiology",       deptId:"dept4", shift:"10:00–13:00", status:"Available",   img:"https://i.pravatar.cc/80?img=9",  phone:"+1 555-0103", email:"o.martinez@wellnest.com",    pts:210, exp:15, rating:4.8, license:"LIC-CA-0038", blood:"B+", bio:"Interventional cardiologist with expertise in heart failure and coronary artery disease.", sch:{Mon:true,Tue:false,Wed:true,Thu:true,Fri:true,Sat:false,Sun:false} },
  { id:"d4",  name:"Dr. Damian Sanchez",   spec:"Pediatrics",       dept:"Pediatrics",       deptId:"dept5", shift:"11:00–14:00", status:"Available",   img:"https://i.pravatar.cc/80?img=12", phone:"+1 555-0104", email:"d.sanchez@wellnest.com",     pts:176, exp:10, rating:4.6, license:"LIC-PE-0066", blood:"A+", bio:"Pediatrician focused on developmental health, neonatal care, and childhood vaccinations.", sch:{Mon:true,Tue:true,Wed:true,Thu:true,Fri:false,Sat:false,Sun:false} },
  { id:"d5",  name:"Dr. Chloe Harrington", spec:"Dermatology",      dept:"Dermatology",      deptId:"dept6", shift:"13:00–16:00", status:"Unavailable", img:"https://i.pravatar.cc/80?img=16", phone:"+1 555-0105", email:"c.harrington@wellnest.com",  pts:89,  exp:6,  rating:4.5, license:"LIC-DE-0079", blood:"O+", bio:"Cosmetic and clinical dermatologist treating inflammatory and autoimmune skin disorders.", sch:{Mon:true,Tue:true,Wed:false,Thu:true,Fri:true,Sat:true,Sun:false} },
  { id:"d6",  name:"Dr. James Okafor",     spec:"Neurology",        dept:"Emergency",        deptId:"dept2", shift:"08:00–11:00", status:"Available",   img:"https://i.pravatar.cc/80?img=22", phone:"+1 555-0106", email:"j.okafor@wellnest.com",      pts:134, exp:11, rating:4.9, license:"LIC-NE-0023", blood:"AB+",bio:"Neurologist specialising in epilepsy, stroke management and neuro-critical care.", sch:{Mon:true,Tue:true,Wed:true,Thu:false,Fri:true,Sat:false,Sun:false} },
  { id:"d7",  name:"Dr. Yuki Tanaka",      spec:"Ophthalmology",    dept:"Ophthalmology",    deptId:"dept9", shift:"14:00–17:00", status:"Available",   img:"https://i.pravatar.cc/80?img=25", phone:"+1 555-0107", email:"y.tanaka@wellnest.com",      pts:67,  exp:5,  rating:4.4, license:"LIC-OP-0091", blood:"B+", bio:"Ophthalmologist with expertise in retinal detachment, glaucoma and cataract surgery.", sch:{Mon:true,Tue:true,Wed:false,Thu:true,Fri:true,Sat:false,Sun:false} },
  { id:"d8",  name:"Dr. Sofia Reyes",      spec:"Oncology",         dept:"Oncology",         deptId:"dept8", shift:"09:00–13:00", status:"Unavailable", img:"https://i.pravatar.cc/80?img=30", phone:"+1 555-0108", email:"s.reyes@wellnest.com",       pts:58,  exp:14, rating:4.8, license:"LIC-ON-0055", blood:"A-", bio:"Medical oncologist specialising in breast, lung and gastrointestinal cancers.", sch:{Mon:false,Tue:true,Wed:true,Thu:true,Fri:false,Sat:false,Sun:false} },
  { id:"d9",  name:"Dr. Ravi Patel",       spec:"Endocrinology",    dept:"General Medicine", deptId:"dept1", shift:"08:00–12:00", status:"Available",   img:"https://i.pravatar.cc/80?img=33", phone:"+1 555-0109", email:"r.patel@wellnest.com",       pts:104, exp:9,  rating:4.7, license:"LIC-EN-0018", blood:"O+", bio:"Endocrinologist specialising in diabetes management, thyroid disorders and metabolic disease.", sch:{Mon:true,Tue:false,Wed:true,Thu:true,Fri:true,Sat:false,Sun:false} },
  { id:"d10", name:"Dr. Amara Osei",       spec:"Psychiatry",       dept:"Psychiatry",       deptId:"dept10",shift:"10:00–14:00", status:"Available",   img:"https://i.pravatar.cc/80?img=36", phone:"+1 555-0110", email:"a.osei@wellnest.com",        pts:82,  exp:7,  rating:4.6, license:"LIC-PS-0107", blood:"B-", bio:"Psychiatrist specialising in mood disorders, PTSD, and evidence-based psychotherapy.", sch:{Mon:true,Tue:true,Wed:true,Thu:false,Fri:true,Sat:false,Sun:false} },
];

// ─────────────────────────────────────────────────────────────
// NURSES  (n1–n12)
// ─────────────────────────────────────────────────────────────
export const NURSES = [
  { id:"n1",  name:"Patricia Cole",    deptId:"dept1", dept:"General Medicine", ward:"Ward B", shift:"Morning (06:00–14:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=32", phone:"+1 555-1001", email:"p.cole@wellnest.com",      exp:8,  rank:"Senior Nurse",  license:"NUR-001", rating:4.9, supervisorId:"d1",  assignedPats:["p1","p7"],   skills:["IV Therapy","Wound Care","Patient Education","Vital Signs"] },
  { id:"n2",  name:"Marcus Webb",      deptId:"dept2", dept:"Emergency",        ward:"ICU",    shift:"Morning (06:00–14:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=55", phone:"+1 555-1002", email:"m.webb@wellnest.com",       exp:11, rank:"Charge Nurse",  license:"NUR-002", rating:4.8, supervisorId:"d6",  assignedPats:["p3"],        skills:["Critical Care","Ventilator Management","ACLS","Triage"] },
  { id:"n3",  name:"Sunita Kapoor",    deptId:"dept3", dept:"Orthopedics",      ward:"Ward A", shift:"Morning (06:00–14:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=38", phone:"+1 555-1003", email:"s.kapoor@wellnest.com",     exp:6,  rank:"Staff Nurse",   license:"NUR-003", rating:4.6, supervisorId:"d2",  assignedPats:["p2","p14"],  skills:["Post-Op Care","Physiotherapy Assist","Wound Care"] },
  { id:"n4",  name:"Leon Tremblay",    deptId:"dept4", dept:"Cardiology",       ward:"Ward D", shift:"Evening (14:00–22:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=56", phone:"+1 555-1004", email:"l.tremblay@wellnest.com",   exp:9,  rank:"Senior Nurse",  license:"NUR-004", rating:4.7, supervisorId:"d3",  assignedPats:["p8","p13"],  skills:["Cardiac Monitoring","Defibrillation","ACLS","ECG"] },
  { id:"n5",  name:"Aisha Balogun",    deptId:"dept5", dept:"Pediatrics",       ward:"Ward C", shift:"Morning (06:00–14:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=42", phone:"+1 555-1005", email:"a.balogun@wellnest.com",    exp:5,  rank:"Staff Nurse",   license:"NUR-005", rating:4.8, supervisorId:"d4",  assignedPats:["p4","p9"],   skills:["Pediatric Care","Neonatal","Vaccination","Family Education"] },
  { id:"n6",  name:"Tom Fischer",      deptId:"dept6", dept:"Dermatology",      ward:"Ward B", shift:"Evening (14:00–22:00)", status:"Off Duty", img:"https://i.pravatar.cc/80?img=61", phone:"+1 555-1006", email:"t.fischer@wellnest.com",    exp:4,  rank:"Staff Nurse",   license:"NUR-006", rating:4.4, supervisorId:"d5",  assignedPats:["p5"],        skills:["Wound Dressing","Allergy Testing","Patient Records"] },
  { id:"n7",  name:"Grace Mwangi",     deptId:"dept7", dept:"Neurology",        ward:"Ward A", shift:"Night (22:00–06:00)",  status:"On Duty",  img:"https://i.pravatar.cc/80?img=44", phone:"+1 555-1007", email:"g.mwangi@wellnest.com",     exp:7,  rank:"Senior Nurse",  license:"NUR-007", rating:4.9, supervisorId:"d6",  assignedPats:["p6"],        skills:["Neuro Assessment","Seizure Protocol","ICP Monitoring"] },
  { id:"n8",  name:"David Park",       deptId:"dept8", dept:"Oncology",         ward:"Ward C", shift:"Morning (06:00–14:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=67", phone:"+1 555-1008", email:"d.park@wellnest.com",       exp:10, rank:"Charge Nurse",  license:"NUR-008", rating:4.7, supervisorId:"d8",  assignedPats:["p15"],       skills:["Chemo Administration","Palliative Care","Central Line","PICC"] },
  { id:"n9",  name:"Fatima Al-Hassan", deptId:"dept1", dept:"General Medicine", ward:"Ward B", shift:"Evening (14:00–22:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=47", phone:"+1 555-1009", email:"f.alhassan@wellnest.com",   exp:3,  rank:"Junior Nurse",  license:"NUR-009", rating:4.5, supervisorId:"d1",  assignedPats:["p11","p12"], skills:["Vital Signs","IV Insertion","Patient Mobility"] },
  { id:"n10", name:"Carlos Medina",    deptId:"dept2", dept:"Emergency",        ward:"ICU",    shift:"Night (22:00–06:00)",  status:"On Duty",  img:"https://i.pravatar.cc/80?img=68", phone:"+1 555-1010", email:"c.medina@wellnest.com",     exp:12, rank:"Charge Nurse",  license:"NUR-010", rating:4.8, supervisorId:"d6",  assignedPats:["p3"],        skills:["Trauma Care","ACLS","ICU Protocols","Blood Transfusion"] },
  { id:"n11", name:"Yemi Adeyinka",    deptId:"dept4", dept:"Cardiology",       ward:"Ward D", shift:"Night (22:00–06:00)",  status:"On Leave", img:"https://i.pravatar.cc/80?img=39", phone:"+1 555-1011", email:"y.adeyinka@wellnest.com",   exp:6,  rank:"Staff Nurse",   license:"NUR-011", rating:4.6, supervisorId:"d3",  assignedPats:[],            skills:["Cardiac Monitoring","Post-Op Care","Medication Admin"] },
  { id:"n12", name:"Eva Kowalski",     deptId:"dept9", dept:"Ophthalmology",    ward:"Ward A", shift:"Morning (06:00–14:00)", status:"On Duty",  img:"https://i.pravatar.cc/80?img=43", phone:"+1 555-1012", email:"e.kowalski@wellnest.com",   exp:5,  rank:"Staff Nurse",   license:"NUR-012", rating:4.5, supervisorId:"d7",  assignedPats:["p10"],       skills:["Eye Care","Pre/Post-Op","Tonometry Assist","Patient Education"] },
];

// ─────────────────────────────────────────────────────────────
// PATIENTS  (p1–p15)
// ─────────────────────────────────────────────────────────────
export const PATS = [
  { id:"p1",  name:"Caren G. Simpson", dob:"1985-03-12", age:39, gender:"Female", blood:"A+",  phone:"+1 555-2001", email:"c.simpson@mail.com",  admitted:"2028-07-18", ward:"Ward B", room:"B-204", doctorId:"d1",  nurseId:"n1",  doctor:"Dr. Petra Winsbury",   diagnosis:"Hypertension",           status:"Admitted",   img:"https://i.pravatar.cc/60?img=47", weight:"68kg", height:"165cm", allergies:"Penicillin",       notes:"Responds well to amlodipine 5mg. BP monitored 3x daily.", deptId:"dept1" },
  { id:"p2",  name:"Edgar Warrow",     dob:"1972-11-28", age:55, gender:"Male",   blood:"O-",  phone:"+1 555-2002", email:"e.warrow@mail.com",   admitted:"2028-07-19", ward:"Ward A", room:"A-102", doctorId:"d2",  nurseId:"n3",  doctor:"Dr. Ameena Karim",     diagnosis:"Fractured Tibia",        status:"Admitted",   img:"https://i.pravatar.cc/60?img=53", weight:"82kg", height:"178cm", allergies:"None",             notes:"Physiotherapy Mon/Wed/Fri. Non-weight bearing.", deptId:"dept3" },
  { id:"p3",  name:"Ocean Jane Lupre", dob:"1990-07-04", age:34, gender:"Female", blood:"B+",  phone:"+1 555-2003", email:"o.lupre@mail.com",    admitted:"2028-07-20", ward:"ICU",    room:"ICU-3", doctorId:"d3",  nurseId:"n2",  doctor:"Dr. Olivia Martinez",  diagnosis:"Cardiac Arrhythmia",     status:"Critical",   img:"https://i.pravatar.cc/60?img=44", weight:"61kg", height:"162cm", allergies:"Aspirin,Ibuprofen",notes:"Continuous cardiac monitoring. IV amiodarone infusion.", deptId:"dept4" },
  { id:"p4",  name:"Shane Riddick",    dob:"2015-09-19", age:12, gender:"Male",   blood:"AB+", phone:"+1 555-2004", email:"s.riddick@mail.com",  admitted:"2028-07-17", ward:"Ward C", room:"C-310", doctorId:"d4",  nurseId:"n5",  doctor:"Dr. Damian Sanchez",   diagnosis:"Acute Bronchitis",       status:"Recovering", img:"https://i.pravatar.cc/60?img=57", weight:"38kg", height:"148cm", allergies:"Latex",            notes:"Nebuliser therapy twice daily. Improving steadily.", deptId:"dept5" },
  { id:"p5",  name:"Queen Lawnston",   dob:"1998-02-22", age:26, gender:"Female", blood:"O+",  phone:"+1 555-2005", email:"q.lawnston@mail.com", admitted:"2028-07-20", ward:"Ward B", room:"B-210", doctorId:"d5",  nurseId:"n6",  doctor:"Dr. Chloe Harrington", diagnosis:"Eczema Flare-Up",        status:"Outpatient", img:"https://i.pravatar.cc/60?img=45", weight:"55kg", height:"160cm", allergies:"Fragrance",        notes:"Topical corticosteroids prescribed. Follow-up in 2 weeks.", deptId:"dept6" },
  { id:"p6",  name:"Felix Mueller",    dob:"1965-05-30", age:59, gender:"Male",   blood:"A-",  phone:"+1 555-2006", email:"f.mueller@mail.com",  admitted:"2028-07-10", ward:"—",      room:"—",     doctorId:"d6",  nurseId:"n7",  doctor:"Dr. James Okafor",     diagnosis:"Migraine Cluster",       status:"Discharged", img:"https://i.pravatar.cc/60?img=60", weight:"78kg", height:"175cm", allergies:"None",             notes:"Discharged with topiramate 50mg. Follow-up in 4 weeks.", deptId:"dept7" },
  { id:"p7",  name:"Lea Rousseau",     dob:"2001-12-14", age:22, gender:"Female", blood:"B-",  phone:"+1 555-2007", email:"l.rousseau@mail.com", admitted:"2028-07-20", ward:"Ward A", room:"A-108", doctorId:"d1",  nurseId:"n1",  doctor:"Dr. Petra Winsbury",   diagnosis:"Influenza",              status:"Admitted",   img:"https://i.pravatar.cc/60?img=48", weight:"52kg", height:"158cm", allergies:"Sulfa drugs",      notes:"IV fluids 1L/8h. Antipyretics. Temperature trending down.", deptId:"dept1" },
  { id:"p8",  name:"Omar Ali",         dob:"1979-08-09", age:44, gender:"Male",   blood:"AB-", phone:"+1 555-2008", email:"o.ali@mail.com",      admitted:"2028-07-15", ward:"Ward D", room:"D-401", doctorId:"d3",  nurseId:"n4",  doctor:"Dr. Olivia Martinez",  diagnosis:"Coronary Artery Disease",status:"Recovering", img:"https://i.pravatar.cc/60?img=59", weight:"88kg", height:"180cm", allergies:"Clopidogrel",      notes:"Post-stent placement. Daily aspirin 100mg + statins.", deptId:"dept4" },
  { id:"p9",  name:"Camila Alvarez",   dob:"1993-04-17", age:31, gender:"Female", blood:"A+",  phone:"+1 555-2009", email:"c.alvarez@mail.com",  admitted:"2028-07-21", ward:"Ward C", room:"C-302", doctorId:"d4",  nurseId:"n5",  doctor:"Dr. Damian Sanchez",   diagnosis:"Appendicitis",           status:"Surgery",    img:"https://i.pravatar.cc/60?img=46", weight:"60kg", height:"163cm", allergies:"Codeine",          notes:"Appendectomy performed. Post-op monitoring active.", deptId:"dept5" },
  { id:"p10", name:"Thabo van Rooyen", dob:"1988-01-05", age:36, gender:"Male",   blood:"O+",  phone:"+1 555-2010", email:"t.rooyen@mail.com",   admitted:"2028-07-19", ward:"Ward B", room:"B-206", doctorId:"d7",  nurseId:"n12", doctor:"Dr. Yuki Tanaka",      diagnosis:"Glaucoma",               status:"Outpatient", img:"https://i.pravatar.cc/60?img=52", weight:"74kg", height:"176cm", allergies:"None",             notes:"IOP managed with timolol 0.5% drops. Bi-monthly monitoring.", deptId:"dept9" },
  { id:"p11", name:"Miriam Okonkwo",   dob:"1974-06-18", age:50, gender:"Female", blood:"B+",  phone:"+1 555-2011", email:"m.okonkwo@mail.com",  admitted:"2028-07-21", ward:"Ward B", room:"B-208", doctorId:"d9",  nurseId:"n9",  doctor:"Dr. Ravi Patel",       diagnosis:"Type 2 Diabetes",        status:"Admitted",   img:"https://i.pravatar.cc/60?img=49", weight:"76kg", height:"162cm", allergies:"Metformin",        notes:"Insulin therapy adjusted. Daily glucose monitoring.", deptId:"dept1" },
  { id:"p12", name:"Ethan Crawford",   dob:"2003-03-25", age:25, gender:"Male",   blood:"A+",  phone:"+1 555-2012", email:"e.crawford@mail.com", admitted:"2028-07-22", ward:"Ward B", room:"B-212", doctorId:"d10", nurseId:"n9",  doctor:"Dr. Amara Osei",       diagnosis:"Anxiety Disorder",       status:"Admitted",   img:"https://i.pravatar.cc/60?img=54", weight:"70kg", height:"174cm", allergies:"None",             notes:"CBT sessions started. Lorazepam 0.5mg PRN prescribed.", deptId:"dept10" },
  { id:"p13", name:"Rosa Iglesias",    dob:"1957-09-11", age:67, gender:"Female", blood:"O-",  phone:"+1 555-2013", email:"r.iglesias@mail.com", admitted:"2028-07-20", ward:"Ward D", room:"D-404", doctorId:"d3",  nurseId:"n4",  doctor:"Dr. Olivia Martinez",  diagnosis:"Heart Failure",          status:"Critical",   img:"https://i.pravatar.cc/60?img=50", weight:"64kg", height:"158cm", allergies:"ACE inhibitors",   notes:"Furosemide 40mg IV twice daily. Daily weight monitoring.", deptId:"dept4" },
  { id:"p14", name:"Kwame Asante",     dob:"1995-11-30", age:28, gender:"Male",   blood:"AB+", phone:"+1 555-2014", email:"k.asante@mail.com",   admitted:"2028-07-22", ward:"Ward A", room:"A-110", doctorId:"d2",  nurseId:"n3",  doctor:"Dr. Ameena Karim",     diagnosis:"Spinal Disc Herniation", status:"Admitted",   img:"https://i.pravatar.cc/60?img=58", weight:"80kg", height:"182cm", allergies:"NSAIDs",           notes:"Conservative management. Physiotherapy referral pending.", deptId:"dept3" },
  { id:"p15", name:"Priya Sharma",     dob:"1982-07-07", age:42, gender:"Female", blood:"B+",  phone:"+1 555-2015", email:"p.sharma@mail.com",   admitted:"2028-07-23", ward:"Ward C", room:"C-306", doctorId:"d8",  nurseId:"n8",  doctor:"Dr. Sofia Reyes",      diagnosis:"Breast Cancer Stage II", status:"Admitted",   img:"https://i.pravatar.cc/60?img=51", weight:"58kg", height:"165cm", allergies:"Taxol",            notes:"Cycle 3 of chemotherapy scheduled. Anti-emetics pre-loaded.", deptId:"dept8" },
];

// ─────────────────────────────────────────────────────────────
// NURSE TASKS
// ─────────────────────────────────────────────────────────────
export const NURSE_TASKS = [
  { id:"t1",  nurseId:"n1",  patientId:"p1",  title:"Morning Vitals",            category:"Vitals",     priority:"High",   status:"Completed",   due:"2028-07-21 08:00", notes:"BP 138/86, HR 78, Temp 36.8C" },
  { id:"t2",  nurseId:"n1",  patientId:"p7",  title:"IV Fluid Check",            category:"Medication", priority:"High",   status:"Completed",   due:"2028-07-21 09:00", notes:"1L NS running. Site clean. No infiltration." },
  { id:"t3",  nurseId:"n1",  patientId:"p1",  title:"Blood Pressure Monitoring", category:"Vitals",     priority:"Normal", status:"In Progress", due:"2028-07-21 12:00", notes:"Every 4 hours per Dr. Winsbury's orders." },
  { id:"t4",  nurseId:"n2",  patientId:"p3",  title:"Cardiac Monitor Review",    category:"Vitals",     priority:"Urgent", status:"Completed",   due:"2028-07-21 07:00", notes:"Rhythm irregular. Notified Dr. Martinez." },
  { id:"t5",  nurseId:"n2",  patientId:"p3",  title:"Amiodarone Infusion",       category:"Medication", priority:"Urgent", status:"In Progress", due:"2028-07-21 10:00", notes:"150mg/hr via central line. Rate stable." },
  { id:"t6",  nurseId:"n3",  patientId:"p2",  title:"Wound Dressing Change",     category:"Wound Care", priority:"High",   status:"Completed",   due:"2028-07-21 09:30", notes:"Clean, dry, intact. No signs of infection." },
  { id:"t7",  nurseId:"n3",  patientId:"p14", title:"Post-Op Assessment",        category:"Assessment", priority:"High",   status:"In Progress", due:"2028-07-21 11:00", notes:"Pain level 4/10. Mobility assessment scheduled." },
  { id:"t8",  nurseId:"n4",  patientId:"p8",  title:"Aspirin Administration",    category:"Medication", priority:"Normal", status:"Completed",   due:"2028-07-21 08:30", notes:"100mg with breakfast as prescribed." },
  { id:"t9",  nurseId:"n4",  patientId:"p13", title:"Furosemide IV",             category:"Medication", priority:"Urgent", status:"Due",         due:"2028-07-21 14:00", notes:"40mg IV per cardiology protocol." },
  { id:"t10", nurseId:"n5",  patientId:"p4",  title:"Nebuliser Therapy",         category:"Treatment",  priority:"High",   status:"Completed",   due:"2028-07-21 08:00", notes:"Salbutamol 2.5mg. Good response." },
  { id:"t11", nurseId:"n5",  patientId:"p9",  title:"Post-Appendectomy Check",   category:"Assessment", priority:"High",   status:"In Progress", due:"2028-07-21 10:00", notes:"Wound clean. Bowel sounds returning." },
  { id:"t12", nurseId:"n7",  patientId:"p6",  title:"Discharge Summary Review",  category:"Admin",      priority:"Normal", status:"Completed",   due:"2028-07-21 09:00", notes:"Patient educated on medications and follow-up." },
  { id:"t13", nurseId:"n8",  patientId:"p15", title:"Pre-Chemo Assessment",      category:"Assessment", priority:"Urgent", status:"Due",         due:"2028-07-21 11:00", notes:"CBC, renal panel required before chemo start." },
  { id:"t14", nurseId:"n9",  patientId:"p11", title:"Blood Glucose Check",       category:"Vitals",     priority:"High",   status:"Due",         due:"2028-07-21 12:00", notes:"Fasting glucose monitoring per endocrinology." },
  { id:"t15", nurseId:"n9",  patientId:"p12", title:"Mental Status Assessment",  category:"Assessment", priority:"Normal", status:"Scheduled",   due:"2028-07-21 15:00", notes:"GAD-7 questionnaire for Dr. Osei review." },
  { id:"t16", nurseId:"n10", patientId:"p3",  title:"Night Vital Signs",         category:"Vitals",     priority:"Urgent", status:"Scheduled",   due:"2028-07-21 22:00", notes:"Q2h monitoring. Alert Dr. Martinez if HR>120." },
  { id:"t17", nurseId:"n1",  patientId:"p1",  title:"Evening Medications",       category:"Medication", priority:"Normal", status:"Due",         due:"2028-07-21 18:00", notes:"Amlodipine 5mg, Atorvastatin 20mg with dinner." },
  { id:"t18", nurseId:"n4",  patientId:"p8",  title:"ECG Recording",             category:"Diagnostics",priority:"High",   status:"Scheduled",   due:"2028-07-21 16:00", notes:"Baseline ECG prior to cardiology review." },
];

// ─────────────────────────────────────────────────────────────
// MEDICATION ADMINISTRATION RECORDS (MAR)
// ─────────────────────────────────────────────────────────────
export const MAR = [
  { id:"mar1",  patientId:"p1",  nurseId:"n1",  medication:"Amlodipine 5mg",       route:"Oral",      time:"08:00", status:"Administered", date:"2028-07-21", notes:"With breakfast" },
  { id:"mar2",  patientId:"p1",  nurseId:"n1",  medication:"Atorvastatin 20mg",    route:"Oral",      time:"20:00", status:"Due",          date:"2028-07-21", notes:"With dinner" },
  { id:"mar3",  patientId:"p3",  nurseId:"n2",  medication:"Amiodarone 150mg/hr",  route:"IV",        time:"07:00", status:"Administered", date:"2028-07-21", notes:"Central line infusion" },
  { id:"mar4",  patientId:"p3",  nurseId:"n10", medication:"Heparin 5000U",        route:"IV",        time:"22:00", status:"Scheduled",    date:"2028-07-21", notes:"Prophylactic anticoagulation" },
  { id:"mar5",  patientId:"p4",  nurseId:"n5",  medication:"Salbutamol 2.5mg",     route:"Nebuliser", time:"08:00", status:"Administered", date:"2028-07-21", notes:"Good bronchodilator response" },
  { id:"mar6",  patientId:"p4",  nurseId:"n5",  medication:"Prednisolone 1mg/kg",  route:"Oral",      time:"12:00", status:"Due",          date:"2028-07-21", notes:"Reducing course" },
  { id:"mar7",  patientId:"p7",  nurseId:"n1",  medication:"Paracetamol 1g",       route:"IV",        time:"06:00", status:"Administered", date:"2028-07-21", notes:"Pyrexia management" },
  { id:"mar8",  patientId:"p7",  nurseId:"n1",  medication:"Normal Saline 1L",     route:"IV",        time:"09:00", status:"Administered", date:"2028-07-21", notes:"Hydration support" },
  { id:"mar9",  patientId:"p8",  nurseId:"n4",  medication:"Aspirin 100mg",        route:"Oral",      time:"08:30", status:"Administered", date:"2028-07-21", notes:"Post-stent antiplatelet" },
  { id:"mar10", patientId:"p8",  nurseId:"n4",  medication:"Atorvastatin 40mg",    route:"Oral",      time:"20:00", status:"Scheduled",    date:"2028-07-21", notes:"Lipid management" },
  { id:"mar11", patientId:"p11", nurseId:"n9",  medication:"Insulin Glargine 20U", route:"SubQ",      time:"22:00", status:"Scheduled",    date:"2028-07-21", notes:"Basal insulin before bedtime" },
  { id:"mar12", patientId:"p13", nurseId:"n4",  medication:"Furosemide 40mg",      route:"IV",        time:"08:00", status:"Administered", date:"2028-07-21", notes:"Fluid overload management" },
  { id:"mar13", patientId:"p15", nurseId:"n8",  medication:"Ondansetron 8mg",      route:"IV",        time:"10:00", status:"Administered", date:"2028-07-21", notes:"Pre-chemo anti-emetic" },
];

// ─────────────────────────────────────────────────────────────
// APPOINTMENTS  (a1–a16)
// ─────────────────────────────────────────────────────────────
export const APPTS = [
  { id:"a1",  patientId:"p1",  name:"Caren G. Simpson", date:"2028-07-20", time:"09:00", doctorId:"d1",  doctor:"Dr. Petra Winsbury",   treatment:"Routine Check-Up",     status:"Confirmed", priority:"Normal", notes:"Follow-up on blood pressure readings.",             dept:"General Medicine" },
  { id:"a2",  patientId:"p2",  name:"Edgar Warrow",     date:"2028-07-20", time:"10:00", doctorId:"d2",  doctor:"Dr. Ameena Karim",     treatment:"Orthopedic Consult",   status:"Pending",   priority:"High",   notes:"Review X-ray results. Discuss physiotherapy plan.", dept:"Orthopedics" },
  { id:"a3",  patientId:"p3",  name:"Ocean Jane Lupre", date:"2028-07-20", time:"11:00", doctorId:"d3",  doctor:"Dr. Olivia Martinez",  treatment:"Cardiology Review",    status:"Confirmed", priority:"Urgent", notes:"Arrhythmia monitoring. ECG required.",              dept:"Cardiology" },
  { id:"a4",  patientId:"p4",  name:"Shane Riddick",    date:"2028-07-20", time:"12:00", doctorId:"d4",  doctor:"Dr. Damian Sanchez",   treatment:"Pediatric Check",      status:"Cancelled", priority:"Normal", notes:"Parent requested reschedule.",                      dept:"Pediatrics" },
  { id:"a5",  patientId:"p5",  name:"Queen Lawnston",   date:"2028-07-20", time:"13:00", doctorId:"d5",  doctor:"Dr. Chloe Harrington", treatment:"Skin Consultation",    status:"Pending",   priority:"Normal", notes:"Initial eczema assessment.",                        dept:"Dermatology" },
  { id:"a6",  patientId:"p6",  name:"Felix Mueller",    date:"2028-07-21", time:"09:30", doctorId:"d6",  doctor:"Dr. James Okafor",     treatment:"Neurology Follow-Up",  status:"Confirmed", priority:"Normal", notes:"Post-discharge medication review.",                 dept:"Emergency" },
  { id:"a7",  patientId:"p7",  name:"Lea Rousseau",     date:"2028-07-21", time:"14:00", doctorId:"d1",  doctor:"Dr. Petra Winsbury",   treatment:"Flu Treatment",        status:"Pending",   priority:"High",   notes:"Check temperature progression.",                    dept:"General Medicine" },
  { id:"a8",  patientId:"p8",  name:"Omar Ali",         date:"2028-07-22", time:"10:00", doctorId:"d3",  doctor:"Dr. Olivia Martinez",  treatment:"ECG & Echo",           status:"Confirmed", priority:"High",   notes:"Six-week post-stent check. Fasting required.",      dept:"Cardiology" },
  { id:"a9",  patientId:"p9",  name:"Camila Alvarez",   date:"2028-07-22", time:"08:00", doctorId:"d4",  doctor:"Dr. Damian Sanchez",   treatment:"Pre-Op Evaluation",    status:"Confirmed", priority:"Urgent", notes:"Pre-surgery blood panel required.",                 dept:"Pediatrics" },
  { id:"a10", patientId:"p10", name:"Thabo van Rooyen", date:"2028-07-23", time:"15:00", doctorId:"d7",  doctor:"Dr. Yuki Tanaka",      treatment:"Eye Pressure Test",    status:"Pending",   priority:"Normal", notes:"Bi-monthly IOP monitoring.",                        dept:"Ophthalmology" },
  { id:"a11", patientId:"p11", name:"Miriam Okonkwo",   date:"2028-07-22", time:"11:00", doctorId:"d9",  doctor:"Dr. Ravi Patel",       treatment:"Diabetes Review",      status:"Confirmed", priority:"High",   notes:"HbA1c results review. Insulin adjustment.",         dept:"General Medicine" },
  { id:"a12", patientId:"p12", name:"Ethan Crawford",   date:"2028-07-22", time:"15:00", doctorId:"d10", doctor:"Dr. Amara Osei",       treatment:"Psychiatry Consult",   status:"Confirmed", priority:"Normal", notes:"CBT progress assessment.",                          dept:"Psychiatry" },
  { id:"a13", patientId:"p13", name:"Rosa Iglesias",    date:"2028-07-21", time:"08:00", doctorId:"d3",  doctor:"Dr. Olivia Martinez",  treatment:"Cardiology Review",    status:"Confirmed", priority:"Urgent", notes:"Heart failure monitoring. Fluid balance critical.",  dept:"Cardiology" },
  { id:"a14", patientId:"p14", name:"Kwame Asante",     date:"2028-07-23", time:"09:30", doctorId:"d2",  doctor:"Dr. Ameena Karim",     treatment:"Spine MRI Review",     status:"Pending",   priority:"High",   notes:"MRI results ready. Surgical decision pending.",     dept:"Orthopedics" },
  { id:"a15", patientId:"p15", name:"Priya Sharma",     date:"2028-07-23", time:"10:00", doctorId:"d8",  doctor:"Dr. Sofia Reyes",      treatment:"Chemotherapy Cycle 3", status:"Confirmed", priority:"Urgent", notes:"Pre-chemo labs required. Port access check.",        dept:"Oncology" },
  { id:"a16", patientId:"p1",  name:"Caren G. Simpson", date:"2028-07-25", time:"09:00", doctorId:"d1",  doctor:"Dr. Petra Winsbury",   treatment:"BP Follow-Up",         status:"Pending",   priority:"Normal", notes:"2-week follow-up review.",                          dept:"General Medicine" },
];

// ─────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────
export const PAYS = [
  { id:"INV-0041", patientId:"p1",  patient:"Caren G. Simpson", date:"2028-07-18", due:"2028-08-18", amount:320,  paid:320,  service:"Routine Check-Up",       status:"Paid",    method:"Card",      insurance:"BlueCross",    notes:"" },
  { id:"INV-0042", patientId:"p2",  patient:"Edgar Warrow",     date:"2028-07-19", due:"2028-08-05", amount:850,  paid:0,    service:"Orthopedic Consult",     status:"Pending", method:"Insurance", insurance:"Aetna",        notes:"Insurance pre-auth pending." },
  { id:"INV-0043", patientId:"p3",  patient:"Ocean Jane Lupre", date:"2028-07-20", due:"2028-08-01", amount:2400, paid:0,    service:"ICU Admission",          status:"Pending", method:"Insurance", insurance:"UnitedHealth", notes:"Daily room charges accruing." },
  { id:"INV-0044", patientId:"p4",  patient:"Shane Riddick",    date:"2028-07-17", due:"2028-08-17", amount:180,  paid:180,  service:"Bronchitis Treatment",   status:"Paid",    method:"Cash",      insurance:"—",            notes:"" },
  { id:"INV-0045", patientId:"p5",  patient:"Queen Lawnston",   date:"2028-07-20", due:"2028-08-20", amount:230,  paid:230,  service:"Dermatology Consult",    status:"Paid",    method:"Card",      insurance:"Cigna",        notes:"" },
  { id:"INV-0046", patientId:"p6",  patient:"Felix Mueller",    date:"2028-07-10", due:"2028-08-10", amount:460,  paid:460,  service:"Neurology + Imaging",    status:"Paid",    method:"Card",      insurance:"Medicare",     notes:"" },
  { id:"INV-0047", patientId:"p7",  patient:"Lea Rousseau",     date:"2028-07-20", due:"2028-07-28", amount:210,  paid:0,    service:"Flu Treatment",          status:"Overdue", method:"Cash",      insurance:"—",            notes:"Patient notified via SMS. 3 days overdue." },
  { id:"INV-0048", patientId:"p8",  patient:"Omar Ali",         date:"2028-07-15", due:"2028-07-22", amount:1200, paid:0,    service:"Cardiology Workup",      status:"Overdue", method:"Insurance", insurance:"Humana",       notes:"Escalated to billing dept. Insurance claim disputed." },
  { id:"INV-0049", patientId:"p9",  patient:"Camila Alvarez",   date:"2028-07-21", due:"2028-08-21", amount:3800, paid:1000, service:"Appendectomy Surgery",   status:"Partial", method:"Insurance", insurance:"Anthem",       notes:"Partial $1,000 received. Balance $2,800 pending." },
  { id:"INV-0050", patientId:"p10", patient:"Thabo van Rooyen", date:"2028-07-19", due:"2028-08-19", amount:290,  paid:290,  service:"Ophthalmology Consult",  status:"Paid",    method:"Card",      insurance:"Cigna",        notes:"" },
  { id:"INV-0051", patientId:"p11", patient:"Miriam Okonkwo",   date:"2028-07-21", due:"2028-08-21", amount:680,  paid:340,  service:"Diabetes Management",    status:"Partial", method:"Insurance", insurance:"Aetna",        notes:"Partial payment received. Awaiting insurance settlement." },
  { id:"INV-0052", patientId:"p12", patient:"Ethan Crawford",   date:"2028-07-22", due:"2028-08-22", amount:420,  paid:420,  service:"Psychiatry Consult",     status:"Paid",    method:"Card",      insurance:"BlueCross",    notes:"" },
  { id:"INV-0053", patientId:"p13", patient:"Rosa Iglesias",    date:"2028-07-20", due:"2028-07-27", amount:1800, paid:0,    service:"Heart Failure ICU",      status:"Overdue", method:"Insurance", insurance:"Medicare",     notes:"Critical patient. Finance dept. notified." },
  { id:"INV-0054", patientId:"p14", patient:"Kwame Asante",     date:"2028-07-22", due:"2028-08-22", amount:540,  paid:0,    service:"Spine Consultation",     status:"Pending", method:"Card",      insurance:"—",            notes:"Awaiting MRI billing code." },
  { id:"INV-0055", patientId:"p15", patient:"Priya Sharma",     date:"2028-07-23", due:"2028-08-23", amount:5200, paid:2600, service:"Chemotherapy Cycle 3",   status:"Partial", method:"Insurance", insurance:"UnitedHealth", notes:"50% received. Remaining balance after insurance review." },
];

// ─────────────────────────────────────────────────────────────
// INVENTORY
// ─────────────────────────────────────────────────────────────
export const INV = [
  { id:"i1",  name:"Surgical Gloves (L)",      cat:"PPE",         stock:1200, unit:"pairs", reorder:500,  cost:0.40,  supplier:"MedSupply Co.",   ordered:"2028-07-01", expiry:"2030-06-01" },
  { id:"i2",  name:"N95 Respirator Masks",     cat:"PPE",         stock:340,  unit:"pcs",   reorder:200,  cost:2.50,  supplier:"SafeBreath Inc.", ordered:"2028-06-15", expiry:"2031-01-01" },
  { id:"i3",  name:"IV Cannula 18G",           cat:"Consumables", stock:85,   unit:"pcs",   reorder:150,  cost:1.20,  supplier:"MedSupply Co.",   ordered:"2028-07-05", expiry:"2029-12-01" },
  { id:"i4",  name:"Paracetamol 500mg",        cat:"Medication",  stock:4500, unit:"tabs",  reorder:1000, cost:0.05,  supplier:"PharmaPlus",      ordered:"2028-07-10", expiry:"2030-03-01" },
  { id:"i5",  name:"Amoxicillin 250mg",        cat:"Medication",  stock:620,  unit:"caps",  reorder:300,  cost:0.18,  supplier:"PharmaPlus",      ordered:"2028-07-08", expiry:"2029-09-01" },
  { id:"i6",  name:"Insulin Syringes 1ml",     cat:"Consumables", stock:230,  unit:"pcs",   reorder:100,  cost:0.80,  supplier:"DiaMed Ltd.",     ordered:"2028-07-12", expiry:"2030-01-01" },
  { id:"i7",  name:"Pulse Oximeter",           cat:"Equipment",   stock:14,   unit:"units", reorder:5,    cost:28.00, supplier:"TechMed",         ordered:"2028-05-20", expiry:"N/A" },
  { id:"i8",  name:"Wheelchair (Standard)",    cat:"Equipment",   stock:8,    unit:"units", reorder:3,    cost:180,   supplier:"MobileCare",      ordered:"2028-04-01", expiry:"N/A" },
  { id:"i9",  name:"Blood Glucose Strips",     cat:"Diagnostics", stock:60,   unit:"boxes", reorder:40,   cost:12.00, supplier:"DiaMed Ltd.",     ordered:"2028-07-14", expiry:"2029-06-01" },
  { id:"i10", name:"Sterile Bandages",         cat:"Consumables", stock:920,  unit:"rolls", reorder:300,  cost:0.60,  supplier:"WoundCare Inc.",  ordered:"2028-07-03", expiry:"2031-01-01" },
  { id:"i11", name:"Amiodarone 150mg Vials",   cat:"Medication",  stock:28,   unit:"vials", reorder:20,   cost:18.00, supplier:"PharmaPlus",      ordered:"2028-07-15", expiry:"2029-11-01" },
  { id:"i12", name:"ECG Electrodes",           cat:"Diagnostics", stock:180,  unit:"pcs",   reorder:100,  cost:0.35,  supplier:"TechMed",         ordered:"2028-07-10", expiry:"2030-06-01" },
  { id:"i13", name:"Ondansetron 8mg IV",       cat:"Medication",  stock:44,   unit:"vials", reorder:30,   cost:4.50,  supplier:"PharmaPlus",      ordered:"2028-07-18", expiry:"2029-08-01" },
  { id:"i14", name:"Foley Catheter Kit",       cat:"Consumables", stock:62,   unit:"kits",  reorder:40,   cost:6.80,  supplier:"MedSupply Co.",   ordered:"2028-07-12", expiry:"2031-01-01" },
];

// ─────────────────────────────────────────────────────────────
// MESSAGES
// ─────────────────────────────────────────────────────────────
export const MSGS = [
  { id:"m1", from:"Dr. Ameena Karim",    role:"Orthopedics",     avatar:"https://i.pravatar.cc/40?img=5",  time:"10:32 AM", unread:2, preview:"Edgar Warrow needs urgent X-ray review today.",
    thread:[
      { id:mkId(), by:"Dr. Ameena Karim",    text:"Hi, can you confirm Edgar Warrow's orthopedic images are ready for review?",    time:"10:30 AM", mine:false },
      { id:mkId(), by:"me",                  text:"Checking now. Update in 10 minutes.",                                            time:"10:31 AM", mine:true  },
      { id:mkId(), by:"Dr. Ameena Karim",    text:"Edgar Warrow needs urgent X-ray review today. Please prioritize.",               time:"10:32 AM", mine:false },
    ]},
  { id:"m2", from:"Nurse Patricia Cole", role:"Ward B Lead",     avatar:"https://i.pravatar.cc/40?img=32", time:"09:15 AM", unread:1, preview:"Room B-204 — Caren Simpson BP elevated, requesting review.",
    thread:[
      { id:mkId(), by:"Nurse Patricia Cole", text:"Room A-108: Lea Rousseau stable, temp down to 37.8C.",                          time:"09:10 AM", mine:false },
      { id:mkId(), by:"me",                  text:"Thanks Patricia, monitor every 2 hours.",                                        time:"09:12 AM", mine:true  },
      { id:mkId(), by:"Nurse Patricia Cole", text:"Room B-204 — Caren Simpson BP elevated, requesting review.",                     time:"09:15 AM", mine:false },
    ]},
  { id:"m3", from:"Dr. Olivia Martinez", role:"Cardiology",      avatar:"https://i.pravatar.cc/40?img=9",  time:"Yesterday", unread:0, preview:"Confirmed, moved to 14:00. Schedule updated.",
    thread:[
      { id:mkId(), by:"Dr. Olivia Martinez", text:"Can we reschedule Ocean Lupre's echo to 2pm? ICU is busy this morning.",         time:"Yesterday", mine:false },
      { id:mkId(), by:"me",                  text:"Confirmed, moved to 14:00. Schedule updated.",                                   time:"Yesterday", mine:true  },
    ]},
  { id:"m4", from:"Admin Finance",       role:"Finance Dept.",   avatar:"https://i.pravatar.cc/40?img=70", time:"Yesterday", unread:0, preview:"Invoice INV-0048 (Omar Ali) is 8 days overdue.",
    thread:[
      { id:mkId(), by:"Admin Finance",       text:"Invoice INV-0048 (Omar Ali) is 8 days overdue. Escalation required.",            time:"Yesterday", mine:false },
      { id:mkId(), by:"me",                  text:"Noted. Following up with insurance team today.",                                  time:"Yesterday", mine:true  },
    ]},
  { id:"m5", from:"Dr. James Okafor",    role:"Neurology",       avatar:"https://i.pravatar.cc/40?img=22", time:"2 days ago",unread:0, preview:"Felix Mueller discharged. Post-care instructions given.",
    thread:[
      { id:mkId(), by:"Dr. James Okafor",    text:"Felix Mueller discharged. Post-care instructions given. Follow-up in 4 weeks.", time:"2 days ago", mine:false },
    ]},
  { id:"m6", from:"Nurse Marcus Webb",   role:"ICU Charge Nurse",avatar:"https://i.pravatar.cc/40?img=55", time:"11:00 AM", unread:3, preview:"ICU-3: Ocean Lupre HR spiked to 128 — alerting care team.",
    thread:[
      { id:mkId(), by:"Nurse Marcus Webb",   text:"ICU-3: Ocean Lupre HR spiked to 128. Amiodarone rate increased per protocol.", time:"10:55 AM", mine:false },
      { id:mkId(), by:"me",                  text:"Understood, page Dr. Martinez immediately.",                                    time:"10:57 AM", mine:true  },
      { id:mkId(), by:"Nurse Marcus Webb",   text:"Dr. Martinez notified. She will be at bedside in 5 minutes.",                  time:"10:58 AM", mine:false },
      { id:mkId(), by:"Nurse Marcus Webb",   text:"ICU-3: Ocean Lupre HR spiked to 128 — alerting care team.",                   time:"11:00 AM", mine:false },
    ]},
  { id:"m7", from:"Dr. Ravi Patel",      role:"Endocrinology",   avatar:"https://i.pravatar.cc/40?img=33", time:"08:45 AM", unread:1, preview:"Miriam Okonkwo HbA1c at 9.2 — please adjust insulin.",
    thread:[
      { id:mkId(), by:"Dr. Ravi Patel",      text:"Miriam Okonkwo HbA1c at 9.2 — please adjust insulin to 22U Glargine tonight.", time:"08:45 AM", mine:false },
    ]},
];

// ─────────────────────────────────────────────────────────────
// DEPARTMENTS  (dept1–dept10)
// ─────────────────────────────────────────────────────────────
export const DEPTS = [
  { id:"dept1",  name:"General Medicine",  head:"Dr. Petra Winsbury",   headId:"d1",  doctors:8,  nurses:14, beds:40, occupied:32, icon:"stethoscope", color:"#00B8A9" },
  { id:"dept2",  name:"Emergency",         head:"Dr. James Okafor",     headId:"d6",  doctors:12, nurses:22, beds:20, occupied:18, icon:"emergency",   color:"#e53935" },
  { id:"dept3",  name:"Orthopedics",       head:"Dr. Ameena Karim",     headId:"d2",  doctors:5,  nurses:9,  beds:24, occupied:15, icon:"bone",        color:"#1565c0" },
  { id:"dept4",  name:"Cardiology",        head:"Dr. Olivia Martinez",  headId:"d3",  doctors:7,  nurses:11, beds:30, occupied:27, icon:"heart",       color:"#e53935" },
  { id:"dept5",  name:"Pediatrics",        head:"Dr. Damian Sanchez",   headId:"d4",  doctors:6,  nurses:12, beds:28, occupied:20, icon:"child",       color:"#c47a0a" },
  { id:"dept6",  name:"Dermatology",       head:"Dr. Chloe Harrington", headId:"d5",  doctors:3,  nurses:5,  beds:10, occupied:4,  icon:"skin",        color:"#5b21b6" },
  { id:"dept7",  name:"Neurology",         head:"Dr. James Okafor",     headId:"d6",  doctors:4,  nurses:8,  beds:18, occupied:12, icon:"brain",       color:"#1e4068" },
  { id:"dept8",  name:"Oncology",          head:"Dr. Sofia Reyes",      headId:"d8",  doctors:6,  nurses:10, beds:22, occupied:18, icon:"ribbon",      color:"#1b7a4e" },
  { id:"dept9",  name:"Ophthalmology",     head:"Dr. Yuki Tanaka",      headId:"d7",  doctors:3,  nurses:5,  beds:8,  occupied:3,  icon:"eye",         color:"#00838f" },
  { id:"dept10", name:"Psychiatry",        head:"Dr. Amara Osei",       headId:"d10", doctors:4,  nurses:7,  beds:16, occupied:10, icon:"mind",        color:"#6d28d9" },
];

export const DEPT_ICONS = {
  stethoscope:"🩺", emergency:"🚨", bone:"🦴", heart:"❤️",
  child:"👶", skin:"🔬", brain:"🧠", ribbon:"🎗️", eye:"👁️", mind:"🧘",
};

// ─────────────────────────────────────────────────────────────
// VITALS  (per patient)
// ─────────────────────────────────────────────────────────────
export const VITALS = {
  p1:  { bp:"138/86", hr:78,  temp:"36.8", o2:97, trend:"stable",     weight:"68kg", pain:2 },
  p2:  { bp:"122/78", hr:74,  temp:"36.6", o2:98, trend:"improving",  weight:"82kg", pain:5 },
  p3:  { bp:"95/60",  hr:128, temp:"37.2", o2:92, trend:"critical",   weight:"61kg", pain:7 },
  p4:  { bp:"100/65", hr:90,  temp:"37.0", o2:96, trend:"improving",  weight:"38kg", pain:3 },
  p5:  { bp:"118/75", hr:72,  temp:"36.5", o2:99, trend:"stable",     weight:"55kg", pain:1 },
  p6:  { bp:"120/80", hr:68,  temp:"36.4", o2:99, trend:"stable",     weight:"78kg", pain:1 },
  p7:  { bp:"110/70", hr:95,  temp:"38.6", o2:95, trend:"improving",  weight:"52kg", pain:4 },
  p8:  { bp:"130/82", hr:70,  temp:"36.9", o2:97, trend:"recovering", weight:"88kg", pain:2 },
  p9:  { bp:"115/72", hr:88,  temp:"37.4", o2:96, trend:"recovering", weight:"60kg", pain:6 },
  p10: { bp:"124/78", hr:66,  temp:"36.7", o2:99, trend:"stable",     weight:"74kg", pain:1 },
  p11: { bp:"142/90", hr:80,  temp:"36.8", o2:98, trend:"stable",     weight:"76kg", pain:2 },
  p12: { bp:"116/74", hr:82,  temp:"36.6", o2:99, trend:"stable",     weight:"70kg", pain:1 },
  p13: { bp:"88/55",  hr:112, temp:"37.8", o2:91, trend:"critical",   weight:"64kg", pain:8 },
  p14: { bp:"120/76", hr:76,  temp:"36.7", o2:98, trend:"stable",     weight:"80kg", pain:4 },
  p15: { bp:"108/70", hr:84,  temp:"37.1", o2:97, trend:"stable",     weight:"58kg", pain:3 },
};

// ─────────────────────────────────────────────────────────────
// CHART DATA
// ─────────────────────────────────────────────────────────────
export const CHART_AGE = [
  { d:"4 Jul",  Child:80,  Adult:100, Elderly:30 }, { d:"5 Jul",  Child:60,  Adult:90,  Elderly:25 },
  { d:"6 Jul",  Child:70,  Adult:110, Elderly:28 }, { d:"7 Jul",  Child:105, Adult:132, Elderly:38 },
  { d:"8 Jul",  Child:85,  Adult:115, Elderly:32 }, { d:"9 Jul",  Child:90,  Adult:120, Elderly:35 },
  { d:"10 Jul", Child:75,  Adult:105, Elderly:29 }, { d:"11 Jul", Child:65,  Adult:95,  Elderly:22 },
];
export const CHART_REV = [
  { d:"Sun", Income:800,  Expense:600 }, { d:"Mon", Income:1000, Expense:750 },
  { d:"Tue", Income:900,  Expense:700 }, { d:"Wed", Income:1495, Expense:900 },
  { d:"Thu", Income:1200, Expense:850 }, { d:"Fri", Income:1100, Expense:780 },
  { d:"Sat", Income:950,  Expense:710 },
];
export const CHART_PIE = [
  { name:"Emergency", v:35, color:"#e53935" }, { name:"General", v:28, color:"#00B8A9" },
  { name:"Internal",  v:20, color:"#b2dfdb" }, { name:"Others",  v:17, color:"#c8e6e4" },
];
export const CAL = [
  { t:"08:00", title:"Morning Staff Meeting",    dur:"08:00–09:00", bg:"#b2dfdb", tc:"#0f2944" },
  { t:"10:00", title:"Consultation – Gen. Med.", dur:"10:00–12:00", bg:"#e0f7fa", tc:"#00B8A9" },
  { t:"13:00", title:"Surgery – Orthopedics",    dur:"13:00–15:00", bg:"#00B8A9", tc:"#fff"    },
  { t:"16:00", title:"Training Session",         dur:"16:00–17:00", bg:"#1e4068", tc:"#fff"    },
];
