export const mkId=()=>Math.random().toString(36).slice(2,9);

// ─── DOCTORS ─────────────────────────────────────────────────────────────────
export const DOCS=[
  {id:"d1",name:"Dr. Petra Winsbury",spec:"General Medicine",dept:"General Medicine",deptId:"dept1",shift:"09:00–17:00",status:"Available",img:"https://i.pravatar.cc/80?img=1",phone:"+1 555-0101",email:"p.winsbury@wellnest.com",pts:142,exp:12,rating:4.9,bio:"Board-certified internist with 12 years of clinical experience in preventive care and chronic disease management.",sch:{Mon:true,Tue:true,Wed:false,Thu:true,Fri:true,Sat:false,Sun:false},qualifications:["MD – Harvard Medical School","MRCP (Internal Medicine)","Fellowship in Preventive Care"],languages:["English","German"],joinedDate:"2016-03-15",totalAppointments:1420,successRate:97},
  {id:"d2",name:"Dr. Ameena Karim",spec:"Orthopedics",dept:"Orthopedics",deptId:"dept3",shift:"10:00–18:00",status:"Unavailable",img:"https://i.pravatar.cc/80?img=5",phone:"+1 555-0102",email:"a.karim@wellnest.com",pts:98,exp:8,rating:4.7,bio:"Specialises in joint reconstruction, sports injuries and minimally invasive spine surgery.",sch:{Mon:true,Tue:true,Wed:true,Thu:false,Fri:true,Sat:true,Sun:false},qualifications:["MBBS – UCL","FRCS (Orthopaedics)","Sports Medicine Cert."],languages:["English","Urdu","Arabic"],joinedDate:"2018-08-20",totalAppointments:980,successRate:95},
  {id:"d3",name:"Dr. Olivia Martinez",spec:"Cardiology",dept:"Cardiology",deptId:"dept4",shift:"08:00–16:00",status:"Available",img:"https://i.pravatar.cc/80?img=9",phone:"+1 555-0103",email:"o.martinez@wellnest.com",pts:210,exp:15,rating:4.8,bio:"Interventional cardiologist with expertise in heart failure, coronary artery disease, and advanced cardiac imaging.",sch:{Mon:true,Tue:false,Wed:true,Thu:true,Fri:true,Sat:false,Sun:false},qualifications:["MD – Johns Hopkins","Board Certified Cardiologist","Interventional Cardiology Fellowship"],languages:["English","Spanish"],joinedDate:"2013-01-10",totalAppointments:2100,successRate:98},
  {id:"d4",name:"Dr. Damian Sanchez",spec:"Pediatrics",dept:"Pediatrics",deptId:"dept5",shift:"11:00–19:00",status:"Available",img:"https://i.pravatar.cc/80?img=12",phone:"+1 555-0104",email:"d.sanchez@wellnest.com",pts:176,exp:10,rating:4.6,bio:"Pediatrician focused on developmental health, neonatal care, childhood vaccinations and adolescent medicine.",sch:{Mon:true,Tue:true,Wed:true,Thu:true,Fri:false,Sat:false,Sun:false},qualifications:["MD – Stanford University","Pediatric Board Certification","Neonatology Fellowship"],languages:["English","Spanish","Portuguese"],joinedDate:"2015-06-01",totalAppointments:1760,successRate:96},
  {id:"d5",name:"Dr. Chloe Harrington",spec:"Dermatology",dept:"Dermatology",deptId:"dept6",shift:"13:00–20:00",status:"Unavailable",img:"https://i.pravatar.cc/80?img=16",phone:"+1 555-0105",email:"c.harrington@wellnest.com",pts:89,exp:6,rating:4.5,bio:"Cosmetic and clinical dermatologist treating inflammatory and autoimmune skin disorders.",sch:{Mon:true,Tue:true,Wed:false,Thu:true,Fri:true,Sat:true,Sun:false},qualifications:["MBBS – Oxford","MRCP (Dermatology)","Cosmetic Dermatology Cert."],languages:["English","French"],joinedDate:"2020-02-14",totalAppointments:890,successRate:94},
  {id:"d6",name:"Dr. James Okafor",spec:"Neurology",dept:"Emergency",deptId:"dept2",shift:"07:00–15:00",status:"Available",img:"https://i.pravatar.cc/80?img=22",phone:"+1 555-0106",email:"j.okafor@wellnest.com",pts:134,exp:11,rating:4.9,bio:"Neurologist specialising in epilepsy, stroke management and neuro-critical care.",sch:{Mon:true,Tue:true,Wed:true,Thu:false,Fri:true,Sat:false,Sun:false},qualifications:["MD – Yale School of Medicine","Neurology Board Certification","Neuro-ICU Fellowship"],languages:["English","Yoruba","French"],joinedDate:"2015-09-22",totalAppointments:1340,successRate:97},
  {id:"d7",name:"Dr. Yuki Tanaka",spec:"Ophthalmology",dept:"Ophthalmology",deptId:"dept9",shift:"14:00–20:00",status:"Available",img:"https://i.pravatar.cc/80?img=25",phone:"+1 555-0107",email:"y.tanaka@wellnest.com",pts:67,exp:5,rating:4.4,bio:"Ophthalmologist with expertise in retinal detachment, glaucoma management and cataract surgery.",sch:{Mon:true,Tue:true,Wed:false,Thu:true,Fri:true,Sat:false,Sun:false},qualifications:["MD – Tokyo University","Ophthalmology Board Cert.","Vitreoretinal Surgery Cert."],languages:["English","Japanese"],joinedDate:"2021-03-01",totalAppointments:670,successRate:93},
  {id:"d8",name:"Dr. Sofia Reyes",spec:"Oncology",dept:"Oncology",deptId:"dept8",shift:"09:00–17:00",status:"Unavailable",img:"https://i.pravatar.cc/80?img=30",phone:"+1 555-0108",email:"s.reyes@wellnest.com",pts:58,exp:14,rating:4.8,bio:"Medical oncologist specialising in breast, lung and gastrointestinal cancers.",sch:{Mon:false,Tue:true,Wed:true,Thu:true,Fri:false,Sat:false,Sun:false},qualifications:["MD – Mayo Clinic","Oncology Board Certification","Clinical Research Fellowship"],languages:["English","Spanish","Italian"],joinedDate:"2012-11-05",totalAppointments:580,successRate:99},
  {id:"d9",name:"Dr. Marcus Webb",spec:"Surgery",dept:"General Surgery",deptId:"dept10",shift:"06:00–14:00",status:"Available",img:"https://i.pravatar.cc/80?img=33",phone:"+1 555-0109",email:"m.webb@wellnest.com",pts:112,exp:16,rating:4.9,bio:"General and laparoscopic surgeon specialising in abdominal surgeries, hernia repairs and emergency procedures.",sch:{Mon:true,Tue:true,Wed:true,Thu:true,Fri:true,Sat:false,Sun:false},qualifications:["MD – Columbia University","FRCS (General Surgery)","Laparoscopic Surgery Cert."],languages:["English"],joinedDate:"2010-04-18",totalAppointments:1120,successRate:98},
  {id:"d10",name:"Dr. Ingrid Holst",spec:"Psychiatry",dept:"Psychiatry",deptId:"dept11",shift:"10:00–18:00",status:"Available",img:"https://i.pravatar.cc/80?img=36",phone:"+1 555-0110",email:"i.holst@wellnest.com",pts:78,exp:9,rating:4.6,bio:"Psychiatrist with focus on mood disorders, anxiety, PTSD and psychopharmacology.",sch:{Mon:true,Tue:false,Wed:true,Thu:true,Fri:true,Sat:false,Sun:false},qualifications:["MD – Uppsala University","Psychiatry Board Certification","CBT Certification"],languages:["English","Swedish","Norwegian"],joinedDate:"2017-07-30",totalAppointments:780,successRate:94},
];

// ─── PATIENTS ─────────────────────────────────────────────────────────────────
export const PATS=[
  {
    id:"p1",name:"Caren G. Simpson",dob:"1985-03-12",age:39,gender:"Female",blood:"A+",
    phone:"+1 555-2001",email:"c.simpson@mail.com",
    address:"14 Elm Street, Boston, MA 02101",
    emergencyContact:"Mark Simpson (Spouse) — +1 555-3001",
    admitted:"2028-07-18",ward:"Ward B",room:"B-204",
    doctorId:"d1",doctor:"Dr. Petra Winsbury",dept:"General Medicine",
    diagnosis:"Hypertension",status:"Admitted",
    img:"https://i.pravatar.cc/60?img=47",
    weight:"68kg",height:"165cm",bmi:"25.0",
    allergies:"Penicillin",smokingStatus:"Non-smoker",alcoholUse:"Occasional",occupation:"Teacher",
    primaryDiagnoses:["Hypertension (Primary)","Hyperlipidemia"],
    notes:"Responds well to amlodipine 5mg. BP monitored 3× daily. Low-sodium diet advised.",
    vitals:[
      {date:"2028-07-14",hr:82,bp:"158/96",temp:36.9,o2:97,rr:18},
      {date:"2028-07-15",hr:79,bp:"154/92",temp:36.8,o2:97,rr:17},
      {date:"2028-07-16",hr:77,bp:"150/90",temp:36.7,o2:98,rr:16},
      {date:"2028-07-17",hr:76,bp:"146/88",temp:36.8,o2:98,rr:16},
      {date:"2028-07-18",hr:75,bp:"142/86",temp:36.7,o2:98,rr:16},
      {date:"2028-07-19",hr:74,bp:"138/84",temp:36.6,o2:99,rr:15},
      {date:"2028-07-20",hr:73,bp:"134/82",temp:36.7,o2:99,rr:15},
    ],
    labs:[
      {test:"Metabolic Panel",date:"2028-07-18",status:"Abnormal",results:[
        {name:"Sodium",value:"141",unit:"mmol/L",ref:"136–145",flag:null},
        {name:"Potassium",value:"3.2",unit:"mmol/L",ref:"3.5–5.1",flag:"LOW"},
        {name:"Creatinine",value:"1.1",unit:"mg/dL",ref:"0.6–1.2",flag:null},
        {name:"eGFR",value:"72",unit:"mL/min",ref:">60",flag:null},
      ]},
      {test:"Lipid Panel",date:"2028-07-15",status:"Abnormal",results:[
        {name:"Total Cholesterol",value:"218",unit:"mg/dL",ref:"<200",flag:"HIGH"},
        {name:"LDL",value:"142",unit:"mg/dL",ref:"<130",flag:"HIGH"},
        {name:"HDL",value:"52",unit:"mg/dL",ref:">40",flag:null},
        {name:"Triglycerides",value:"168",unit:"mg/dL",ref:"<150",flag:"HIGH"},
      ]},
      {test:"Complete Blood Count",date:"2028-07-18",status:"Normal",results:[
        {name:"WBC",value:"7.2",unit:"×10⁹/L",ref:"4.5–11.0",flag:null},
        {name:"Hemoglobin",value:"13.9",unit:"g/dL",ref:"12.0–16.0",flag:null},
        {name:"Platelets",value:"245",unit:"×10⁹/L",ref:"150–400",flag:null},
      ]},
    ],
    prescriptions:[
      {id:"rx1",drug:"Amlodipine",dose:"5mg",freq:"Once daily",route:"Oral",start:"2028-07-18",end:"2028-08-18",prescribedBy:"Dr. Petra Winsbury",status:"Active",refills:2},
      {id:"rx2",drug:"Lisinopril",dose:"10mg",freq:"Once daily",route:"Oral",start:"2028-07-18",end:"2028-08-18",prescribedBy:"Dr. Petra Winsbury",status:"Active",refills:2},
      {id:"rx3",drug:"Atorvastatin",dose:"20mg",freq:"Once nightly",route:"Oral",start:"2028-07-18",end:"2028-09-18",prescribedBy:"Dr. Petra Winsbury",status:"Active",refills:5},
    ],
    timeline:[
      {id:"tl1",date:"2028-07-18",time:"08:45",type:"admission",icon:"🏥",color:"#1565c0",title:"Patient Admitted",desc:"Admitted to Ward B, Room B-204. Initial BP 158/94 mmHg."},
      {id:"tl2",date:"2028-07-18",time:"10:00",type:"lab",icon:"🧪",color:"#5b21b6",title:"Lab Work Ordered",desc:"CBC, Metabolic Panel, and Lipid Panel drawn."},
      {id:"tl3",date:"2028-07-18",time:"14:30",type:"medication",icon:"💊",color:"#00B8A9",title:"Medication Started",desc:"Amlodipine 5mg and Lisinopril 10mg initiated."},
      {id:"tl4",date:"2028-07-19",time:"09:00",type:"vitals",icon:"📈",color:"#1b7a4e",title:"Vitals Improving",desc:"BP down to 142/88 mmHg. Medication well tolerated."},
      {id:"tl5",date:"2028-07-20",time:"09:00",type:"appointment",icon:"👨‍⚕️",color:"#c47a0a",title:"Morning Ward Round",desc:"Reviewed by Dr. Winsbury. Continue current plan. Check potassium."},
    ],
    insurance:{provider:"BlueCross BlueShield",policyNo:"BCB-4421-77X",group:"GRP-88201",coverage:"80%",deductible:1500,deductibleMet:320,outOfPocketMax:6000,outOfPocketMet:320,primaryHolder:"Caren G. Simpson",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[{date:"2026-11-02",reason:"Hypertensive Crisis",duration:"3 days",outcome:"Resolved"}],
  },
  {
    id:"p2",name:"Edgar Warrow",dob:"1972-11-28",age:55,gender:"Male",blood:"O-",
    phone:"+1 555-2002",email:"e.warrow@mail.com",
    address:"88 Oak Avenue, Chicago, IL 60601",
    emergencyContact:"Susan Warrow (Spouse) — +1 555-3002",
    admitted:"2028-07-19",ward:"Ward A",room:"A-102",
    doctorId:"d2",doctor:"Dr. Ameena Karim",dept:"Orthopedics",
    diagnosis:"Fractured Tibia",status:"Admitted",
    img:"https://i.pravatar.cc/60?img=53",
    weight:"82kg",height:"178cm",bmi:"25.9",
    allergies:"None",smokingStatus:"Former smoker",alcoholUse:"None",occupation:"Contractor",
    primaryDiagnoses:["Mid-shaft Tibial Fracture (Left)","DVT Prophylaxis Required"],
    notes:"Physiotherapy Mon/Wed/Fri. Non-weight bearing. DVT prophylaxis with enoxaparin.",
    vitals:[
      {date:"2028-07-19",hr:76,bp:"128/82",temp:37.0,o2:99,rr:16},
      {date:"2028-07-20",hr:74,bp:"126/80",temp:36.9,o2:99,rr:15},
      {date:"2028-07-21",hr:73,bp:"124/78",temp:37.0,o2:99,rr:16},
    ],
    labs:[
      {test:"X-Ray Report",date:"2028-07-19",status:"Abnormal",results:[
        {name:"Tibia",value:"Displaced mid-shaft fracture",unit:"",ref:"Intact",flag:"ABNORMAL"},
        {name:"Fibula",value:"Intact",unit:"",ref:"Intact",flag:null},
        {name:"Joint Space",value:"Preserved",unit:"",ref:"Preserved",flag:null},
      ]},
      {test:"Complete Blood Count",date:"2028-07-19",status:"Normal",results:[
        {name:"WBC",value:"8.1",unit:"×10⁹/L",ref:"4.5–11.0",flag:null},
        {name:"Hemoglobin",value:"13.2",unit:"g/dL",ref:"12.0–16.0",flag:null},
        {name:"Platelets",value:"310",unit:"×10⁹/L",ref:"150–400",flag:null},
      ]},
    ],
    prescriptions:[
      {id:"rx7",drug:"Ibuprofen",dose:"400mg",freq:"Three times daily with food",route:"Oral",start:"2028-07-19",end:"2028-08-02",prescribedBy:"Dr. Ameena Karim",status:"Active",refills:1},
      {id:"rx8",drug:"Tramadol",dose:"50mg",freq:"As needed (max 4/day)",route:"Oral",start:"2028-07-19",end:"2028-07-26",prescribedBy:"Dr. Ameena Karim",status:"Active",refills:0},
      {id:"rx9",drug:"Enoxaparin",dose:"40mg",freq:"Once daily",route:"SC Injection",start:"2028-07-19",end:"2028-08-09",prescribedBy:"Dr. Ameena Karim",status:"Active",refills:0},
    ],
    timeline:[
      {id:"tl10",date:"2028-07-19",time:"14:00",type:"admission",icon:"🏥",color:"#1565c0",title:"Patient Admitted",desc:"Admitted following sports injury. Mid-shaft tibial fracture confirmed via X-ray."},
      {id:"tl11",date:"2028-07-19",time:"16:00",type:"procedure",icon:"🔧",color:"#c47a0a",title:"Temporary Splint Applied",desc:"Orthopaedic consult with Dr. Karim. Non-weight bearing protocol initiated."},
      {id:"tl12",date:"2028-07-20",time:"09:00",type:"medication",icon:"💪",color:"#1b7a4e",title:"Physiotherapy Plan Started",desc:"PT scheduled Mon/Wed/Fri. Enoxaparin prophylaxis started."},
    ],
    insurance:{provider:"Aetna Health",policyNo:"AET-9920-41B",group:"GRP-50112",coverage:"70%",deductible:2000,deductibleMet:0,outOfPocketMax:8000,outOfPocketMet:0,primaryHolder:"Edgar Warrow",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:true},
    previousAdmissions:[],
  },
  {
    id:"p3",name:"Ocean Jane Lupre",dob:"1990-07-04",age:34,gender:"Female",blood:"B+",
    phone:"+1 555-2003",email:"o.lupre@mail.com",
    address:"233 River Rd, New York, NY 10001",
    emergencyContact:"Tom Lupre (Brother) — +1 555-3003",
    admitted:"2028-07-20",ward:"ICU",room:"ICU-3",
    doctorId:"d3",doctor:"Dr. Olivia Martinez",dept:"Cardiology",
    diagnosis:"Cardiac Arrhythmia — Atrial Fibrillation",status:"Critical",
    img:"https://i.pravatar.cc/60?img=44",
    weight:"61kg",height:"162cm",bmi:"23.2",
    allergies:"Aspirin,Ibuprofen",smokingStatus:"Non-smoker",alcoholUse:"None",occupation:"Graphic Designer",
    primaryDiagnoses:["Atrial Fibrillation (New Onset)","Elevated Troponin — Demand Ischaemia"],
    notes:"Continuous cardiac monitoring. IV amiodarone infusion. ASPIRIN/NSAID ALLERGIES — use paracetamol only.",
    vitals:[
      {date:"2028-07-20",hr:118,bp:"148/94",temp:37.4,o2:94,rr:22},
      {date:"2028-07-21",hr:108,bp:"142/90",temp:37.2,o2:96,rr:20},
    ],
    labs:[
      {test:"Cardiac Enzymes — URGENT",date:"2028-07-20",status:"Critical",results:[
        {name:"Troponin I",value:"2.8",unit:"ng/mL",ref:"<0.04",flag:"CRITICAL"},
        {name:"CK-MB",value:"18.4",unit:"U/L",ref:"0–25",flag:null},
        {name:"BNP",value:"892",unit:"pg/mL",ref:"<100",flag:"HIGH"},
      ]},
      {test:"ECG Report",date:"2028-07-20",status:"Abnormal",results:[
        {name:"Rhythm",value:"Atrial Fibrillation",unit:"",ref:"Sinus Rhythm",flag:"ABNORMAL"},
        {name:"Rate",value:"112",unit:"bpm",ref:"60–100",flag:"HIGH"},
        {name:"PR Interval",value:"Irregular",unit:"ms",ref:"120–200",flag:"ABNORMAL"},
      ]},
      {test:"Echocardiogram",date:"2028-07-19",status:"Abnormal",results:[
        {name:"EF",value:"42",unit:"%",ref:"55–70",flag:"LOW"},
        {name:"LVEDD",value:"58",unit:"mm",ref:"42–55",flag:"HIGH"},
        {name:"Wall Motion",value:"Anterior hypokinesis",unit:"",ref:"Normal",flag:"ABNORMAL"},
      ]},
    ],
    prescriptions:[
      {id:"rx4",drug:"Amiodarone",dose:"200mg",freq:"Three times daily",route:"IV",start:"2028-07-20",end:"2028-07-27",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:0},
      {id:"rx5",drug:"Heparin",dose:"5000 IU",freq:"Continuous infusion",route:"IV",start:"2028-07-20",end:"2028-07-23",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:0},
      {id:"rx6",drug:"Metoprolol",dose:"25mg",freq:"Twice daily",route:"Oral",start:"2028-07-21",end:"2028-08-21",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:3},
    ],
    timeline:[
      {id:"tl6",date:"2028-07-20",time:"02:15",type:"admission",icon:"🚨",color:"#b71c1c",title:"Emergency Admission",desc:"Admitted via ER with rapid palpitations and dizziness. ECG showed atrial fibrillation."},
      {id:"tl7",date:"2028-07-20",time:"02:30",type:"lab",icon:"🧪",color:"#5b21b6",title:"STAT Labs Ordered",desc:"Cardiac enzymes, ECG, and echocardiogram ordered urgently."},
      {id:"tl8",date:"2028-07-20",time:"03:00",type:"medication",icon:"💊",color:"#00B8A9",title:"IV Amiodarone Started",desc:"Rate control initiated. Continuous cardiac monitoring established."},
      {id:"tl9",date:"2028-07-20",time:"08:00",type:"vitals",icon:"❤️",color:"#b71c1c",title:"Partial Rate Control",desc:"HR reduced to 88 bpm. Rhythm still AF. Anticoagulation with heparin added."},
    ],
    insurance:{provider:"UnitedHealth",policyNo:"UHC-3301-99Z",group:"GRP-21009",coverage:"90%",deductible:500,deductibleMet:500,outOfPocketMax:4000,outOfPocketMet:2400,primaryHolder:"Ocean Jane Lupre",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[{date:"2027-01-14",reason:"Palpitations workup",duration:"1 day",outcome:"Holter monitor — normal at that time"}],
  },
  {
    id:"p4",name:"Shane Riddick",dob:"2015-09-19",age:12,gender:"Male",blood:"AB+",
    phone:"+1 555-2004",email:"s.riddick@mail.com",
    address:"12 Pine St, Austin, TX 73301",
    emergencyContact:"Claire Riddick (Mother) — +1 555-3004",
    admitted:"2028-07-17",ward:"Ward C",room:"C-310",
    doctorId:"d4",doctor:"Dr. Damian Sanchez",dept:"Pediatrics",
    diagnosis:"Acute Bronchitis",status:"Recovering",
    img:"https://i.pravatar.cc/60?img=57",
    weight:"38kg",height:"148cm",bmi:"17.3",
    allergies:"Latex",smokingStatus:"N/A",alcoholUse:"N/A",occupation:"Student",
    primaryDiagnoses:["Acute Bronchitis","Reactive Airway Disease"],
    notes:"Nebuliser therapy twice daily. Improving steadily. Discharge planned in 2 days if improvement continues.",
    vitals:[
      {date:"2028-07-17",hr:96,bp:"110/70",temp:38.8,o2:91,rr:24},
      {date:"2028-07-18",hr:92,bp:"112/72",temp:38.2,o2:93,rr:22},
      {date:"2028-07-19",hr:88,bp:"110/70",temp:37.8,o2:95,rr:20},
      {date:"2028-07-20",hr:84,bp:"108/68",temp:37.2,o2:97,rr:18},
    ],
    labs:[
      {test:"Respiratory Panel",date:"2028-07-17",status:"Abnormal",results:[
        {name:"SpO2",value:"91",unit:"%",ref:"95–100",flag:"LOW"},
        {name:"Peak Flow",value:"180",unit:"L/min",ref:">250",flag:"LOW"},
        {name:"CRP",value:"28",unit:"mg/L",ref:"<10",flag:"HIGH"},
      ]},
      {test:"Complete Blood Count",date:"2028-07-17",status:"Normal",results:[
        {name:"WBC",value:"12.4",unit:"×10⁹/L",ref:"5–13 (child)",flag:null},
        {name:"Lymphocytes",value:"62",unit:"%",ref:"20–70",flag:null},
      ]},
    ],
    prescriptions:[
      {id:"rx10",drug:"Salbutamol",dose:"2.5mg",freq:"Every 4 hours via nebuliser",route:"Inhalation",start:"2028-07-17",end:"2028-07-24",prescribedBy:"Dr. Damian Sanchez",status:"Active",refills:0},
      {id:"rx11",drug:"Prednisolone",dose:"1mg/kg",freq:"Once daily",route:"Oral",start:"2028-07-17",end:"2028-07-22",prescribedBy:"Dr. Damian Sanchez",status:"Active",refills:0},
    ],
    timeline:[
      {id:"tl13",date:"2028-07-17",time:"11:30",type:"admission",icon:"🏥",color:"#1565c0",title:"Patient Admitted",desc:"Admitted with 3-day productive cough, wheeze and fever. SpO2 91% on arrival."},
      {id:"tl14",date:"2028-07-17",time:"13:00",type:"medication",icon:"💊",color:"#00B8A9",title:"Nebuliser Therapy Started",desc:"Salbutamol via nebuliser. SpO2 improved from 91% to 94% within 2 hours."},
      {id:"tl15",date:"2028-07-19",time:"10:00",type:"vitals",icon:"📈",color:"#1b7a4e",title:"Steadily Recovering",desc:"Temperature trending down. SpO2 now 96%. Parents updated on discharge plan."},
    ],
    insurance:{provider:"Self-Pay",policyNo:"—",group:"—",coverage:"0%",deductible:0,deductibleMet:0,outOfPocketMax:0,outOfPocketMet:180,primaryHolder:"Claire Riddick",effectiveDate:"—",expiryDate:"—",preAuth:false},
    previousAdmissions:[{date:"2027-05-08",reason:"Asthma exacerbation",duration:"2 days",outcome:"Resolved with bronchodilators"}],
  },
  {
    id:"p5",name:"Queen Lawnston",dob:"1998-02-22",age:26,gender:"Female",blood:"O+",
    phone:"+1 555-2005",email:"q.lawnston@mail.com",
    address:"67 Maple Court, Miami, FL 33101",
    emergencyContact:"Joyce Lawnston (Mother) — +1 555-3005",
    admitted:"2028-07-20",ward:"Ward B",room:"B-210",
    doctorId:"d5",doctor:"Dr. Chloe Harrington",dept:"Dermatology",
    diagnosis:"Severe Atopic Dermatitis Flare",status:"Outpatient",
    img:"https://i.pravatar.cc/60?img=45",
    weight:"55kg",height:"160cm",bmi:"21.5",
    allergies:"Fragrance,Nickel",smokingStatus:"Non-smoker",alcoholUse:"Social",occupation:"Nurse",
    primaryDiagnoses:["Atopic Dermatitis — EASI Score 28 (Moderate-Severe)"],
    notes:"Topical corticosteroids prescribed. Follow-up in 2 weeks. Avoid all fragrance and nickel triggers.",
    vitals:[
      {date:"2028-07-20",hr:68,bp:"112/72",temp:36.5,o2:99,rr:15},
    ],
    labs:[
      {test:"Allergy Panel",date:"2028-07-20",status:"Abnormal",results:[
        {name:"IgE Total",value:"480",unit:"IU/mL",ref:"<100",flag:"HIGH"},
        {name:"Eosinophils",value:"8.2",unit:"%",ref:"1–6",flag:"HIGH"},
        {name:"Nickel Specific IgE",value:"Positive (Class 3)",unit:"",ref:"Negative",flag:"POSITIVE"},
      ]},
    ],
    prescriptions:[
      {id:"rx13",drug:"Betamethasone",dose:"0.1% cream",freq:"Twice daily to affected areas",route:"Topical",start:"2028-07-20",end:"2028-08-03",prescribedBy:"Dr. Chloe Harrington",status:"Active",refills:1},
      {id:"rx14",drug:"Cetirizine",dose:"10mg",freq:"Once daily",route:"Oral",start:"2028-07-20",end:"2028-08-20",prescribedBy:"Dr. Chloe Harrington",status:"Active",refills:2},
    ],
    timeline:[
      {id:"tl16",date:"2028-07-20",time:"13:00",type:"appointment",icon:"👨‍⚕️",color:"#c47a0a",title:"Outpatient Consult",desc:"Severe eczema flare on arms and torso. EASI score 28. Allergy testing ordered."},
      {id:"tl17",date:"2028-07-20",time:"13:45",type:"medication",icon:"💊",color:"#00B8A9",title:"Treatment Plan Prescribed",desc:"Betamethasone cream and cetirizine initiated. Fragrance-free products advised."},
    ],
    insurance:{provider:"Cigna Healthcare",policyNo:"CIG-7720-33A",group:"GRP-44567",coverage:"75%",deductible:1000,deductibleMet:230,outOfPocketMax:5000,outOfPocketMet:230,primaryHolder:"Queen Lawnston",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[],
  },
  {
    id:"p6",name:"Felix Mueller",dob:"1965-05-30",age:59,gender:"Male",blood:"A-",
    phone:"+1 555-2006",email:"f.muller@mail.com",
    address:"102 Cedar Lane, Seattle, WA 98101",
    emergencyContact:"Maria Mueller (Spouse) — +1 555-3006",
    admitted:"2028-07-10",ward:"—",room:"—",
    doctorId:"d6",doctor:"Dr. James Okafor",dept:"Neurology",
    diagnosis:"Chronic Migraine Cluster",status:"Discharged",
    img:"https://i.pravatar.cc/60?img=60",
    weight:"78kg",height:"175cm",bmi:"25.5",
    allergies:"None",smokingStatus:"Former smoker",alcoholUse:"Occasional",occupation:"Architect",
    primaryDiagnoses:["Chronic Migraine with Cluster Pattern","Hypertension (Controlled)"],
    notes:"Discharged on topiramate 50mg. Sumatriptan for acute attacks. Follow-up 4 weeks.",
    vitals:[
      {date:"2028-07-10",hr:78,bp:"136/84",temp:36.8,o2:98,rr:16},
      {date:"2028-07-11",hr:76,bp:"134/82",temp:36.7,o2:98,rr:16},
      {date:"2028-07-12",hr:74,bp:"132/80",temp:36.6,o2:99,rr:15},
      {date:"2028-07-13",hr:73,bp:"130/78",temp:36.7,o2:99,rr:15},
    ],
    labs:[
      {test:"MRI Brain",date:"2028-07-10",status:"Normal",results:[
        {name:"Structural Findings",value:"No space-occupying lesions",unit:"",ref:"Normal",flag:null},
        {name:"White Matter",value:"Age-appropriate changes",unit:"",ref:"Normal",flag:null},
        {name:"Vascular Pattern",value:"Normal",unit:"",ref:"Normal",flag:null},
      ]},
    ],
    prescriptions:[
      {id:"rx15",drug:"Topiramate",dose:"50mg",freq:"Twice daily",route:"Oral",start:"2028-07-10",end:"2029-01-10",prescribedBy:"Dr. James Okafor",status:"Active",refills:6},
      {id:"rx16",drug:"Sumatriptan",dose:"50mg",freq:"PRN acute attack",route:"Oral",start:"2028-07-10",end:"2029-01-10",prescribedBy:"Dr. James Okafor",status:"Active",refills:3},
    ],
    timeline:[
      {id:"tl18",date:"2028-07-10",time:"09:00",type:"admission",icon:"🏥",color:"#1565c0",title:"Admitted for Observation",desc:"5-day cluster of severe migraines. MRI brain ordered to rule out secondary causes."},
      {id:"tl19",date:"2028-07-10",time:"12:00",type:"lab",icon:"🧪",color:"#5b21b6",title:"MRI Brain — Normal",desc:"No structural abnormalities. Cluster migraine diagnosis confirmed."},
      {id:"tl20",date:"2028-07-10",time:"14:00",type:"medication",icon:"💊",color:"#00B8A9",title:"Prophylaxis Initiated",desc:"Topiramate 50mg BD started for migraine prevention."},
      {id:"tl21",date:"2028-07-14",time:"11:00",type:"discharge",icon:"🚪",color:"#4a6278",title:"Patient Discharged",desc:"Discharged with topiramate and sumatriptan. Follow-up in 4 weeks."},
    ],
    insurance:{provider:"Medicare Part B",policyNo:"MED-7812-XX",group:"—",coverage:"80%",deductible:226,deductibleMet:226,outOfPocketMax:2000,outOfPocketMet:460,primaryHolder:"Felix Mueller",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[{date:"2026-03-17",reason:"Migraine cluster",duration:"2 days",outcome:"IV fluids + antiemetic, discharged"}],
  },
  {
    id:"p7",name:"Lea Rousseau",dob:"2001-12-14",age:22,gender:"Female",blood:"B-",
    phone:"+1 555-2007",email:"l.rousseau@mail.com",
    address:"25 Lavender Way, New Orleans, LA 70112",
    emergencyContact:"Marc Rousseau (Father) — +1 555-3007",
    admitted:"2028-07-20",ward:"Ward A",room:"A-108",
    doctorId:"d1",doctor:"Dr. Petra Winsbury",dept:"General Medicine",
    diagnosis:"Influenza A",status:"Admitted",
    img:"https://i.pravatar.cc/60?img=48",
    weight:"52kg",height:"158cm",bmi:"20.8",
    allergies:"Sulfa drugs",smokingStatus:"Non-smoker",alcoholUse:"Occasional",occupation:"University Student",
    primaryDiagnoses:["Influenza A (Confirmed)","Dehydration"],
    notes:"IV fluids 1L/8h. Antipyretics. Temperature trending down. Isolation precautions in place. SULFA ALLERGY documented.",
    vitals:[
      {date:"2028-07-20",hr:98,bp:"108/66",temp:39.2,o2:97,rr:20},
      {date:"2028-07-21",hr:92,bp:"110/68",temp:38.4,o2:98,rr:18},
    ],
    labs:[
      {test:"Influenza Panel",date:"2028-07-20",status:"Abnormal",results:[
        {name:"Influenza A",value:"Positive",unit:"",ref:"Negative",flag:"POSITIVE"},
        {name:"Influenza B",value:"Negative",unit:"",ref:"Negative",flag:null},
        {name:"COVID-19",value:"Negative",unit:"",ref:"Negative",flag:null},
      ]},
      {test:"Complete Blood Count",date:"2028-07-20",status:"Abnormal",results:[
        {name:"WBC",value:"11.8",unit:"×10⁹/L",ref:"4.5–11.0",flag:"HIGH"},
        {name:"Lymphocytes",value:"78",unit:"%",ref:"20–70",flag:"HIGH"},
      ]},
    ],
    prescriptions:[
      {id:"rx17",drug:"Oseltamivir",dose:"75mg",freq:"Twice daily for 5 days",route:"Oral",start:"2028-07-20",end:"2028-07-25",prescribedBy:"Dr. Petra Winsbury",status:"Active",refills:0},
      {id:"rx18",drug:"Paracetamol",dose:"500mg",freq:"Every 6 hours PRN",route:"Oral",start:"2028-07-20",end:"2028-07-27",prescribedBy:"Dr. Petra Winsbury",status:"Active",refills:1},
      {id:"rx19",drug:"IV Normal Saline",dose:"1L",freq:"Every 8 hours",route:"IV",start:"2028-07-20",end:"2028-07-23",prescribedBy:"Dr. Petra Winsbury",status:"Active",refills:0},
    ],
    timeline:[
      {id:"tl22",date:"2028-07-20",time:"09:15",type:"admission",icon:"🏥",color:"#1565c0",title:"Patient Admitted",desc:"Admitted with 48h fever (39.2°C), myalgia and dry cough. Rapid flu test positive."},
      {id:"tl23",date:"2028-07-20",time:"10:00",type:"medication",icon:"💊",color:"#00B8A9",title:"Antiviral & IV Fluids Started",desc:"Oseltamivir 75mg BD and 1L NS q8h initiated. Isolation precautions active."},
      {id:"tl24",date:"2028-07-21",time:"08:00",type:"vitals",icon:"📈",color:"#1b7a4e",title:"Temperature Improving",desc:"Fever reduced to 38.1°C. Patient more comfortable, eating small amounts."},
    ],
    insurance:{provider:"Cigna Student Health",policyNo:"CSH-1102-55Y",group:"GRP-UNIV",coverage:"80%",deductible:500,deductibleMet:210,outOfPocketMax:3000,outOfPocketMet:210,primaryHolder:"Lea Rousseau",effectiveDate:"2028-09-01",expiryDate:"2029-08-31",preAuth:false},
    previousAdmissions:[],
  },
  {
    id:"p8",name:"Omar Ali",dob:"1979-08-09",age:44,gender:"Male",blood:"AB-",
    phone:"+1 555-2008",email:"o.ali@mail.com",
    address:"18 Sunset Blvd, Los Angeles, CA 90001",
    emergencyContact:"Fatima Ali (Spouse) — +1 555-3008",
    admitted:"2028-07-15",ward:"Ward D",room:"D-401",
    doctorId:"d3",doctor:"Dr. Olivia Martinez",dept:"Cardiology",
    diagnosis:"Post-STEMI Recovery — LAD Stent",status:"Recovering",
    img:"https://i.pravatar.cc/60?img=59",
    weight:"88kg",height:"180cm",bmi:"27.2",
    allergies:"Clopidogrel",smokingStatus:"Former smoker",alcoholUse:"None",occupation:"Accountant",
    primaryDiagnoses:["STEMI — LAD Territory","Post-Primary PCI (Drug-Eluting Stent)"],
    notes:"Post-stent. DAPT mandatory 12 months. Clopidogrel ALLERGY — using Ticagrelor. Cardiac rehab referral pending.",
    vitals:[
      {date:"2028-07-15",hr:88,bp:"142/88",temp:37.1,o2:96,rr:18},
      {date:"2028-07-16",hr:82,bp:"136/84",temp:36.9,o2:98,rr:17},
      {date:"2028-07-17",hr:78,bp:"132/82",temp:36.8,o2:98,rr:16},
      {date:"2028-07-18",hr:74,bp:"128/80",temp:36.8,o2:99,rr:16},
      {date:"2028-07-19",hr:72,bp:"126/78",temp:36.7,o2:99,rr:15},
      {date:"2028-07-20",hr:70,bp:"124/76",temp:36.7,o2:99,rr:15},
    ],
    labs:[
      {test:"Post-Procedure Cardiac Panel",date:"2028-07-15",status:"Improving",results:[
        {name:"Troponin I",value:"0.18",unit:"ng/mL",ref:"<0.04",flag:"HIGH"},
        {name:"CK-MB",value:"8.2",unit:"U/L",ref:"0–25",flag:null},
        {name:"BNP",value:"180",unit:"pg/mL",ref:"<100",flag:"HIGH"},
      ]},
      {test:"Lipid Panel",date:"2028-07-16",status:"Abnormal",results:[
        {name:"LDL",value:"138",unit:"mg/dL",ref:"<70 (post-stent target)",flag:"HIGH"},
        {name:"Total Cholesterol",value:"196",unit:"mg/dL",ref:"<180",flag:"HIGH"},
      ]},
    ],
    prescriptions:[
      {id:"rx20",drug:"Aspirin",dose:"100mg",freq:"Once daily — LIFELONG",route:"Oral",start:"2028-07-15",end:"Indefinite",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:12},
      {id:"rx21",drug:"Ticagrelor",dose:"90mg",freq:"Twice daily × 12 months",route:"Oral",start:"2028-07-15",end:"2029-07-15",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:12},
      {id:"rx22",drug:"Rosuvastatin",dose:"40mg",freq:"Once nightly — LIFELONG",route:"Oral",start:"2028-07-15",end:"Indefinite",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:12},
      {id:"rx23",drug:"Metoprolol",dose:"25mg",freq:"Twice daily",route:"Oral",start:"2028-07-15",end:"Indefinite",prescribedBy:"Dr. Olivia Martinez",status:"Active",refills:12},
    ],
    timeline:[
      {id:"tl25",date:"2028-07-15",time:"03:45",type:"admission",icon:"🚨",color:"#b71c1c",title:"Emergency Admission — STEMI",desc:"Arrived via EMS with crushing chest pain. STEMI confirmed on ECG. Cath lab activated."},
      {id:"tl26",date:"2028-07-15",time:"04:20",type:"procedure",icon:"🏥",color:"#1565c0",title:"Primary PCI Completed",desc:"Drug-eluting stent placed in LAD. TIMI-3 flow achieved. Procedure uncomplicated."},
      {id:"tl27",date:"2028-07-16",time:"09:00",type:"medication",icon:"💊",color:"#00B8A9",title:"DAPT + Statin Initiated",desc:"Aspirin + Ticagrelor (Clopidogrel contraindicated). Rosuvastatin 40mg started."},
      {id:"tl28",date:"2028-07-20",time:"14:00",type:"vitals",icon:"📈",color:"#1b7a4e",title:"Good Recovery Progress",desc:"EF now 52%. Patient ambulatory. Cardiac rehab referral submitted."},
    ],
    insurance:{provider:"Humana Gold Plus",policyNo:"HUM-6621-AA",group:"GRP-CORP",coverage:"85%",deductible:1000,deductibleMet:1000,outOfPocketMax:5000,outOfPocketMet:1200,primaryHolder:"Omar Ali",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[{date:"2026-09-11",reason:"Unstable angina",duration:"2 days",outcome:"Medical management; stress test abnormal"}],
  },
  {
    id:"p9",name:"Camila Alvarez",dob:"1993-04-17",age:31,gender:"Female",blood:"A+",
    phone:"+1 555-2009",email:"c.alvarez@mail.com",
    address:"55 Blossom Terrace, Phoenix, AZ 85001",
    emergencyContact:"Diego Alvarez (Brother) — +1 555-3009",
    admitted:"2028-07-21",ward:"Ward C",room:"C-302",
    doctorId:"d9",doctor:"Dr. Marcus Webb",dept:"General Surgery",
    diagnosis:"Acute Appendicitis — Post-Op",status:"Surgery",
    img:"https://i.pravatar.cc/60?img=46",
    weight:"60kg",height:"163cm",bmi:"22.6",
    allergies:"Codeine",smokingStatus:"Non-smoker",alcoholUse:"Social",occupation:"Nurse Practitioner",
    primaryDiagnoses:["Acute Appendicitis","Post-Laparoscopic Appendectomy — Day 1"],
    notes:"Appendectomy completed. Post-op monitoring. CODEINE ALLERGY — Morphine for pain. Soft diet when tolerating.",
    vitals:[
      {date:"2028-07-21",hr:88,bp:"118/74",temp:38.0,o2:98,rr:18},
    ],
    labs:[
      {test:"Pre-Op Blood Panel",date:"2028-07-21",status:"Abnormal",results:[
        {name:"WBC",value:"16.2",unit:"×10⁹/L",ref:"4.5–11.0",flag:"HIGH"},
        {name:"CRP",value:"148",unit:"mg/L",ref:"<10",flag:"HIGH"},
        {name:"Hemoglobin",value:"12.8",unit:"g/dL",ref:"12.0–16.0",flag:null},
      ]},
      {test:"CT Abdomen",date:"2028-07-21",status:"Abnormal",results:[
        {name:"Appendix Diameter",value:"11mm",unit:"",ref:"<6mm",flag:"CRITICAL"},
        {name:"Perforation",value:"No free air identified",unit:"",ref:"—",flag:null},
        {name:"Peri-appendiceal Fat",value:"Stranding present",unit:"",ref:"Clear",flag:"ABNORMAL"},
      ]},
    ],
    prescriptions:[
      {id:"rx25",drug:"Morphine",dose:"2mg",freq:"PRN severe pain (Codeine allergy!)",route:"IV",start:"2028-07-21",end:"2028-07-23",prescribedBy:"Dr. Marcus Webb",status:"Active",refills:0},
      {id:"rx26",drug:"Ondansetron",dose:"4mg",freq:"Every 8 hours (anti-nausea)",route:"IV",start:"2028-07-21",end:"2028-07-24",prescribedBy:"Dr. Marcus Webb",status:"Active",refills:0},
      {id:"rx24",drug:"IV Cefazolin",dose:"1g",freq:"Pre-operative prophylaxis",route:"IV",start:"2028-07-21",end:"2028-07-21",prescribedBy:"Dr. Marcus Webb",status:"Completed",refills:0},
    ],
    timeline:[
      {id:"tl29",date:"2028-07-21",time:"08:00",type:"admission",icon:"🏥",color:"#1565c0",title:"Admitted — Acute Appendicitis",desc:"Presented with 12h RLQ pain, fever and rebound tenderness. CT confirmed appendicitis."},
      {id:"tl30",date:"2028-07-21",time:"09:30",type:"procedure",icon:"🔧",color:"#5b21b6",title:"Laparoscopic Appendectomy",desc:"Performed by Dr. Marcus Webb. Uncomplicated. 45 minutes. No perforation."},
      {id:"tl31",date:"2028-07-21",time:"14:00",type:"vitals",icon:"✅",color:"#1b7a4e",title:"Post-Op Recovery — Stable",desc:"Pain 3/10 on morphine. Bowel sounds present. Tolerating sips."},
    ],
    insurance:{provider:"Anthem Blue Cross",policyNo:"ANT-8814-GG",group:"GRP-HOSP",coverage:"90%",deductible:500,deductibleMet:500,outOfPocketMax:3000,outOfPocketMet:1000,primaryHolder:"Camila Alvarez",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[],
  },
  {
    id:"p10",name:"Thabo van Rooyen",dob:"1988-01-05",age:36,gender:"Male",blood:"O+",
    phone:"+1 555-2010",email:"t.rooyen@mail.com",
    address:"42 Harbor Drive, San Francisco, CA 94102",
    emergencyContact:"Nomsa van Rooyen (Spouse) — +1 555-3010",
    admitted:"2028-07-19",ward:"Ward B",room:"B-206",
    doctorId:"d7",doctor:"Dr. Yuki Tanaka",dept:"Ophthalmology",
    diagnosis:"Primary Open-Angle Glaucoma",status:"Outpatient",
    img:"https://i.pravatar.cc/60?img=52",
    weight:"74kg",height:"176cm",bmi:"23.9",
    allergies:"None",smokingStatus:"Non-smoker",alcoholUse:"Social",occupation:"Software Engineer",
    primaryDiagnoses:["Primary Open-Angle Glaucoma (Bilateral)","Ocular Hypertension"],
    notes:"IOP managed with timolol 0.5% + latanoprost drops. Bi-monthly monitoring. Visual field test due in 3 months.",
    vitals:[
      {date:"2028-07-19",hr:65,bp:"122/76",temp:36.6,o2:99,rr:14},
    ],
    labs:[
      {test:"IOP Measurement",date:"2028-07-19",status:"Abnormal",results:[
        {name:"Right Eye IOP",value:"26",unit:"mmHg",ref:"10–21",flag:"HIGH"},
        {name:"Left Eye IOP",value:"24",unit:"mmHg",ref:"10–21",flag:"HIGH"},
        {name:"Central Corneal Thickness",value:"540",unit:"μm",ref:"530–560",flag:null},
      ]},
    ],
    prescriptions:[
      {id:"rx27",drug:"Timolol",dose:"0.5% drops",freq:"Twice daily (both eyes)",route:"Ophthalmic",start:"2028-07-19",end:"Indefinite",prescribedBy:"Dr. Yuki Tanaka",status:"Active",refills:6},
      {id:"rx28",drug:"Latanoprost",dose:"0.005% drops",freq:"Once nightly (both eyes)",route:"Ophthalmic",start:"2028-07-19",end:"Indefinite",prescribedBy:"Dr. Yuki Tanaka",status:"Active",refills:6},
    ],
    timeline:[
      {id:"tl32",date:"2028-07-19",time:"14:00",type:"appointment",icon:"👁️",color:"#00acc1",title:"Bi-Monthly IOP Check",desc:"IOP right 26, left 24 — above target range. Medication regimen reviewed."},
      {id:"tl33",date:"2028-07-19",time:"14:30",type:"medication",icon:"💊",color:"#00B8A9",title:"Medication Adjusted",desc:"Latanoprost added to timolol regimen. Target IOP <18. Visual field test scheduled."},
    ],
    insurance:{provider:"Cigna Healthcare",policyNo:"CIG-4432-TT",group:"GRP-TECH",coverage:"85%",deductible:800,deductibleMet:290,outOfPocketMax:4500,outOfPocketMet:290,primaryHolder:"Thabo van Rooyen",effectiveDate:"2028-01-01",expiryDate:"2028-12-31",preAuth:false},
    previousAdmissions:[],
  },
];

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────
export const APPTS=[
  {id:"a1",patientId:"p1",name:"Caren G. Simpson",date:"2028-07-22",time:"09:00",doctorId:"d1",doctor:"Dr. Petra Winsbury",dept:"General Medicine",room:"Consult Room 3",treatment:"Hypertension Follow-Up",status:"Confirmed",priority:"Normal",duration:30,type:"Follow-Up",notes:"Review BP readings and medication titration. Check potassium levels."},
  {id:"a2",patientId:"p2",name:"Edgar Warrow",date:"2028-07-22",time:"10:00",doctorId:"d2",doctor:"Dr. Ameena Karim",dept:"Orthopedics",room:"Ortho Clinic 1",treatment:"Fracture Review + PT Assessment",status:"Confirmed",priority:"High",duration:45,type:"Follow-Up",notes:"Review X-ray. PT plan check. Non-weight bearing protocol."},
  {id:"a3",patientId:"p3",name:"Ocean Jane Lupre",date:"2028-07-22",time:"11:00",doctorId:"d3",doctor:"Dr. Olivia Martinez",dept:"Cardiology",room:"ICU Bedside",treatment:"Cardiology Review — AF Management",status:"Confirmed",priority:"Urgent",duration:60,type:"Ward Round",notes:"ECG before review. Rate control assessment. Consider cardioversion if uncontrolled."},
  {id:"a4",patientId:"p4",name:"Shane Riddick",date:"2028-07-22",time:"12:00",doctorId:"d4",doctor:"Dr. Damian Sanchez",dept:"Pediatrics",room:"Peds Ward C",treatment:"Respiratory Review",status:"Confirmed",priority:"Normal",duration:30,type:"Ward Round",notes:"Nebuliser frequency review. Parents to be present. Discharge assessment."},
  {id:"a5",patientId:"p5",name:"Queen Lawnston",date:"2028-07-22",time:"13:00",doctorId:"d5",doctor:"Dr. Chloe Harrington",dept:"Dermatology",room:"Derm Clinic 2",treatment:"Eczema Follow-Up",status:"Pending",priority:"Normal",duration:20,type:"Follow-Up",notes:"EASI score reassessment. Topical treatment response."},
  {id:"a6",patientId:"p6",name:"Felix Mueller",date:"2028-07-25",time:"09:30",doctorId:"d6",doctor:"Dr. James Okafor",dept:"Neurology",room:"Neurology OPD 1",treatment:"Migraine Prophylaxis Review",status:"Confirmed",priority:"Normal",duration:30,type:"Follow-Up",notes:"4-week post-discharge. Topiramate tolerability. Headache diary review."},
  {id:"a7",patientId:"p7",name:"Lea Rousseau",date:"2028-07-22",time:"14:00",doctorId:"d1",doctor:"Dr. Petra Winsbury",dept:"General Medicine",room:"Ward A-108",treatment:"Influenza Progress Review",status:"Confirmed",priority:"High",duration:20,type:"Ward Round",notes:"Temperature check. Hydration status. Discharge criteria assessment."},
  {id:"a8",patientId:"p8",name:"Omar Ali",date:"2028-07-23",time:"10:00",doctorId:"d3",doctor:"Dr. Olivia Martinez",dept:"Cardiology",room:"Cardiology Clinic 1",treatment:"Post-PCI + Echo Review",status:"Confirmed",priority:"High",duration:60,type:"Follow-Up",notes:"6-week post-stent echo. DAPT compliance check. Fasting required."},
  {id:"a9",patientId:"p9",name:"Camila Alvarez",date:"2028-07-22",time:"08:00",doctorId:"d9",doctor:"Dr. Marcus Webb",dept:"General Surgery",room:"Ward C-302",treatment:"Post-Op Surgical Review",status:"Confirmed",priority:"Urgent",duration:30,type:"Ward Round",notes:"Wound check. Pain assessment. Bowel function. Discharge planning."},
  {id:"a10",patientId:"p10",name:"Thabo van Rooyen",date:"2028-07-23",time:"15:00",doctorId:"d7",doctor:"Dr. Yuki Tanaka",dept:"Ophthalmology",room:"Eye Clinic 1",treatment:"IOP Monitoring",status:"Pending",priority:"Normal",duration:30,type:"Routine",notes:"Bi-monthly IOP check. Review latanoprost compliance. Visual field test due."},
  {id:"a11",patientId:"p1",name:"Caren G. Simpson",date:"2028-07-23",time:"11:00",doctorId:"d2",doctor:"Dr. Ameena Karim",dept:"Orthopedics",room:"Ortho OPD",treatment:"Knee X-Ray Review",status:"Cancelled",priority:"Normal",duration:20,type:"Follow-Up",notes:"Patient unwell — rescheduling."},
  {id:"a12",patientId:"p6",name:"Felix Mueller",date:"2028-07-24",time:"16:00",doctorId:"d6",doctor:"Dr. James Okafor",dept:"Neurology",room:"Neurology OPD 1",treatment:"Headache Diary Review",status:"Pending",priority:"Normal",duration:25,type:"Follow-Up",notes:"New patient referral from GP."},
];

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────
export const PAYS=[
  {id:"INV-0041",patientId:"p1",patient:"Caren G. Simpson",date:"2028-07-18",due:"2028-08-18",amount:320,paid:320,service:"Hypertension Consult + BP Monitoring",status:"Paid",method:"Card",insurance:"BlueCross BlueShield",notes:"",dept:"General Medicine"},
  {id:"INV-0042",patientId:"p2",patient:"Edgar Warrow",date:"2028-07-19",due:"2028-08-05",amount:850,paid:0,service:"Orthopedic Consult + X-Ray",status:"Pending",method:"Insurance",insurance:"Aetna Health",notes:"Insurance pre-auth pending.",dept:"Orthopedics"},
  {id:"INV-0043",patientId:"p3",patient:"Ocean Jane Lupre",date:"2028-07-20",due:"2028-08-01",amount:4200,paid:0,service:"ICU Admission + Cardiac Monitoring",status:"Pending",method:"Insurance",insurance:"UnitedHealth",notes:"Daily ICU charges accruing.",dept:"Cardiology"},
  {id:"INV-0044",patientId:"p4",patient:"Shane Riddick",date:"2028-07-17",due:"2028-08-17",amount:180,paid:180,service:"Bronchitis Treatment + Nebuliser",status:"Paid",method:"Cash",insurance:"—",notes:"",dept:"Pediatrics"},
  {id:"INV-0045",patientId:"p5",patient:"Queen Lawnston",date:"2028-07-20",due:"2028-08-20",amount:230,paid:230,service:"Dermatology Consult + Prescription",status:"Paid",method:"Card",insurance:"Cigna Healthcare",notes:"",dept:"Dermatology"},
  {id:"INV-0046",patientId:"p6",patient:"Felix Mueller",date:"2028-07-10",due:"2028-08-10",amount:460,paid:460,service:"Neurology Admission + MRI Brain",status:"Paid",method:"Card",insurance:"Medicare Part B",notes:"",dept:"Neurology"},
  {id:"INV-0047",patientId:"p7",patient:"Lea Rousseau",date:"2028-07-20",due:"2028-07-28",amount:210,paid:0,service:"Influenza Treatment + IV Therapy",status:"Overdue",method:"Cash",insurance:"—",notes:"Patient notified. 3 days overdue.",dept:"General Medicine"},
  {id:"INV-0048",patientId:"p8",patient:"Omar Ali",date:"2028-07-15",due:"2028-07-22",amount:7200,paid:0,service:"STEMI — Primary PCI + Stent Placement",status:"Overdue",method:"Insurance",insurance:"Humana Gold Plus",notes:"Insurance claim under review. Escalated.",dept:"Cardiology"},
  {id:"INV-0049",patientId:"p9",patient:"Camila Alvarez",date:"2028-07-21",due:"2028-08-21",amount:3800,paid:1000,service:"Laparoscopic Appendectomy",status:"Partial",method:"Insurance",insurance:"Anthem Blue Cross",notes:"$1,000 deposit. Balance $2,800 pending insurance.",dept:"General Surgery"},
  {id:"INV-0050",patientId:"p10",patient:"Thabo van Rooyen",date:"2028-07-19",due:"2028-08-19",amount:290,paid:290,service:"Ophthalmology Consult + IOP Test",status:"Paid",method:"Card",insurance:"Cigna Healthcare",notes:"",dept:"Ophthalmology"},
];

// ─── INVENTORY ────────────────────────────────────────────────────────────────
export const INV=[
  {id:"i1",name:"Surgical Gloves (L)",cat:"PPE",stock:1200,unit:"pairs",reorder:500,cost:0.40,supplier:"MedSupply Co.",expiry:"2030-06-01",location:"Supply Room A",lastUsed:"2028-07-21",monthlyUsage:600},
  {id:"i2",name:"N95 Respirator Masks",cat:"PPE",stock:340,unit:"pcs",reorder:200,cost:2.50,supplier:"SafeBreath Inc.",expiry:"2031-01-01",location:"Supply Room A",lastUsed:"2028-07-20",monthlyUsage:120},
  {id:"i3",name:"IV Cannula 18G",cat:"Consumables",stock:85,unit:"pcs",reorder:150,cost:1.20,supplier:"MedSupply Co.",expiry:"2029-12-01",location:"Supply Room B",lastUsed:"2028-07-21",monthlyUsage:200},
  {id:"i4",name:"Paracetamol 500mg",cat:"Medication",stock:4500,unit:"tabs",reorder:1000,cost:0.05,supplier:"PharmaPlus",expiry:"2030-03-01",location:"Pharmacy Store",lastUsed:"2028-07-21",monthlyUsage:1800},
  {id:"i5",name:"Amoxicillin 250mg",cat:"Medication",stock:620,unit:"caps",reorder:300,cost:0.18,supplier:"PharmaPlus",expiry:"2029-09-01",location:"Pharmacy Store",lastUsed:"2028-07-20",monthlyUsage:350},
  {id:"i6",name:"Insulin Syringes 1ml",cat:"Consumables",stock:230,unit:"pcs",reorder:100,cost:0.80,supplier:"DiaMed Ltd.",expiry:"2030-01-01",location:"Supply Room C",lastUsed:"2028-07-21",monthlyUsage:180},
  {id:"i7",name:"Pulse Oximeter",cat:"Equipment",stock:14,unit:"units",reorder:5,cost:28.00,supplier:"TechMed",expiry:"N/A",location:"Equipment Bay 1",lastUsed:"2028-07-21",monthlyUsage:null},
  {id:"i8",name:"Wheelchair (Standard)",cat:"Equipment",stock:8,unit:"units",reorder:3,cost:180,supplier:"MobileCare",expiry:"N/A",location:"Equipment Bay 2",lastUsed:"2028-07-19",monthlyUsage:null},
  {id:"i9",name:"Blood Glucose Strips",cat:"Diagnostics",stock:60,unit:"boxes",reorder:40,cost:12.00,supplier:"DiaMed Ltd.",expiry:"2029-06-01",location:"Lab Supply",lastUsed:"2028-07-20",monthlyUsage:55},
  {id:"i10",name:"Sterile Bandages",cat:"Consumables",stock:920,unit:"rolls",reorder:300,cost:0.60,supplier:"WoundCare Inc.",expiry:"2031-01-01",location:"Supply Room B",lastUsed:"2028-07-21",monthlyUsage:400},
  {id:"i11",name:"Morphine 10mg/ml",cat:"Medication",stock:48,unit:"vials",reorder:30,cost:4.20,supplier:"PharmaPlus",expiry:"2029-08-01",location:"Controlled Drugs Cabinet",lastUsed:"2028-07-21",monthlyUsage:40},
  {id:"i12",name:"IV Normal Saline 1L",cat:"Consumables",stock:210,unit:"bags",reorder:100,cost:2.80,supplier:"MedSupply Co.",expiry:"2030-01-01",location:"IV Store",lastUsed:"2028-07-21",monthlyUsage:280},
  {id:"i13",name:"ECG Electrodes",cat:"Diagnostics",stock:180,unit:"sets",reorder:80,cost:3.50,supplier:"CardioTech",expiry:"2030-06-01",location:"Cardiology Store",lastUsed:"2028-07-21",monthlyUsage:120},
  {id:"i14",name:"Furosemide 40mg",cat:"Medication",stock:220,unit:"tabs",reorder:100,cost:0.12,supplier:"PharmaPlus",expiry:"2030-01-01",location:"Pharmacy Store",lastUsed:"2028-07-21",monthlyUsage:160},
  {id:"i15",name:"Latex-Free Gloves (M)",cat:"PPE",stock:800,unit:"pairs",reorder:400,cost:0.45,supplier:"MedSupply Co.",expiry:"2030-06-01",location:"Supply Room A",lastUsed:"2028-07-21",monthlyUsage:500},
];

// ─── MESSAGES ─────────────────────────────────────────────────────────────────
export const MSGS=[
  {id:"m1",from:"Dr. Ameena Karim",role:"Orthopedics",avatar:"https://i.pravatar.cc/40?img=5",time:"10:32 AM",unread:2,preview:"Edgar Warrow needs urgent X-ray review today.",
   thread:[{id:mkId(),by:"Dr. Ameena Karim",text:"Hi, can you confirm Edgar Warrow's orthopedic images are ready?",time:"10:30 AM",mine:false},{id:mkId(),by:"me",text:"Checking now. Update in 10 minutes.",time:"10:31 AM",mine:true},{id:mkId(),by:"Dr. Ameena Karim",text:"Edgar Warrow needs urgent X-ray review today. Please prioritize.",time:"10:32 AM",mine:false}]},
  {id:"m2",from:"Nurse Patricia Cole",role:"Ward B Lead",avatar:"https://i.pravatar.cc/40?img=32",time:"09:15 AM",unread:1,preview:"Room 204 — Caren Simpson requesting pain medication review.",
   thread:[{id:mkId(),by:"Nurse Patricia Cole",text:"Room 112 update: Lea Rousseau stable, temp down to 37.8°C.",time:"09:10 AM",mine:false},{id:mkId(),by:"me",text:"Thanks Patricia, monitor every 2 hours.",time:"09:12 AM",mine:true},{id:mkId(),by:"Nurse Patricia Cole",text:"Room 204 — Caren Simpson requesting pain medication review.",time:"09:15 AM",mine:false}]},
  {id:"m3",from:"Dr. Olivia Martinez",role:"Cardiology",avatar:"https://i.pravatar.cc/40?img=9",time:"Yesterday",unread:0,preview:"Confirmed, moved Ocean Lupre echo to 14:00.",
   thread:[{id:mkId(),by:"Dr. Olivia Martinez",text:"Can we reschedule Ocean Lupre's echo to 2pm? ICU is busy.",time:"Yesterday",mine:false},{id:mkId(),by:"me",text:"Confirmed, moved to 14:00.",time:"Yesterday",mine:true}]},
  {id:"m4",from:"Admin Finance",role:"Finance Dept.",avatar:"https://i.pravatar.cc/40?img=70",time:"Yesterday",unread:0,preview:"Invoice INV-0048 (Omar Ali) is 8 days overdue.",
   thread:[{id:mkId(),by:"Admin Finance",text:"Invoice INV-0048 (Omar Ali) is 8 days overdue. Escalation required.",time:"Yesterday",mine:false},{id:mkId(),by:"me",text:"I'll follow up with the patient and insurance team today.",time:"Yesterday",mine:true}]},
  {id:"m5",from:"Dr. James Okafor",role:"Neurology",avatar:"https://i.pravatar.cc/40?img=22",time:"2 days ago",unread:0,preview:"Felix Mueller discharged. Follow-up in 4 weeks.",
   thread:[{id:mkId(),by:"Dr. James Okafor",text:"Felix Mueller discharged. Post-care instructions given. Follow-up in 4 weeks.",time:"2 days ago",mine:false}]},
  {id:"m6",from:"Lab Team",role:"Pathology Lab",avatar:"https://i.pravatar.cc/40?img=68",time:"30 min ago",unread:3,preview:"CRITICAL — Ocean Lupre troponin 2.8 ng/mL.",
   thread:[{id:mkId(),by:"Lab Team",text:"CRITICAL RESULT — Ocean Jane Lupre (ICU-3): Troponin I = 2.8 ng/mL.",time:"28 min ago",mine:false},{id:mkId(),by:"Lab Team",text:"BNP also elevated at 892 pg/mL. Please acknowledge.",time:"29 min ago",mine:false},{id:mkId(),by:"Lab Team",text:"ECG: Atrial fibrillation with rapid ventricular response, HR 112.",time:"30 min ago",mine:false}]},
  {id:"m7",from:"Dr. Marcus Webb",role:"General Surgery",avatar:"https://i.pravatar.cc/40?img=33",time:"1 hr ago",unread:1,preview:"Camila Alvarez appendectomy completed successfully.",
   thread:[{id:mkId(),by:"Dr. Marcus Webb",text:"Camila Alvarez appendectomy completed. Patient in recovery, vitals stable.",time:"1 hr ago",mine:false}]},
];

// ─── DEPARTMENTS ─────────────────────────────────────────────────────────────
export const DEPTS=[
  {id:"dept1",name:"General Medicine",head:"Dr. Petra Winsbury",headId:"d1",doctors:8,nurses:14,beds:40,occupied:32,waitTime:18,admissionsToday:4,icon:"stethoscope",color:"#00B8A9",phone:"+1 555-1001",ext:"101",location:"Building A, Floor 2"},
  {id:"dept2",name:"Emergency Medicine",head:"Dr. James Okafor",headId:"d6",doctors:12,nurses:22,beds:20,occupied:18,waitTime:8,admissionsToday:7,icon:"emergency",color:"#e53935",phone:"+1 555-1002",ext:"102",location:"Building A, Ground Floor"},
  {id:"dept3",name:"Orthopedics",head:"Dr. Ameena Karim",headId:"d2",doctors:5,nurses:9,beds:24,occupied:15,waitTime:22,admissionsToday:2,icon:"bone",color:"#1565c0",phone:"+1 555-1003",ext:"103",location:"Building B, Floor 1"},
  {id:"dept4",name:"Cardiology",head:"Dr. Olivia Martinez",headId:"d3",doctors:7,nurses:11,beds:30,occupied:24,waitTime:14,admissionsToday:3,icon:"heart",color:"#e53935",phone:"+1 555-1004",ext:"104",location:"Building B, Floor 3"},
  {id:"dept5",name:"Pediatrics",head:"Dr. Damian Sanchez",headId:"d4",doctors:6,nurses:12,beds:28,occupied:20,waitTime:12,admissionsToday:2,icon:"child",color:"#c47a0a",phone:"+1 555-1005",ext:"105",location:"Building C, Floor 2"},
  {id:"dept6",name:"Dermatology",head:"Dr. Chloe Harrington",headId:"d5",doctors:3,nurses:5,beds:10,occupied:4,waitTime:35,admissionsToday:1,icon:"skin",color:"#5b21b6",phone:"+1 555-1006",ext:"106",location:"Building C, Floor 1"},
  {id:"dept7",name:"Neurology",head:"Dr. James Okafor",headId:"d6",doctors:4,nurses:8,beds:18,occupied:12,waitTime:25,admissionsToday:1,icon:"brain",color:"#1e4068",phone:"+1 555-1007",ext:"107",location:"Building D, Floor 2"},
  {id:"dept8",name:"Oncology",head:"Dr. Sofia Reyes",headId:"d8",doctors:6,nurses:10,beds:22,occupied:18,waitTime:20,admissionsToday:2,icon:"ribbon",color:"#1b7a4e",phone:"+1 555-1008",ext:"108",location:"Building D, Floor 3"},
  {id:"dept9",name:"Ophthalmology",head:"Dr. Yuki Tanaka",headId:"d7",doctors:3,nurses:4,beds:8,occupied:3,waitTime:30,admissionsToday:0,icon:"eye",color:"#00acc1",phone:"+1 555-1009",ext:"109",location:"Building E, Floor 1"},
  {id:"dept10",name:"General Surgery",head:"Dr. Marcus Webb",headId:"d9",doctors:8,nurses:14,beds:32,occupied:22,waitTime:15,admissionsToday:3,icon:"surgery",color:"#37474f",phone:"+1 555-1010",ext:"110",location:"Building B, Floor 2"},
];

export const DEPT_ICONS={"stethoscope":"🩺","emergency":"🚨","bone":"🦴","heart":"❤️","child":"👶","skin":"🔬","brain":"🧠","ribbon":"🎗️","eye":"👁️","surgery":"🔪","ophthalmology":"👁️"};

// ─── CHART DATA ───────────────────────────────────────────────────────────────
export const CHART_AGE=[{d:"14 Jul",Child:80,Adult:100,Elderly:30},{d:"15 Jul",Child:60,Adult:90,Elderly:25},{d:"16 Jul",Child:70,Adult:110,Elderly:28},{d:"17 Jul",Child:105,Adult:132,Elderly:38},{d:"18 Jul",Child:85,Adult:115,Elderly:32},{d:"19 Jul",Child:90,Adult:120,Elderly:35},{d:"20 Jul",Child:75,Adult:105,Elderly:29},{d:"21 Jul",Child:65,Adult:95,Elderly:22}];
export const CHART_REV=[{d:"Mon",Income:4800,Expense:3200},{d:"Tue",Income:5200,Expense:3800},{d:"Wed",Income:4600,Expense:3500},{d:"Thu",Income:6800,Expense:4200},{d:"Fri",Income:7200,Expense:4600},{d:"Sat",Income:3900,Expense:2800},{d:"Sun",Income:2800,Expense:1900}];
export const CHART_PIE=[{name:"Emergency",v:22,color:"#e53935"},{name:"General Med",v:18,color:"#00B8A9"},{name:"Cardiology",v:16,color:"#b71c1c"},{name:"Surgery",v:14,color:"#37474f"},{name:"Others",v:30,color:"#c8e6e4"}];
export const CAL=[{t:"08:00",title:"ICU Morning Round",dur:"08:00–09:00",bg:"#fde8e8",tc:"#b71c1c"},{t:"09:00",title:"General Medicine Consults",dur:"09:00–12:00",bg:"#e0f7fa",tc:"#007a73"},{t:"10:00",title:"Cardiology – Echo Suite",dur:"10:00–12:00",bg:"#e3f0ff",tc:"#1565c0"},{t:"13:00",title:"Appendectomy — OR 3",dur:"13:00–15:00",bg:"#00B8A9",tc:"#fff"},{t:"16:00",title:"Departmental Training",dur:"16:00–17:00",bg:"#0f2944",tc:"#fff"}];

// ─── NAV ─────────────────────────────────────────────────────────────────────
export const NAV=[
  {id:"dashboard",label:"Dashboard",ic:"M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"},
  {id:"appointments",label:"Appointments",ic:"M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"},
  {id:"patients",label:"Patients",ic:"M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0"},
  {id:"doctors",label:"Doctors",ic:"M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0m6 2a9 9 0 11-18 0 9 9 0 0118 0z"},
  {id:"departments",label:"Departments",ic:"M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"},
  {id:"schedule",label:"Schedule",ic:"M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"},
  {id:"payments",label:"Payments",ic:"M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"},
  {id:"inventory",label:"Inventory",ic:"M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"},
  {id:"messages",label:"Messages",ic:"M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",badge:true},
];

// ─── STATUS CONFIG ─────────────────────────────────────────────────────────────
export const SCFG={
  Confirmed:{c:"#00B8A9",bg:"#e0f7fa"},Available:{c:"#1b7a4e",bg:"#e6f7ef"},Admitted:{c:"#1565c0",bg:"#e3f0ff"},
  Recovering:{c:"#1b7a4e",bg:"#e6f7ef"},Outpatient:{c:"#00acc1",bg:"#e0f4f8"},Surgery:{c:"#5b21b6",bg:"#ede9fe"},
  Critical:{c:"#b71c1c",bg:"#fde8e8"},Discharged:{c:"#4a6278",bg:"#eceff1"},Paid:{c:"#1b7a4e",bg:"#e6f7ef"},
  Pending:{c:"#c47a0a",bg:"#fef7e6"},Partial:{c:"#1565c0",bg:"#e3f0ff"},Cancelled:{c:"#b71c1c",bg:"#fde8e8"},
  Overdue:{c:"#b71c1c",bg:"#fde8e8"},Unavailable:{c:"#b71c1c",bg:"#fde8e8"},"Low Stock":{c:"#c47a0a",bg:"#fef7e6"},
  "In Stock":{c:"#1b7a4e",bg:"#e6f7ef"},Normal:{c:"#4a6278",bg:"#eceff1"},High:{c:"#c47a0a",bg:"#fef7e6"},
  Urgent:{c:"#b71c1c",bg:"#fde8e8"},Active:{c:"#00B8A9",bg:"#e0f7fa"},Completed:{c:"#4a6278",bg:"#eceff1"},
  Contraindicated:{c:"#b71c1c",bg:"#fde8e8"},Improving:{c:"#1b7a4e",bg:"#e6f7ef"},
  Abnormal:{c:"#c47a0a",bg:"#fef7e6"},"Follow-Up":{c:"#5b21b6",bg:"#ede9fe"},
  "Ward Round":{c:"#1565c0",bg:"#e3f0ff"},Treatment:{c:"#1b7a4e",bg:"#e6f7ef"},Routine:{c:"#4a6278",bg:"#eceff1"},
  Critical_lab:{c:"#b71c1c",bg:"#fde8e8"},
};
