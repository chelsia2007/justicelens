import * as fs from 'fs';
import * as path from 'path';

export interface Accused {
  name: string;
  roleStatus: 'accused' | 'under trial' | 'convicted' | 'acquitted' | 'appealing';
}

export interface Hearing {
  date: string;
  purpose: string;
  outcome: string;
}

export interface ChargeSheet {
  sections: string[];
  filingDate: string;
  courtFiledIn: string;
  keyEvidence: string[];
}

export interface BailStatus {
  applied: boolean;
  date: string;
  status: 'Granted' | 'Denied' | 'N/A' | 'Pending';
  reasoning: string;
}

export interface FinalJudgment {
  date: string | null;
  decision: string | null;
  sentence: string | null;
  reasoning: string | null;
}

export interface AppealStatus {
  filed: boolean;
  date: string | null;
  court: string | null;
  status: string | null;
}

export interface TimelineEvent {
  date: string;
  event: string;
  description: string;
}

export interface CaseDoc {
  id: string;
  type: 'FIR' | 'Investigation Report' | 'Bail Order' | 'Court Order' | 'Judgment';
  title: string;
  filename: string;
}

export interface CaseData {
  id: string;
  title: string;
  accused: Accused[];
  crimeType: string;
  state: string;
  district: string;
  firDate: string;
  investigationSummary: string;
  chargeSheetDetails: ChargeSheet;
  hearings: Hearing[];
  bailStatus: BailStatus;
  courtOrders: string[];
  currentStatus: 'under trial' | 'convicted' | 'acquitted' | 'appealing';
  nextHearingDate: string | null;
  finalJudgment: FinalJudgment;
  appealStatus: AppealStatus;
  timeline?: TimelineEvent[];
  documents: CaseDoc[];
}

const cases: CaseData[] = [
  {
    id: "CASE-2026-1001",
    title: "State of Maharashtra v. Rajesh K. Malhotra",
    accused: [
      { name: "Rajesh K. Malhotra", roleStatus: "under trial" }
    ],
    crimeType: "Corporate Embezzlement & Financial Fraud",
    state: "Maharashtra",
    district: "Mumbai South",
    firDate: "2025-04-12",
    investigationSummary: "Accused Rajesh K. Malhotra, the former Chief Financial Officer of Zenith Tech Solutions Ltd., allegedly siphoned off INR 14.2 Crores. The fraud was uncovered through a forensic audit that revealed falsified vendor invoices and shell company transfers to accounts registered in Mauritius. Search and seizure at his Juhu residence yielded digital logs of ledger manipulations.",
    chargeSheetDetails: {
      sections: ["Section 409 (Criminal Breach of Trust by Public Servant/Banker/Agent)", "Section 420 (Cheating)", "Section 467 (Forgery of Valuable Security)", "Section 471 (Using Forged Document as Genuine)"],
      filingDate: "2025-07-10",
      courtFiledIn: "Chief Metropolitan Magistrate Court, Esplanade, Mumbai",
      keyEvidence: ["Forensic Audit Report by KPMG", "IP Logs linking transfers to Malhotra's official laptop", "Confessions of shell company nominee directors", "Falsified purchase receipts and ledger entries"]
    },
    hearings: [
      { date: "2025-08-15", purpose: "Cognizance and Framing of Charges", outcome: "Charges framed under IPC Sections 409, 420, 467, 471. Accused pleaded not guilty." },
      { date: "2025-10-05", purpose: "Prosecution Witness Examination", outcome: "Examined KPMG Forensic Auditor. Evidence registered." },
      { date: "2025-12-10", purpose: "Defense Witness Cross-Examination", outcome: "Cross-examined the company secretary regarding transaction authorizations." },
      { date: "2026-03-02", purpose: "Admissibility of Digital Evidence", outcome: "Prosecution successfully argued admissibility under Section 65B of Evidence Act." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-05-20",
      status: "Denied",
      reasoning: "The Sessions Court Mumbai denied bail on grounds of gravity of offence, high risk of tampering with digital evidence, and potential flight risk given the accused's international connections."
    },
    courtOrders: [
      "Order dated 2025-05-20: Bail petition rejected due to potential threat of flight and tampering.",
      "Order dated 2026-03-02: Digital logs and forensic server images admitted as prime evidence."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-08-10",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-04-10", event: "Whistleblower Complaint", description: "Audit head at Zenith Tech logs warning on internal portal regarding vendor invoices." },
      { date: "2025-04-12", event: "FIR Registered", description: "FIR No. 128/2025 registered at Marine Drive Police Station, Mumbai." },
      { date: "2025-04-15", event: "Arrest of Rajesh Malhotra", description: "Accused taken into custody from Mumbai International Airport while attempting to board a flight to Dubai." },
      { date: "2025-05-20", event: "Bail Rejected", description: "Sessions Judge rejects Malhotra's bail application citing massive financial scale of fraud." },
      { date: "2025-07-10", event: "Charge Sheet Filed", description: "Police submit 4,500-page charge sheet detailing wire paths and shell companies." },
      { date: "2025-08-15", event: "Charges Framed", description: "Esplanade CMM court frames charges. Trial begins." }
    ],
    documents: [
      { id: "DOC-1001-FIR", type: "FIR", title: "First Information Report: Zenith Tech Solutions v. Rajesh K. Malhotra", filename: "CASE-2026-1001-FIR.txt" },
      { id: "DOC-1001-INV", type: "Investigation Report", title: "Police Investigation & Forensic Audit Findings", filename: "CASE-2026-1001-INVESTIGATION.txt" },
      { id: "DOC-1001-BAIL", type: "Bail Order", title: "Order denying Bail: Rajesh K. Malhotra", filename: "CASE-2026-1001-BAIL_ORDER.txt" },
      { id: "DOC-1001-PROC", type: "Court Order", title: "Court Procedural Order on Digital Admissibility", filename: "CASE-2026-1001-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1002",
    title: "State of Karnataka v. Vikram Dev & Anr.",
    accused: [
      { name: "Vikram Dev", roleStatus: "appealing" },
      { name: "Akash Shetty", roleStatus: "appealing" }
    ],
    crimeType: "Armed Robbery & Grievous Hurt",
    state: "Karnataka",
    district: "Bengaluru Urban",
    firDate: "2024-11-02",
    investigationSummary: "On 2024-11-02, the two accused entered the 'Jewel Emporium' store in Indiranagar, Bengaluru, armed with locally-made firearms and iron rods. They held the manager hostage, fractured his collarbone, and escaped with 1.8 kilograms of gold ornaments valued at INR 1.2 Crores. The police caught them on 2024-11-15 after tracking a pawn broker transaction in Hosur.",
    chargeSheetDetails: {
      sections: ["Section 392 (Robbery)", "Section 397 (Robbery or Dacoity, with Attempt to Cause Death or Grievous Hurt)", "Section 120B (Criminal Conspiracy)"],
      filingDate: "2025-01-15",
      courtFiledIn: "City Civil and Sessions Court, Bengaluru",
      keyEvidence: ["CCTV footage capturing facial features of the accused", "Recovered 1.2 kilograms of melted gold bars", "Fingerprints on the main counter", "Medical certificate confirming manager's fractured clavicle"]
    },
    hearings: [
      { date: "2025-02-10", purpose: "Charge Framing", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2025-05-18", purpose: "Examination of Eyewitnesses", outcome: "The store manager and security guard identified both accused in open court." },
      { date: "2025-09-22", purpose: "Forensic Evidence Review", outcome: "Fingerprint analyst verified the matches with over 99.8% match confidence." },
      { date: "2026-01-10", purpose: "Final Arguments", outcome: "Arguments completed. Judgment reserved." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-12-05",
      status: "Denied",
      reasoning: "Bail denied due to the violent nature of the crime, injury caused to the victim, and recovery of firearms."
    },
    courtOrders: [
      "Order dated 2024-12-05: Bail denied in view of weapon recovery.",
      "Judgment dated 2026-02-15: Accused convicted under Sec 392 and 397 and sentenced to 7 years rigorous imprisonment."
    ],
    currentStatus: "appealing",
    nextHearingDate: "2026-09-05",
    finalJudgment: {
      date: "2026-02-15",
      decision: "Convicted",
      sentence: "7 Years Rigorous Imprisonment and Fine of INR 50,000 each.",
      reasoning: "The prosecution proved beyond reasonable doubt through CCTV footage, eyewitness testimony, and recovery of stolen property that Vikram Dev and Akash Shetty conspired and executed the armed robbery."
    },
    appealStatus: {
      filed: true,
      date: "2026-03-10",
      court: "High Court of Karnataka, Bengaluru",
      status: "Admitted. Sentence suspended temporarily for Vikram Dev on medical grounds; Akash Shetty's appeal pending without bail."
    },
    documents: [
      { id: "DOC-1002-FIR", type: "FIR", title: "First Information Report: Robbery at Jewel Emporium", filename: "CASE-2026-1002-FIR.txt" },
      { id: "DOC-1002-INV", type: "Investigation Report", title: "Police Recovery and Forensic Report", filename: "CASE-2026-1002-INVESTIGATION.txt" },
      { id: "DOC-1002-JUDG", type: "Judgment", title: "Final Judgment: State of Karnataka v. Vikram Dev & Anr.", filename: "CASE-2026-1002-JUDGMENT.txt" },
      { id: "DOC-1002-APPEAL", type: "Court Order", title: "High Court Order on Appeal Admission", filename: "CASE-2026-1002-APPEAL_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1003",
    title: "State (NCT of Delhi) v. Priya Sharma",
    accused: [
      { name: "Priya Sharma", roleStatus: "acquitted" }
    ],
    crimeType: "Cyber Hacking & Financial Extortion",
    state: "Delhi",
    district: "New Delhi",
    firDate: "2025-01-20",
    investigationSummary: "Priya Sharma, a freelance cybersecurity consultant, was accused of hacking into the databases of Apex Medical Labs and holding patient diagnostics records for a ransom of 5 Bitcoins. The prosecution claimed that the ransomware ransom note originated from an IP address mapped to her residential broadband router in Vasant Kunj. However, the cyber cell failed to isolate malware signatures on her seized hardware.",
    chargeSheetDetails: {
      sections: ["Section 66 (Computer-related Offences, Information Technology Act)", "Section 66D (Cheating by Personation using Computer)", "Section 384 (Extortion, IPC)"],
      filingDate: "2025-04-18",
      courtFiledIn: "Special Cyber Court, Patiala House Courts, New Delhi",
      keyEvidence: ["Ransomware network traffic logs", "Router IP allocation logs from Airtel", "Seized hard disk (containing cybersecurity research tools)"]
    },
    hearings: [
      { date: "2025-06-02", purpose: "Filing of Cyber Audit report", outcome: "Defense highlighted that her Wi-Fi router was running an outdated, vulnerable firmware vulnerable to remote DNS hijacking." },
      { date: "2025-09-15", purpose: "Cyber Forensic Expert Deposition", outcome: "Expert admitted under cross-examination that no ransomware code or wallet keys were found on Sharma's devices." },
      { date: "2025-11-20", purpose: "Final Arguments", outcome: "Defense argued reasonable doubt. Judgment scheduled." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-02-05",
      status: "Granted",
      reasoning: "Granted bail by Sessions Judge on a personal bond of INR 1,00,000, noting that she cooperated with the search warrants and had no prior criminal record."
    },
    courtOrders: [
      "Order dated 2025-02-05: Bail granted with condition to surrender passport.",
      "Judgment dated 2026-01-15: Accused Priya Sharma fully acquitted of all charges."
    ],
    currentStatus: "acquitted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2026-01-15",
      decision: "Acquitted",
      sentence: "None. All records ordered to be expunged.",
      reasoning: "The Special Cyber Court held that IP mapping is insufficient for a criminal conviction when the router is demonstrated to be highly vulnerable to remote hacking. The lack of any ransomware payloads, logs, or digital wallet links on her physical devices created substantial doubt, entitling her to a full acquittal."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-01-18", event: "Ransomware Attack", description: "Apex Medical Labs databases encrypted. Extortion mail sent." },
      { date: "2025-01-20", event: "FIR Filed", description: "FIR lodged under Sec 66 IT Act and 384 IPC." },
      { date: "2025-01-22", event: "House Search and Seizure", description: "Cyber crime cell seizes two laptops and a hard drive from Vasant Kunj." },
      { date: "2025-02-05", event: "Bail Granted", description: "Passport deposited. Released on bail." },
      { date: "2025-09-15", event: "Expert Deposition Fail", description: "Forensic witness admits lack of link between accused and ransom wallet." },
      { date: "2026-01-15", event: "Judgment of Acquittal", description: "Court acquits Sharma. Cites digital security doubt." }
    ],
    documents: [
      { id: "DOC-1003-FIR", type: "FIR", title: "FIR 44/2025: Cyber Ransomware Attack on Apex Labs", filename: "CASE-2026-1003-FIR.txt" },
      { id: "DOC-1003-INV", type: "Investigation Report", title: "Specialist Cyber Cell Investigation & Hardware Audit", filename: "CASE-2026-1003-INVESTIGATION.txt" },
      { id: "DOC-1003-BAIL", type: "Bail Order", title: "Bail Order: Priya Sharma", filename: "CASE-2026-1003-BAIL_ORDER.txt" },
      { id: "DOC-1003-JUDG", type: "Judgment", title: "Judgment of Acquittal: Special Cyber Court New Delhi", filename: "CASE-2026-1003-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1004",
    title: "State of Tamil Nadu v. Dr. Arvind Swamy",
    accused: [
      { name: "Dr. Arvind Swamy", roleStatus: "under trial" }
    ],
    crimeType: "Medical Negligence & Culpable Homicide",
    state: "Tamil Nadu",
    district: "Chennai",
    firDate: "2025-06-08",
    investigationSummary: "Dr. Arvind Swamy, a chief surgeon at Lifeline Multispeciality Hospital, Chennai, is accused of performing a routine gallbladder surgery under the influence of alcohol, which led to the accidental puncturing of the abdominal aorta of a 28-year-old patient, causing fatal internal hemorrhaging. The patient expired on the operating table. The post-operation breathalyzer test and blood test of the surgeon indicated a blood alcohol concentration of 0.12% BAC.",
    chargeSheetDetails: {
      sections: ["Section 304A (Causing Death by Negligence)", "Section 338 (Causing Grievous Hurt by Act Endangering Life)"],
      filingDate: "2025-09-01",
      courtFiledIn: "Judicial Magistrate Court, Alandur, Chennai",
      keyEvidence: ["Blood toxicology report of the accused taken 1 hour post-operation", "Operation theater surgical logs and CCTV corridors footage", "Medical Council expert panel evaluation report", "Autopsy report confirming death due to ruptured abdominal aorta"]
    },
    hearings: [
      { date: "2025-10-12", purpose: "Summoning of Accused", outcome: "Dr. Swamy appeared and was granted extension for filing reply." },
      { date: "2025-12-05", purpose: "Framing of Charges", outcome: "Charges framed. Accused claimed trial." },
      { date: "2026-02-18", purpose: "Expert Witness Examination", outcome: "President of State Medical Council deposed that Dr. Swamy violated core protocols." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-06-15",
      status: "Granted",
      reasoning: "Granted bail by Madras High Court on a surety of INR 2,00,000, under strict conditions including suspension of surgical license and weekly reports to the police station."
    },
    courtOrders: [
      "Order dated 2025-06-15: Bail allowed; license suspended pending trial.",
      "Order dated 2026-02-18: Expert panel report admitted as key piece of evidence."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-08-25",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-06-07", event: "Surgery and Fatality", description: "Gallbladder operation fails. Patient dies. Hospital logs state cardiac arrest." },
      { date: "2025-06-08", event: "Complainant FIR", description: "Victim's husband files complaint at Adyar Police Station; breathalyzer ordered." },
      { date: "2025-06-09", event: "Arrest", description: "Dr. Arvind Swamy arrested after toxicology report confirms alcohol presence." },
      { date: "2025-06-15", event: "High Court Bail", description: "High Court grants conditional bail. License suspended." },
      { date: "2025-09-01", event: "Charge Sheet Filed", description: "Alandur court receives chargesheet." }
    ],
    documents: [
      { id: "DOC-1004-FIR", type: "FIR", title: "FIR: Death of Mrs. Radha Krishnan at Lifeline Hospital", filename: "CASE-2026-1004-FIR.txt" },
      { id: "DOC-1004-INV", type: "Investigation Report", title: "Autopsy and Blood Toxicology Examination Report", filename: "CASE-2026-1004-INVESTIGATION.txt" },
      { id: "DOC-1004-BAIL", type: "Bail Order", title: "Surety & Licensing Order: Madras High Court", filename: "CASE-2026-1004-BAIL_ORDER.txt" },
      { id: "DOC-1004-HEAR", type: "Court Order", title: "Alandur Magistrate Hearing Records", filename: "CASE-2026-1004-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1005",
    title: "State of West Bengal v. Amit Roy",
    accused: [
      { name: "Amit Roy", roleStatus: "convicted" }
    ],
    crimeType: "Counterfeit Currency Smuggling",
    state: "West Bengal",
    district: "Malda",
    firDate: "2023-08-14",
    investigationSummary: "Amit Roy was intercepted near the Indo-Bangladesh border in Malda by the Border Security Force (BSF) with a duffel bag containing High Quality Fake Indian Currency Notes (FICN) of face value INR 45 Lakhs (in denomination of Rs. 500 notes). Forensic analysis by the India Security Press, Nashik, confirmed that the notes featured sophisticated counterfeit security threads and paper texture of foreign origin.",
    chargeSheetDetails: {
      sections: ["Section 489B (Using as Genuine, Forged or Counterfeit Currency-notes)", "Section 489C (Possession of Forged or Counterfeit Currency-notes)", "Section 120B (Criminal Conspiracy)"],
      filingDate: "2023-11-02",
      courtFiledIn: "Special Court for FICN, Malda, West Bengal",
      keyEvidence: ["Nashik Security Press Technical Audit Report", "BSF seizure memo signed by independent local witnesses", "Accused's travel trail records and call detail logs linking him to cross-border suppliers"]
    },
    hearings: [
      { date: "2024-01-20", purpose: "Charges framing", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2024-06-15", purpose: "BSF Personnel Examination", outcome: "Intercepting Officer deposed. Detailed recovery process described." },
      { date: "2024-11-10", purpose: "Technical Witness", outcome: "Forensic scientist from ISP Nashik confirmed notes could deceive general public." },
      { date: "2025-03-05", purpose: "Final Arguments", outcome: "Concluded." }
    ],
    bailStatus: {
      applied: true,
      date: "2023-09-10",
      status: "Denied",
      reasoning: "Denied due to threats to national economic security, severe statutory penalties, and potential border escape risk."
    },
    courtOrders: [
      "Order dated 2023-09-10: Bail rejected in view of national security implications.",
      "Judgment dated 2025-04-12: Accused convicted and sentenced to life imprisonment."
    ],
    currentStatus: "convicted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2025-04-12",
      decision: "Convicted",
      sentence: "Life Imprisonment with a fine of INR 1,00,000.",
      reasoning: "Possession of commercial scale counterfeit currency with the deliberate intent of distribution constitutes an economic assault on the nation. The prosecution proved the border interception and scientific counterfeit properties beyond any doubt."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2023-08-14", event: "Border Seizure", description: "Amit Roy intercepted near Malda border. FICN recovered." },
      { date: "2023-08-15", event: "FIR Lodge", description: "FIR registered by Border Security Force in local station." },
      { date: "2023-11-02", event: "Charge Sheet Filed", description: "Special Court receives charges and forensic report." },
      { date: "2025-04-12", event: "Life Imprisonment Judgment", description: "Court sentences Roy to life, citing damage to financial sovereignty." }
    ],
    documents: [
      { id: "DOC-1005-FIR", type: "FIR", title: "FIR 211/2023: Counterfeit Currency Interception at Border", filename: "CASE-2026-1005-FIR.txt" },
      { id: "DOC-1005-INV", type: "Investigation Report", title: "ISP Nashik Scientific Evaluation of Counterfeits", filename: "CASE-2026-1005-INVESTIGATION.txt" },
      { id: "DOC-1005-BAIL", type: "Bail Order", title: "Bail Rejection Order: National Security Grounds", filename: "CASE-2026-1005-BAIL_ORDER.txt" },
      { id: "DOC-1005-JUDG", type: "Judgment", title: "FICN Special Court Conviction & Sentencing Order", filename: "CASE-2026-1005-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1006",
    title: "State of Telangana v. Sandeep Goud",
    accused: [
      { name: "Sandeep Goud", roleStatus: "under trial" }
    ],
    crimeType: "Land Grabbing & Criminal Intimidation",
    state: "Telangana",
    district: "Hyderabad",
    firDate: "2025-03-10",
    investigationSummary: "Sandeep Goud, a local real estate developer, is accused of forging sale deeds of a 2-acre prime property in Gachibowli belonging to an NRI senior citizen, and forcibly deploying armed goons to construct boundary walls, threatening the caretaker at gunpoint. Revenue department records confirmed that the registry documents submitted by Goud featured forged signatures of the sub-registrar of 2012.",
    chargeSheetDetails: {
      sections: ["Section 420 (Cheating)", "Section 467 (Forgery of Valuable Security)", "Section 506 (Criminal Intimidation)"],
      filingDate: "2025-06-15",
      courtFiledIn: "Special Court for Land Grabbing Cases, Hyderabad",
      keyEvidence: ["Certified copy of authentic 2012 land registry vs Sandeep Goud's copy", "Forensic handwriting analysis of Sub-Registrar's signature", "Caretaker's eye-witness affidavit", "Seized CCTV records of armed goons entering property"]
    },
    hearings: [
      { date: "2025-08-01", purpose: "Notice Return", outcome: "Accused submitted bail surety papers." },
      { date: "2025-11-12", purpose: "Revenue Collector deposition", outcome: "Revenue official verified the falsified status of the 2012 registration deed." },
      { date: "2026-03-20", purpose: "Defense cross-examination", outcome: "Caretaker's cross-examination completed. Asserted physical threats." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-04-10",
      status: "Granted",
      reasoning: "Granted bail by the Sessions Court Hyderabad, noting that the document forgery was already under forensic custody, leaving low risk of evidence tampering, and the accused was ordered not to enter the contested property."
    },
    courtOrders: [
      "Order dated 2025-04-10: Bail allowed on surety of INR 1,50,000 and stay on construction.",
      "Order dated 2025-11-12: Status quo ordered on disputed land plot until trial disposal."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-09-15",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-03-05", event: "Encroachment Action", description: "Construction crews enter Vasant Vihar plots overnight." },
      { date: "2025-03-10", event: "FIR Lodged", description: "FIR filed at Madhapur Police Station by Caretaker." },
      { date: "2025-04-10", event: "Bail and Stay", description: "Bail allowed; court orders immediate cessation of construction." },
      { date: "2025-06-15", event: "Charge Sheet Submitted", description: "Telangana Land Grabbing Cell files the physical report." }
    ],
    documents: [
      { id: "DOC-1006-FIR", type: "FIR", title: "FIR: Encroachment and Threats at Gachibowli Property", filename: "CASE-2026-1006-FIR.txt" },
      { id: "DOC-1006-INV", type: "Investigation Report", title: "Land Registry Verification & Handwriting Audit", filename: "CASE-2026-1006-INVESTIGATION.txt" },
      { id: "DOC-1006-BAIL", type: "Bail Order", title: "Bail & Property Restraining Order: Hyderabad", filename: "CASE-2026-1006-BAIL_ORDER.txt" },
      { id: "DOC-1006-PROP", type: "Court Order", title: "Interim Status Quo Property Order", filename: "CASE-2026-1006-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1007",
    title: "State of Kerala v. Sreejith K.",
    accused: [
      { name: "Sreejith K.", roleStatus: "appealing" }
    ],
    crimeType: "Cruelty by Husband & Assault",
    state: "Kerala",
    district: "Ernakulam",
    firDate: "2024-05-18",
    investigationSummary: "Sreejith K. was accused of inflicting physical torture and demanding INR 10 Lakhs cash and a luxury sedan as additional dowry from his wife of two years. On 2024-05-17, the victim was admitted to the Ernakulam General Hospital with multiple lacerations, a fractured nose, and burns on her forearm. The hospital logged a medicolegal case, and police recorded her statement under excruciating pain.",
    chargeSheetDetails: {
      sections: ["Section 498A (Husband or Relative of Husband of a Woman Subjecting her to Cruelty)", "Section 325 (Voluntarily Causing Grievous Hurt)", "Section 4 (Dowry Prohibition Act)"],
      filingDate: "2024-08-01",
      courtFiledIn: "Chief Judicial Magistrate, Ernakulam",
      keyEvidence: ["Ernakulam General Hospital Medical Record (Fracture reports)", "Victim's recorded statements", "WhatsApp text threats demanding cash", "Photographic evidence of burns"]
    },
    hearings: [
      { date: "2024-09-10", purpose: "Charge Framing", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2024-12-14", purpose: "Victim Examination", outcome: "Victim deposed in detail, corroborating all physical injuries and cash demands." },
      { date: "2025-04-05", purpose: "Doctor's Testimony", outcome: "Treating physician confirmed injuries were fresh and consistent with domestic torture." },
      { date: "2025-08-20", purpose: "Defense Arguments", outcome: "Defense argued accidental fall. Concluded." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-06-05",
      status: "Denied",
      reasoning: "Initially denied due to the extreme severity of physical injuries, risk of threatening the victim, and outstanding dowry recoveries."
    },
    courtOrders: [
      "Order dated 2024-06-05: Bail application denied by Sessions Court.",
      "Judgment dated 2025-10-10: Accused Sreejith K. convicted under Sec 498A & 325, sentenced to 3 years Simple Imprisonment."
    ],
    currentStatus: "appealing",
    nextHearingDate: "2026-09-20",
    finalJudgment: {
      date: "2025-10-10",
      decision: "Convicted",
      sentence: "3 Years Simple Imprisonment and a fine of INR 20,000.",
      reasoning: "The prosecution proved that the injuries were deliberately inflicted, supported by medical reports of fractures and forearm burns. Demands for dowry were clearly backed by digital chats."
    },
    appealStatus: {
      filed: true,
      date: "2025-11-05",
      court: "High Court of Kerala, Kochi",
      status: "Admitted. High Court suspended sentence on personal bond, pending final appeal arguments; Sreejith K. ordered to stay away from victim."
    },
    documents: [
      { id: "DOC-1007-FIR", type: "FIR", title: "FIR: Domestic Cruelty Registered by Wife", filename: "CASE-2026-1007-FIR.txt" },
      { id: "DOC-1007-INV", type: "Investigation Report", title: "Medicolegal Fracture & Injury Analysis Report", filename: "CASE-2026-1007-INVESTIGATION.txt" },
      { id: "DOC-1007-JUDG", type: "Judgment", title: "Conviction Judgment: Ernakulam CJM Court", filename: "CASE-2026-1007-JUDGMENT.txt" },
      { id: "DOC-1007-APPEAL", type: "Court Order", title: "Kerala High Court Suspension of Sentence Order", filename: "CASE-2026-1007-APPEAL_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1008",
    title: "State of Gujarat v. Jayesh J. Patel",
    accused: [
      { name: "Jayesh J. Patel", roleStatus: "under trial" }
    ],
    crimeType: "Industrial Pollution & Toxic Discharge",
    state: "Gujarat",
    district: "Surat",
    firDate: "2025-09-01",
    investigationSummary: "Jayesh J. Patel, the managing director of 'Gujarat Chemical Synthetics', Surat, is accused of illegally bypassing the effluent treatment plant (ETP) and dumping 50,000 liters of untreated highly acidic chemical sludge into the Tapi River. This discharge led to a massive fish die-off and contamination of local water supplies, turning drinking water acidic. GPCB inspectors took water samples showing pH levels of 2.1.",
    chargeSheetDetails: {
      sections: ["Section 277 (Corrupting Water of Public Spring or Reservoir, IPC)", "Section 43 (Water Prevention & Control of Pollution Act 1974)"],
      filingDate: "2025-11-20",
      courtFiledIn: "Court of Judicial Magistrate First Class, Surat",
      keyEvidence: ["GPCB water laboratory analysis report", "Bypass pipe layouts documented by irrigation engineers", "CCTV logs of plant operations showing pump schedules", "Autopsy of fish samples showing chemical poisoning"]
    },
    hearings: [
      { date: "2025-12-15", purpose: "Cognizance", outcome: "Magistrate took cognizance. Summons issued." },
      { date: "2026-02-10", purpose: "Charge Framing", outcome: "Charges framed. Jayesh Patel pleaded not guilty, claiming a plant valve burst." },
      { date: "2026-04-18", purpose: "GPCB Inspector Examination", outcome: "Inspector deposed, showing video recordings of the secret bypass pipe in operation." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-09-10",
      status: "Granted",
      reasoning: "Granted bail by Sessions Court Surat, given that the chemical factory was sealed and physical evidence secured, with a condition to deposit INR 10 Lakhs as security."
    },
    courtOrders: [
      "Order dated 2025-09-10: Bail granted; chemical factory sealed.",
      "Order dated 2026-04-18: Factory seal ordered to continue, permission for environment remediation."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-08-18",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-08-28", event: "River Discoloration", description: "Tapi river sections turn dark yellow. Local reports of dead fish." },
      { date: "2025-09-01", event: "FIR Filed", description: "GPCB files formal FIR against chemical plant directors." },
      { date: "2025-09-03", event: "Arrest & Seizure", description: "Patel arrested; factory sealed under magistrate instructions." },
      { date: "2025-09-10", event: "Bail Approved", description: "Bail allowed on 10 Lakh deposit. Stay on operations." }
    ],
    documents: [
      { id: "DOC-1008-FIR", type: "FIR", title: "FIR: Tapi River Chemical Contamination Complaint", filename: "CASE-2026-1008-FIR.txt" },
      { id: "DOC-1008-INV", type: "Investigation Report", title: "GPCB Chemical Discharge Analysis & Piping Audit", filename: "CASE-2026-1008-INVESTIGATION.txt" },
      { id: "DOC-1008-BAIL", type: "Bail Order", title: "Bail & Factory Sealing Order: Surat Sessions", filename: "CASE-2026-1008-BAIL_ORDER.txt" },
      { id: "DOC-1008-FACT", type: "Court Order", title: "Factory Sealing and Remediation Directives", filename: "CASE-2026-1008-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1009",
    title: "State of Punjab v. Gurpreet Singh",
    accused: [
      { name: "Gurpreet Singh", roleStatus: "under trial" }
    ],
    crimeType: "Narcotics Trafficking (Commercial Quantity)",
    state: "Punjab",
    district: "Amritsar",
    firDate: "2025-07-22",
    investigationSummary: "Gurpreet Singh was intercepted at a checkpoint on the GT Road near Amritsar by the Narcotics Control Bureau (NCB) with a concealed compartment in his SUV tailboard containing 12.5 kilograms of high-purity Heroin, valued at INR 62 Crores in the international market. Urinalysis of the accused was positive for narcotics, and a drug ledger detailing buyers was recovered from his dashboard.",
    chargeSheetDetails: {
      sections: ["Section 21 (Offences relating to psychotropic substances, NDPS Act)", "Section 25 (Punishment for allowing premises/vehicle to be used, NDPS Act)", "Section 29 (Abetment and Criminal Conspiracy, NDPS)"],
      filingDate: "2025-10-15",
      courtFiledIn: "Special NDPS Court, Amritsar",
      keyEvidence: ["FSL (Forensic Science Lab) report verifying substance as 94.6% pure Heroin", "SUV dashboard drug logs and customer ledger", "Checkpoint video and GPS tracking data of the vehicle"]
    },
    hearings: [
      { date: "2025-11-10", purpose: "Charge Framing", outcome: "Special NDPS Court framed charges under NDPS Act. Accused pleaded not guilty." },
      { date: "2026-01-20", purpose: "Seizure Witness Examination", outcome: "Independent seizure witness confirmed search procedure and sign-off." },
      { date: "2026-03-22", purpose: "NCB Officer Deposition", outcome: "NCB Superintendent explained vehicle tracking and intercept details." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-08-30",
      status: "Denied",
      reasoning: "Under Section 37 of the NDPS Act, bail is denied for commercial quantities unless there are reasonable grounds to believe the accused is not guilty, which is not applicable given the recovery in his immediate possession."
    },
    courtOrders: [
      "Order dated 2025-08-30: Bail rejected under stringent NDPS Section 37 provisions.",
      "Order dated 2026-01-20: Request for vehicle release rejected."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-08-05",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-07-22", event: "NCB Intercept", description: "SUV stopped; 12.5 kg heroin discovered." },
      { date: "2025-07-23", event: "Arrest & Remand", description: "Singh remanded to 7 days police custody." },
      { date: "2025-08-30", event: "Bail Rejected", description: "Bail rejected by Special NDPS Court." },
      { date: "2025-10-15", event: "Charge Sheet Filed", description: "NCB files comprehensive charge sheet." }
    ],
    documents: [
      { id: "DOC-1009-FIR", type: "FIR", title: "NCB Seizure Record and FIR: Amritsar GT Road", filename: "CASE-2026-1009-FIR.txt" },
      { id: "DOC-1009-INV", type: "Investigation Report", title: "FSL Substance Analysis & GPS Vehicle Tracking Log", filename: "CASE-2026-1009-INVESTIGATION.txt" },
      { id: "DOC-1009-BAIL", type: "Bail Order", title: "Bail Rejection Order: NDPS Section 37", filename: "CASE-2026-1009-BAIL_ORDER.txt" },
      { id: "DOC-1009-VEH", type: "Court Order", title: "Order Refusing Custody of Seized SUV", filename: "CASE-2026-1009-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1010",
    title: "State of Uttar Pradesh v. Ramesh Yadav & Ors.",
    accused: [
      { name: "Ramesh Yadav", roleStatus: "appealing" },
      { name: "Suresh Yadav", roleStatus: "convicted" },
      { name: "Dinesh Yadav", roleStatus: "acquitted" }
    ],
    crimeType: "Illegal Mining & Assault on Public Servant",
    state: "Uttar Pradesh",
    district: "Gautam Buddha Nagar",
    firDate: "2024-03-05",
    investigationSummary: "A team led by the sub-divisional magistrate (SDM) raided an active sand mining site on the Hindon River bed. The accused and their associates attacked the raid team with iron pipes and stones, rammed a police jeep with a tractor, and escaped with seized mining equipment. Suresh and Ramesh Yadav were arrested a day later. Dinesh Yadav, a cousin, was named but later proven to have been in another town.",
    chargeSheetDetails: {
      sections: ["Section 379 (Theft of Mineral Wealth)", "Section 353 (Assault to Deter Public Servant from Discharge of Duty)", "Section 333 (Voluntarily Causing Grievous Hurt to Public Servant)"],
      filingDate: "2024-05-20",
      courtFiledIn: "District and Sessions Court, Noida",
      keyEvidence: ["SDM's eye-witness report and police vehicle damage photos", "Recovered mining tractors and diesel sand pump logs", "Hospital injury certificate of Constable injured in the ramming", "Mobile tower dumps placing Dinesh Yadav in Lucknow (defense)"]
    },
    hearings: [
      { date: "2024-07-15", purpose: "Frame of charges", outcome: "Charges framed against Suresh and Ramesh. Dinesh filed discharge petition." },
      { date: "2024-11-10", purpose: "SDM Examination", outcome: "SDM identified Ramesh and Suresh as leaders of the violent gang." },
      { date: "2025-03-12", purpose: "Defense Evidence of Dinesh", outcome: " Lucknow hotel manager produced register and bills proving Dinesh's alibi." },
      { date: "2025-07-02", purpose: "Final Arguments", outcome: "Concluded. Judgment reserved." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-04-15",
      status: "Denied",
      reasoning: "Bail denied to Ramesh and Suresh due to physical violence against the administration, while Dinesh was granted interim protection."
    },
    courtOrders: [
      "Order dated 2024-04-15: Bail denied to prime accused; interim protection to Dinesh Yadav.",
      "Judgment dated 2025-08-14: Ramesh and Suresh convicted; Dinesh Yadav fully acquitted."
    ],
    currentStatus: "convicted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2025-08-14",
      decision: "Ramesh & Suresh: Convicted. Dinesh: Acquitted.",
      sentence: "Suresh and Ramesh sentenced to 5 years Rigorous Imprisonment. Dinesh acquitted with zero liability.",
      reasoning: "Assaults on law enforcement while stealing public mineral resources require heavy deterrent sentencing. Dinesh Yadav was acquitted due to a solid, verified alibi placing him 500 km away."
    },
    appealStatus: {
      filed: true,
      date: "2025-09-12",
      court: "Allahabad High Court",
      status: "Admitted. Ramesh Yadav granted conditional bail pending appeal due to failing health; Suresh Yadav's appeal pending from custody."
    },
    documents: [
      { id: "DOC-1010-FIR", type: "FIR", title: "FIR: Assault on SDM Team at Hindon River Bed", filename: "CASE-2026-1010-FIR.txt" },
      { id: "DOC-1010-INV", type: "Investigation Report", title: "Police Vehicle Damage and Alibi Analysis Report", filename: "CASE-2026-1010-INVESTIGATION.txt" },
      { id: "DOC-1010-JUDG", type: "Judgment", title: "Sessions Court Judgment: Noida", filename: "CASE-2026-1010-JUDGMENT.txt" },
      { id: "DOC-1010-APPEAL", type: "Court Order", title: "Allahabad HC Appeal Order on Ramesh Yadav", filename: "CASE-2026-1010-APPEAL_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1011",
    title: "State of Rajasthan v. Manish Gehlot",
    accused: [
      { name: "Manish Gehlot", roleStatus: "convicted" }
    ],
    crimeType: "Antiquities Theft & Smuggling",
    state: "Rajasthan",
    district: "Jaipur",
    firDate: "2024-02-14",
    investigationSummary: "The accused Manish Gehlot, an art dealer, was caught attempting to ship a 10th-century sandstone sculpture of 'Goddess Saraswati' stolen from a ruined temple in Barmer. The sculpture, valued at INR 4.5 Crores in international auction houses, was falsely billed as 'modern garden pottery' in custom declaration sheets at the ICD, Jaipur. ASI experts confirmed its ancient antiquity.",
    chargeSheetDetails: {
      sections: ["Section 379 (Theft, IPC)", "Section 25 (Export of Antiquities in contravention of Act, Antiquities Act 1972)"],
      filingDate: "2024-05-10",
      courtFiledIn: "Chief Judicial Magistrate, Jaipur",
      keyEvidence: ["Archaeological Survey of India (ASI) Antiquity Certification", "ICD Jaipur shipping container bill of entry", "Seized ledger of historical temple thefts", "Barmer temple theft FIR matching sculpture description"]
    },
    hearings: [
      { date: "2024-06-15", purpose: "Charge Framing", outcome: "Charges framed. Accused claimed trial." },
      { date: "2024-10-22", purpose: "ASI Expert Witness Deposition", outcome: "ASI Director deposed, proving sculpture's 10th-century Barmer temple characteristics." },
      { date: "2025-02-18", purpose: "Customs Appraiser Examination", outcome: "Appraiser confirmed shipping container forgery." },
      { date: "2025-06-20", purpose: "Final Arguments", outcome: "Arguments completed. Judgment reserved." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-03-01",
      status: "Denied",
      reasoning: "Denied on grounds of the cultural heritage theft severity, international smuggling network connections, and high probability of flight."
    },
    courtOrders: [
      "Order dated 2024-03-01: Bail rejected by CJM.",
      "Judgment dated 2025-07-15: Accused convicted; sculpture ordered to be returned to the ASI National Museum."
    ],
    currentStatus: "convicted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2025-07-15",
      decision: "Convicted",
      sentence: "5 Years Rigorous Imprisonment and Fine of INR 2,00,000.",
      reasoning: "The illicit trafficking of national heritage sculptures is a grave statutory violation. The prosecution conclusively proved that the artifact matched temple theft reports and was fraudulently declared as modern pottery."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2024-01-10", event: "Temple Theft", description: "Saraswati sculpture reported missing from Barmer temple ruins." },
      { date: "2024-02-14", event: "Seizure at ICD", description: "Sculpture seized during a surprise cargo check in Jaipur." },
      { date: "2024-05-10", event: "Charge Sheet Filed", description: "ASI evaluation annexed and filed in CJM court." },
      { date: "2025-07-15", event: "Final Conviction", description: "Gehlot convicted, sculpture transferred to the ASI museum." }
    ],
    documents: [
      { id: "DOC-1011-FIR", type: "FIR", title: "FIR: Antiquity Seizure at ICD Customs Jaipur", filename: "CASE-2026-1011-FIR.txt" },
      { id: "DOC-1011-INV", type: "Investigation Report", title: "ASI Antiquity Authentication & temple audit report", filename: "CASE-2026-1011-INVESTIGATION.txt" },
      { id: "DOC-1011-BAIL", type: "Bail Order", title: "Bail Rejection Order: Cultural Wealth Smuggling", filename: "CASE-2026-1011-BAIL_ORDER.txt" },
      { id: "DOC-1011-JUDG", type: "Judgment", title: "Final Judgment: State of Rajasthan v. Manish Gehlot", filename: "CASE-2026-1011-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1012",
    title: "State of Maharashtra v. Anjali Deshmukh",
    accused: [
      { name: "Anjali Deshmukh", roleStatus: "acquitted" }
    ],
    crimeType: "Corporate Espionage & IT Act Violation",
    state: "Maharashtra",
    district: "Pune",
    firDate: "2025-02-28",
    investigationSummary: "Anjali Deshmukh, an ex-software engineer at 'Innovate Automotive Pune', was accused of stealing proprietary source code for electric vehicle battery management algorithms and transferring it to a competitor. The company alleged that she copied files to a personal flash drive on her final day. The defense demonstrated that the USB file transfer log was an automated antivirus file sync artifact rather than an active user transfer.",
    chargeSheetDetails: {
      sections: ["Section 66 (Computer Offences, IT Act)", "Section 43 (Damage to computer system, IT Act)", "Section 408 (Criminal Breach of Trust by Clerk, IPC)"],
      filingDate: "2025-05-12",
      courtFiledIn: "Chief Judicial Magistrate Special Cyber Court, Pune",
      keyEvidence: ["System event logs from corporate workstation", "Antivirus scan reports showing path matches", "Seized personal USB drive (found empty of source code)"]
    },
    hearings: [
      { date: "2025-07-01", purpose: "Charge Framing", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2025-10-14", purpose: "IT Director testimony", outcome: "IT Director admitted that the logs could not prove actual file write success on the flash drive." },
      { date: "2026-01-22", purpose: "Defense Cyber Expert Examination", outcome: "Cyber expert proved that her workstation had an automated background file backup tool active." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-03-05",
      status: "Granted",
      reasoning: "Granted bail by Pune CJM on a surety of INR 50,000, noting that she had surrendered all personal storage devices and was cooperating with investigators."
    },
    courtOrders: [
      "Order dated 2025-03-05: Bail granted on personal bond.",
      "Judgment dated 2026-03-10: Accused fully acquitted of all charges."
    ],
    currentStatus: "acquitted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2026-03-10",
      decision: "Acquitted",
      sentence: "None. USB and laptops ordered to be released.",
      reasoning: "The cyber forensic evidence was inconclusive. The prosecution failed to show that any source code files were physically present on the seized USB drive or that an actual user-triggered copy had succeeded, attributing the logs to automated software actions."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-02-20", event: "Resignation Day", description: "Deshmukh leaves company. IT logs flag USB insertion." },
      { date: "2025-02-28", event: "FIR Filed", description: "Company registers IT act complaint." },
      { date: "2025-03-05", event: "Bail Approved", description: "Released on bail. Forensic image of devices taken." },
      { date: "2026-03-10", event: "Acquittal", description: "Pune Cyber Court acquits Deshmukh. Workstation logs declared ambiguous." }
    ],
    documents: [
      { id: "DOC-1012-FIR", type: "FIR", title: "FIR: Source Code Espionage Complaint by Innovate Automotive", filename: "CASE-2026-1012-FIR.txt" },
      { id: "DOC-1012-INV", type: "Investigation Report", title: "Workstation Log Audit & USB Device Forensic Analysis", filename: "CASE-2026-1012-INVESTIGATION.txt" },
      { id: "DOC-1012-BAIL", type: "Bail Order", title: "Bail Order: Anjali Deshmukh", filename: "CASE-2026-1012-BAIL_ORDER.txt" },
      { id: "DOC-1012-JUDG", type: "Judgment", title: "Judgment of Acquittal: Pune Special Cyber Court", filename: "CASE-2026-1012-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1013",
    title: "State of Karnataka v. Rahul Nair",
    accused: [
      { name: "Rahul Nair", roleStatus: "under trial" }
    ],
    crimeType: "Cryptocurrency Ponzi Scheme",
    state: "Karnataka",
    district: "Bengaluru Urban",
    firDate: "2025-08-05",
    investigationSummary: "Rahul Nair is accused of operating a fraudulent investment platform called 'BitCloud Gain' which promised guaranteed monthly returns of 18% through automated cryptocurrency arbitrage. Over 1,200 small-scale investors deposited a total of INR 24 Crores. The funds were allegedly diverted to luxury personal real estate holdings and online casinos, leaving the crypto wallet balances empty.",
    chargeSheetDetails: {
      sections: ["Section 420 (Cheating)", "Section 406 (Criminal Breach of Trust)", "Section 9 (Karnataka Protection of Interest of Depositors in Financial Establishments Act)"],
      filingDate: "2025-11-10",
      courtFiledIn: "Special Court under KPID Act, Bengaluru",
      keyEvidence: ["Bank statement audits showing investor funds routed to personal accounts", "Seized server files of the platform showing simulated trade graphics", "Depositors' affidavits and wire receipts", "FSL report showing fake crypto trade ledgers"]
    },
    hearings: [
      { date: "2025-12-12", purpose: "Framing of Charges", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2026-02-15", purpose: "Deposition of Victims", outcome: "Three senior citizen victims deposed, submitting investment bonds and bank trail documents." },
      { date: "2026-04-20", purpose: "Bank Auditor Examination", outcome: "Auditor proved that 'BitCloud' never had an active cryptocurrency exchange account." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-09-02",
      status: "Denied",
      reasoning: "Bail denied due to the immense scale of depositors affected, public outrage, and the ongoing tracing of diverted overseas assets."
    },
    courtOrders: [
      "Order dated 2025-09-02: Bail denied; platform servers sealed.",
      "Order dated 2025-11-20: Attachment of Nair's luxury villas in Coorg authorized under KPID Act."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-08-12",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-07-28", event: "Platform Crash", description: "BitCloud website goes offline. Support emails bounce." },
      { date: "2025-08-05", event: "FIR Lodge", description: "Filing of joint FIR by 50 depositors at Indiranagar Police." },
      { date: "2025-08-10", event: "Arrest", description: "Nair arrested from a resort in Wayanad." },
      { date: "2025-11-20", event: "Property Attachment", description: "KPID Court orders seizure and freezing of all personal bank accounts." }
    ],
    documents: [
      { id: "DOC-1013-FIR", type: "FIR", title: "FIR: BitCloud Gain Multi-Crore Crypto Cheating", filename: "CASE-2026-1013-FIR.txt" },
      { id: "DOC-1013-INV", type: "Investigation Report", title: "Forensic Bank Account Audit & Server Architecture Report", filename: "CASE-2026-1013-INVESTIGATION.txt" },
      { id: "DOC-1013-BAIL", type: "Bail Order", title: "Bail Denied Order: KPID Special Court", filename: "CASE-2026-1013-BAIL_ORDER.txt" },
      { id: "DOC-1013-SEIZ", type: "Court Order", title: "KPID Property Seizure & Sealing Order", filename: "CASE-2026-1013-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1014",
    title: "State of Haryana v. Jaipal Singh",
    accused: [
      { name: "Jaipal Singh", roleStatus: "convicted" }
    ],
    crimeType: "Arms Smuggling",
    state: "Haryana",
    district: "Gurugram",
    firDate: "2024-09-12",
    investigationSummary: "The accused Jaipal Singh was stopped by Gurugram Crime Branch during a vehicular sweep on the Kundli-Manesar-Palwal expressway. A secret hollow compartment behind the dashboard of his sedan was found to hold 15 semi-automatic 9mm pistols of illegal manufacture and 200 rounds of live ammunition. The accused failed to show any valid firearms license or transport permits.",
    chargeSheetDetails: {
      sections: ["Section 25(1B)(a) (Possession of unlicensed arms, Arms Act)", "Section 25(6) (Import/Export/Transport of prohibited arms, Arms Act)"],
      filingDate: "2024-11-30",
      courtFiledIn: "Chief Judicial Magistrate, Gurugram",
      keyEvidence: ["Physical weapons recovery memo signed by independent checkpost officials", "Ballistic expert report verifying pistols are lethal and functional", "Automobile modification workshop witness testimony"]
    },
    hearings: [
      { date: "2025-01-15", purpose: "Charge Framing", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2025-04-18", purpose: "Crime Branch Deposition", outcome: "Investigating officer detailed checkpoint halt and recovery." },
      { date: "2025-08-12", purpose: "Ballistics Witness", outcome: "Ballistics officer verified test-fire success and caliber." },
      { date: "2025-11-05", purpose: "Arguments", outcome: "Concluded. Judgment reserved." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-10-05",
      status: "Denied",
      reasoning: "Denied due to high quantity of prohibited firearms recovered, suggesting illegal arms smuggling distribution link."
    },
    courtOrders: [
      "Order dated 2024-10-05: Bail application rejected by CJM.",
      "Judgment dated 2025-12-15: Accused convicted on all charges."
    ],
    currentStatus: "convicted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2025-12-15",
      decision: "Convicted",
      sentence: "5 Years Rigorous Imprisonment and Fine of INR 25,000.",
      reasoning: "Possession of a bulk cache of unlicensed, lethal semi-automatic firearms on a public transit corridor is a clear danger. The expert verification of lethality and vehicle modification logs proved guilt conclusively."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2024-09-12", event: "Expressway Seizure", description: "15 pistols recovered during checkpoint vehicle check." },
      { date: "2024-09-13", event: "FIR Lodged", description: "Registered under Gurugram Special Cell." },
      { date: "2024-11-30", event: "Charge Sheet Submitted", description: "Ballistics report submitted with file." },
      { date: "2025-12-15", event: "Judgment of Conviction", description: "CJM Court orders 5 years rigorous imprisonment." }
    ],
    documents: [
      { id: "DOC-1014-FIR", type: "FIR", title: "FIR: Bulk Unlicensed Arms Recovery on KMP Expressway", filename: "CASE-2026-1014-FIR.txt" },
      { id: "DOC-1014-INV", type: "Investigation Report", title: "Ballistics Lethality Audit & Seized Cargo Report", filename: "CASE-2026-1014-INVESTIGATION.txt" },
      { id: "DOC-1014-BAIL", type: "Bail Order", title: "Bail Rejection: Security & Prohibited Weapons Grounds", filename: "CASE-2026-1014-BAIL_ORDER.txt" },
      { id: "DOC-1014-JUDG", type: "Judgment", title: "Arms Act Conviction Judgment: CJM Gurugram", filename: "CASE-2026-1014-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1015",
    title: "State of West Bengal v. Subhash Sen",
    accused: [
      { name: "Subhash Sen", roleStatus: "appealing" }
    ],
    crimeType: "Tax Fraud & Shell Corporate Schemes",
    state: "West Bengal",
    district: "Kolkata",
    firDate: "2023-12-01",
    investigationSummary: "Subhash Sen, a Chartered Accountant, allegedly operated 42 paper shell corporations used to generate bogus Input Tax Credit (ITC) worth INR 18.5 Crores under the GST Act. These companies existed solely on paper with fake addresses in Kolkata, and the transactions were simulated between them to inflate turnover and claim tax refunds.",
    chargeSheetDetails: {
      sections: ["Section 420 (Cheating)", "Section 468 (Forgery for Cheating)", "Section 122 (GST Act Violations, Fraudulent ITC)"],
      filingDate: "2024-03-10",
      courtFiledIn: "Special Court for Economic Offences, Kolkata",
      keyEvidence: ["GST portal logs of linked shell IP addresses", "Fictitious warehouse leasing agreements signed with deceased persons", "Audit statements of zero physical cargo movement in mapped tollways"]
    },
    hearings: [
      { date: "2024-05-12", purpose: "Charge Framing", outcome: "Charges framed. Accused claimed trial." },
      { date: "2024-09-20", purpose: "Tax Officer Testimony", outcome: "Tax officer verified fake registrations and lack of physical inventory." },
      { date: "2025-01-18", purpose: "Audit witness examination", outcome: "Auditor proved that the banking transactions were circular transfers." },
      { date: "2025-05-15", purpose: "Final Arguments", outcome: "Completed." }
    ],
    bailStatus: {
      applied: true,
      date: "2023-12-20",
      status: "Denied",
      reasoning: "Denied initially due to the threat of tampering with cloud server registries and systemic economic damage."
    },
    courtOrders: [
      "Order dated 2023-12-20: Bail rejected; company servers placed under state cyber custody.",
      "Judgment dated 2025-06-10: Accused convicted under Sec 420/468 IPC; sentenced to 4 years imprisonment."
    ],
    currentStatus: "appealing",
    nextHearingDate: "2026-09-12",
    finalJudgment: {
      date: "2025-06-10",
      decision: "Convicted",
      sentence: "4 Years Rigorous Imprisonment and a fine of INR 5,00,000.",
      reasoning: "Generating fake invoices and claiming bogus tax refunds without any physical movement of goods is a fraud against the public treasury. The circular financial flows and fake warehousing leases proved guilt beyond doubt."
    },
    appealStatus: {
      filed: true,
      date: "2025-07-01",
      court: "Calcutta High Court",
      status: "Admitted. Sentence suspended on surety of INR 3,00,000 and medical history, pending disposal of appeal."
    },
    documents: [
      { id: "DOC-1015-FIR", type: "FIR", title: "FIR: Multi-Crore Circular GST Credit Fraud", filename: "CASE-2026-1015-FIR.txt" },
      { id: "DOC-1015-INV", type: "Investigation Report", title: "Circular Banking Trails & Warehouse Verification Audit", filename: "CASE-2026-1015-INVESTIGATION.txt" },
      { id: "DOC-1015-JUDG", type: "Judgment", title: "Kolkata Economic Offences Special Court Judgment", filename: "CASE-2026-1015-JUDGMENT.txt" },
      { id: "DOC-1015-APPEAL", type: "Court Order", title: "Calcutta HC Bail and Suspension of Sentence Order", filename: "CASE-2026-1015-APPEAL_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1016",
    title: "State of Bihar v. Pappu Mahto",
    accused: [
      { name: "Pappu Mahto", roleStatus: "convicted" }
    ],
    crimeType: "Kidnapping for Ransom",
    state: "Bihar",
    district: "Patna",
    firDate: "2023-04-18",
    investigationSummary: "Pappu Mahto, a member of an organized crime syndicate, kidnapped a 12-year-old schoolboy from Patna and held him in a remote agricultural pump room, demanding a ransom of INR 50 Lakhs. The police tracked a ransom call to a telecom tower near Bihta and conducted a midnight rescue raid. Accused was caught at the spot guarding the gagged child with an unlicensed country pistol.",
    chargeSheetDetails: {
      sections: ["Section 364A (Kidnapping for Ransom, IPC)", "Section 25 (Arms Act)"],
      filingDate: "2023-07-10",
      courtFiledIn: "District and Sessions Court, Patna",
      keyEvidence: ["Child victim's magistrate-recorded statement (Section 164 CrPC)", "Recorded ransom calls with voice print matching spectrum", "Unlicensed country pistol and bullets recovered at rescue site", "Call metadata mapping accused's handset to ransom calls"]
    },
    hearings: [
      { date: "2023-08-20", purpose: "Cognizance", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2023-11-15", purpose: "Victim Child Testimony", outcome: "Child identified Pappu Mahto as the kidnapper in camera session. Identified firearm." },
      { date: "2024-03-02", purpose: "Voice Forensic Testimony", outcome: "Forensic laboratory confirmed voice spectrum match of ransom call." },
      { date: "2024-06-18", purpose: "Final Arguments", outcome: "Completed." }
    ],
    bailStatus: {
      applied: true,
      date: "2023-05-12",
      status: "Denied",
      reasoning: "Severe statutory penalty (death or life imprisonment), high risk to child victim safety, and deep roots in organized crime gangs."
    },
    courtOrders: [
      "Order dated 2023-05-12: Bail rejected in view of child security.",
      "Judgment dated 2024-07-20: Accused convicted under Sec 364A and sentenced to Life Imprisonment."
    ],
    currentStatus: "convicted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2024-07-20",
      decision: "Convicted",
      sentence: "Life Imprisonment with Rigorous Labor and fine of INR 50,000.",
      reasoning: "Kidnapping of children for ransom is an egregious violation. The arrest at the exact spot of child restraint, coupled with scientific voice print and phone tower logs, leaves zero room for doubt."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2023-04-17", event: "Abduction", description: "Boy snatched while returning from school in Patna." },
      { date: "2023-04-18", event: "Ransom Call & FIR", description: "Ransom call received. Police trace and log FIR." },
      { date: "2023-04-20", event: "Rescue Raid", description: "Midnight raid in Bihta village. Child rescued. Mahto arrested." },
      { date: "2024-07-20", event: "Life Imprisonment", description: "Sessions Judge awards life sentence." }
    ],
    documents: [
      { id: "DOC-1016-FIR", type: "FIR", title: "FIR: Abduction of Minor for Ransom", filename: "CASE-2026-1016-FIR.txt" },
      { id: "DOC-1016-INV", type: "Investigation Report", title: "Raid log & Voice Print Analysis Report", filename: "CASE-2026-1016-INVESTIGATION.txt" },
      { id: "DOC-1016-BAIL", type: "Bail Order", title: "Bail Rejection Order: Organised Gang Activity", filename: "CASE-2026-1016-BAIL_ORDER.txt" },
      { id: "DOC-1016-JUDG", type: "Judgment", title: "Sessions Trial Judgment: State v. Pappu Mahto", filename: "CASE-2026-1016-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1017",
    title: "State of Madhya Pradesh v. Vijay Chawla",
    accused: [
      { name: "Vijay Chawla", roleStatus: "under trial" }
    ],
    crimeType: "Real Estate Deception & Fraud",
    state: "Madhya Pradesh",
    district: "Bhopal",
    firDate: "2025-05-30",
    investigationSummary: "Vijay Chawla, the director of 'Royal Builders Bhopal', is accused of selling the same 12 residential flats to 36 different buyers, pocketing booking advances totaling INR 6.8 Crores. The fraud was uncovered when multiple buyers arrived with possession notices for the same units simultaneously. The state RERA authority confirmed that the project registry was forged.",
    chargeSheetDetails: {
      sections: ["Section 420 (Cheating)", "Section 468 (Forgery for Cheating)", "Section 471 (Using Forged Documents)"],
      filingDate: "2025-08-14",
      courtFiledIn: "Chief Judicial Magistrate Court, Bhopal",
      keyEvidence: ["Triple allocation booking certificates signed by Chawla", "Forged RERA project registration certificate", "Bank statements showing direct personal cash transfers", "FSL confirmation of signatures"]
    },
    hearings: [
      { date: "2025-09-22", purpose: "Summons and Presentation", outcome: "Accused submitted bail surety bond." },
      { date: "2025-12-05", purpose: "Charge Framing", outcome: "Charges framed under Sec 420/468. Accused pleaded not guilty." },
      { date: "2026-03-10", purpose: "Deposition of Bank Manager", outcome: "Bank official confirmed routing of funds to Chawla's personal family trust." }
    ],
    bailStatus: {
      applied: true,
      date: "2025-06-10",
      status: "Granted",
      reasoning: "Granted bail by the High Court of MP on the condition that he deposits INR 1.5 Crores with the Court registry to protect victim interest, surrenders passport, and appears weekly at local station."
    },
    courtOrders: [
      "Order dated 2025-06-10: Bail allowed on deposit of 1.5 Crores and passport surrender.",
      "Order dated 2025-12-05: Royal Builders project assets attached by RERA receiver."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-09-02",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-05-15", event: "Possession Clash", description: "Buyers clash at Royal residency office; multiple claimants for Flat 401." },
      { date: "2025-05-30", event: "FIR Filed", description: "Bhopal Police registers fraud case." },
      { date: "2025-06-02", event: "Arrest", description: "Chawla arrested from a luxury hotel in Indore." },
      { date: "2025-06-10", event: "Conditional Bail", description: "MP High Court allows bail post 1.5 Cr escrow deposit." }
    ],
    documents: [
      { id: "DOC-1017-FIR", type: "FIR", title: "FIR: Multi-Buyer Real Estate Allocation Scam", filename: "CASE-2026-1017-FIR.txt" },
      { id: "DOC-1017-INV", type: "Investigation Report", title: "RERA Registry Verification & Bank Audit Trails", filename: "CASE-2026-1017-INVESTIGATION.txt" },
      { id: "DOC-1017-BAIL", type: "Bail Order", title: "High Court Escrow Deposit Bail Order", filename: "CASE-2026-1017-BAIL_ORDER.txt" },
      { id: "DOC-1017-ASSET", type: "Court Order", title: "RERA Asset Attachment and Receiver Directives", filename: "CASE-2026-1017-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1018",
    title: "State of Assam v. Biren Das",
    accused: [
      { name: "Biren Das", roleStatus: "under trial" }
    ],
    crimeType: "Rhino Poaching & Wildlife Trafficking",
    state: "Assam",
    district: "Golaghat",
    firDate: "2025-10-15",
    investigationSummary: "Biren Das, a professional poacher, is accused of shooting a male Great Indian One-Horned Rhinoceros in the Kohora range of Kaziranga National Park on 2025-10-10, removing its horn, and attempting to smuggle it to Siliguri for transit to China. Rangers recovered a fresh rhino horn weighing 1.2 kg from his backpack during a hideout raid, along with a .303 rifle matching bullet casings at the poaching spot.",
    chargeSheetDetails: {
      sections: ["Section 9 (Prohibition of hunting, Wildlife Protection Act)", "Section 51 (Penalties, Wildlife Protection Act)", "Section 25 (Arms Act)"],
      filingDate: "2025-12-20",
      courtFiledIn: "Judicial Magistrate Court, Bokakhat, Assam",
      keyEvidence: ["Seized 1.2 kg rhinoceros horn (DNA-matched to carcasses in Kohora)", "A .303 caliber bolt-action rifle and ballistic cartridge analysis", "Accused's confession and forest entry footprints matching his boots"]
    },
    hearings: [
      { date: "2026-01-10", purpose: "Cognizance & Bail", outcome: "Magistrate took cognizance. Bail application reviewed." },
      { date: "2026-03-12", purpose: "Framing of Charges", outcome: "Charges framed. Accused pleaded not guilty." },
      { date: "2026-05-18", purpose: "Forensic Veterinary Testimony", outcome: "Veterinary doctor deposed, confirming death by .303 bullet and horn excision." }
    ],
    bailStatus: {
      applied: true,
      date: "2026-01-10",
      status: "Denied",
      reasoning: "Denied due to high conservation hazard, grave threat to endangered wildlife, recovered rifle, and potential to escape into cross-border forests."
    },
    courtOrders: [
      "Order dated 2026-01-10: Bail rejected; weapon and horn ordered to remain in custody.",
      "Order dated 2026-03-12: Directives for ballistic preservation."
    ],
    currentStatus: "under trial",
    nextHearingDate: "2026-08-20",
    finalJudgment: {
      date: null,
      decision: null,
      sentence: null,
      reasoning: null
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2025-10-10", event: "Poaching Spot", description: "Rhino carcass found de-horned in Kaziranga National Park." },
      { date: "2025-10-15", event: "Arrest & Seizure", description: "Biren Das arrested in forest border check with horn and rifle." },
      { date: "2025-12-20", event: "Charge Sheet Submitted", description: "DNA matching report annexed, showing horn matches carcass." },
      { date: "2026-01-10", event: "Bail Hearing", description: "Bokakhat Magistrate denies bail citing environmental priority." }
    ],
    documents: [
      { id: "DOC-1018-FIR", type: "FIR", title: "FIR: rhino poaching & arms violation Kaziranga", filename: "CASE-2026-1018-FIR.txt" },
      { id: "DOC-1018-INV", type: "Investigation Report", title: "Wildlife DNA Match & Ballistics Forensic Audit", filename: "CASE-2026-1018-INVESTIGATION.txt" },
      { id: "DOC-1018-BAIL", type: "Bail Order", title: "Bail Rejection Order: Bokakhat Court", filename: "CASE-2026-1018-BAIL_ORDER.txt" },
      { id: "DOC-1018-BAL", type: "Court Order", title: "Ballistics Preservation & Trial Directives", filename: "CASE-2026-1018-COURT_ORDER.txt" }
    ]
  },
  {
    id: "CASE-2026-1019",
    title: "State of Maharashtra v. Sunita Patil",
    accused: [
      { name: "Sunita Patil", roleStatus: "acquitted" }
    ],
    crimeType: "Insider Trading & Corporate Secrets",
    state: "Maharashtra",
    district: "Mumbai South",
    firDate: "2024-07-09",
    investigationSummary: "Sunita Patil, a corporate communications manager at 'Aura Pharma Ltd.', was accused of leaking confidential Phase-III clinical trial results of a blockbuster drug to her brother-in-law before public release, enabling him to gain INR 1.5 Crores by trading Aura Pharma stock. The defense demonstrated that the brother-in-law's trades were pre-planned under a verified SEBI trade plan submitted six months prior.",
    chargeSheetDetails: {
      sections: ["Section 409 (Criminal Breach of Trust, IPC)", "Section 12A (SEBI Act, Insider Trading Violations)"],
      filingDate: "2024-10-05",
      courtFiledIn: "Special Court for SEBI & Corporate Frauds, Mumbai",
      keyEvidence: ["WhatsApp call record timestamps between Sunita and brother-in-law", "Stock trading ledger records of Aura Pharma", "Seized phone screenshots of clinical data files"]
    },
    hearings: [
      { date: "2024-12-10", purpose: "Charge Framing", outcome: "Charges framed. Patil pleaded not guilty." },
      { date: "2025-03-15", purpose: "SEBI Compliance Expert Testimony", outcome: "SEBI officer confirmed trades occurred pre-announcement, but admitted existence of prior trade plan." },
      { date: "2025-08-12", purpose: "Defense Evidence of Trade Plan", outcome: "Defense submitted registered SEBI 10b5-1 equivalent trading plan, pre-dating clinical results." },
      { date: "2025-12-18", purpose: "Final Arguments", outcome: "Arguments completed. Judgment scheduled." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-07-20",
      status: "Granted",
      reasoning: "Granted bail by Sessions Court Mumbai on a personal surety bond of INR 1,50,000, noting that she was cooperating and bank records were frozen."
    },
    courtOrders: [
      "Order dated 2024-07-20: Bail granted; bank accounts frozen.",
      "Judgment dated 2026-02-10: Accused Sunita Patil fully acquitted."
    ],
    currentStatus: "acquitted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2026-02-10",
      decision: "Acquitted",
      sentence: "None. All bank accounts unfrozen.",
      reasoning: "The trades were proven to be executed under a legally binding, pre-registered SEBI trading plan that was set up six months prior. This completely negated the allegation of trades being triggered by insider knowledge shared by Sunita, creating a clear lack of criminal nexus."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2024-07-01", event: "Clinical Release", description: "Aura Pharma shares surge 22% on positive trials." },
      { date: "2024-07-09", event: "FIR Lodge", description: "Internal compliance complaint converted to police FIR." },
      { date: "2024-07-20", event: "Bail Approved", description: "Released on bail with bank freeze conditions." },
      { date: "2026-02-10", event: "Judgment of Acquittal", description: "Special Court dismisses charges citing SEBI plan alibi." }
    ],
    documents: [
      { id: "DOC-1019-FIR", type: "FIR", title: "FIR: Aura Pharma Insider Trading Allegation", filename: "CASE-2026-1019-FIR.txt" },
      { id: "DOC-1019-INV", type: "Investigation Report", title: "SEBI Trade Log Analysis & Compliance Expert Opinion", filename: "CASE-2026-1019-INVESTIGATION.txt" },
      { id: "DOC-1019-BAIL", type: "Bail Order", title: "Bail & Bank Account Freezing Order: Sessions Court", filename: "CASE-2026-1019-BAIL_ORDER.txt" },
      { id: "DOC-1019-JUDG", type: "Judgment", title: "Special SEBI Court Acquittal Judgment: Mumbai", filename: "CASE-2026-1019-JUDGMENT.txt" }
    ]
  },
  {
    id: "CASE-2026-1020",
    title: "State of Gujarat v. Rohit Solanki",
    accused: [
      { name: "Rohit Solanki", roleStatus: "convicted" }
    ],
    crimeType: "Highway Hijacking & Dacoity",
    state: "Gujarat",
    district: "Ahmedabad",
    firDate: "2024-01-22",
    investigationSummary: "Rohit Solanki and his gang forced a courier truck carrying electronic microprocessors valued at INR 2.5 Crores off the highway near Ahmedabad. They brandished knives, tied up the driver, and hijacked the cargo truck. Police tracked the truck GPS and cornered them in a warehouse in Mehsana within 12 hours, recovering the entire stolen stock of chips.",
    chargeSheetDetails: {
      sections: ["Section 395 (Dacoity, IPC)", "Section 397 (Dacoity with Attempt to Cause Death/Grievous Hurt)"],
      filingDate: "2024-04-10",
      courtFiledIn: "City Sessions Court, Ahmedabad",
      keyEvidence: ["Truck GPS tracking data logs", "Microprocessor cargo bar-codes matching heist list", "Driver's identification parade statement", "Recovered highway toll footage of the escape caravan"]
    },
    hearings: [
      { date: "2024-05-15", purpose: "Charge Framing", outcome: "Charges framed. Accused claimed trial." },
      { date: "2024-09-12", purpose: "Driver Testimony", outcome: "Victim driver identified Solanki as the main armed hijacker." },
      { date: "2025-01-10", purpose: "GPS Technical Witness", outcome: "GPS company manager verified path tracking records." },
      { date: "2025-05-18", purpose: "Final Arguments", outcome: "Completed." }
    ],
    bailStatus: {
      applied: true,
      date: "2024-02-15",
      status: "Denied",
      reasoning: "Denied due to high gravity of highway dacoity, threat to driver, active crime syndicate history, and high weapon recovery."
    },
    courtOrders: [
      "Order dated 2024-02-15: Bail denied by sessions judge.",
      "Judgment dated 2025-06-20: Accused convicted under Sec 395 and sentenced to 10 years rigorous imprisonment."
    ],
    currentStatus: "convicted",
    nextHearingDate: null,
    finalJudgment: {
      date: "2025-06-20",
      decision: "Convicted",
      sentence: "10 Years Rigorous Imprisonment and Fine of INR 50,000.",
      reasoning: "Highway hijacking with deadly weapons is a severe breach of public safety. Catching the dacoits with the exact cargo within 12 hours via GPS tracking, backed by victim eyewitness statements, establishes guilt with absolute certainty."
    },
    appealStatus: {
      filed: false,
      date: null,
      court: null,
      status: null
    },
    timeline: [
      { date: "2024-01-22", event: "Highway Heist", description: "Courier truck intercepted. Driver tied up." },
      { date: "2024-01-23", event: "Arrest & Recovery", description: "Police raid Mehsana warehouse, arrest Solanki, recover chips." },
      { date: "2024-04-10", event: "Charge Sheet Submitted", description: "Ahmedabad Police file GPS logs and tracking reports." },
      { date: "2025-06-20", event: "Final Conviction", description: "Court sentences Solanki to 10 years rigorous imprisonment." }
    ],
    documents: [
      { id: "DOC-1020-FIR", type: "FIR", title: "FIR: Armed Highway Dacoity and Courier Hijack", filename: "CASE-2026-1020-FIR.txt" },
      { id: "DOC-1020-INV", type: "Investigation Report", title: "Warehouse Raid Logs & GPS Fleet Route Audit", filename: "CASE-2026-1020-INVESTIGATION.txt" },
      { id: "DOC-1020-BAIL", type: "Bail Order", title: "Bail Rejection Order: Highway Criminality", filename: "CASE-2026-1020-BAIL_ORDER.txt" },
      { id: "DOC-1020-JUDG", type: "Judgment", title: "Final Conviction & Sentencing Order: Sessions Court", filename: "CASE-2026-1020-JUDGMENT.txt" }
    ]
  }
];

// Helper to generate document texts
function generateDocumentText(c: CaseData, type: string, title: string): string {
  const divider = "=========================================================================";
  const header = `               OFFICIAL LEGAL DOCUMENT - JUSTICELENS RAG SYSTEM\n${divider}\n`;
  const footer = `\n${divider}\n[END OF DOCUMENT - VERIFIED SECURE FOR RAG AUDIT]\n[GENERATED FICTIONAL RECORD FOR RESEARCH & TRAINING]`;

  let body = "";

  if (type === "FIR") {
    body = `
FIRST INFORMATION REPORT (FIR)
(Under Section 154 of the Code of Criminal Procedure, 1973)

1. District: ${c.district}                 State: ${c.state}
2. Station: ${c.district} Town Police Station
3. FIR Number: FIR-${c.id}-001             Date of Report: ${c.firDate}
4. Acts & Sections:
   ${c.chargeSheetDetails.sections.join('\n   ')}

5. Complainant / Informant:
   Official Representative of ${c.state} State / Complaining Entity

6. Accused Person(s):
   ${c.accused.map(a => `${a.name} (Role/Status during FIR: ${a.roleStatus})`).join('\n   ')}

7. Brief Facts Narrated:
   On or around ${c.firDate}, a formal complaint was registered regarding an incident of "${c.crimeType}".
   The informant reports that the accused acted in deep violation of the public code, causing significant damage and threat.
   Initial investigation reveals the involvement of ${c.accused.map(a => a.name).join(', ')}.

8. Details of Occurrence:
   Investigation summary: ${c.investigationSummary}

9. Action Taken:
   FIR registered, investigation handed over to Senior Inspector of Crime Branch. Accused summoned / arrested as per procedure.
`;
  } else if (type === "Investigation Report") {
    body = `
POLICE INVESTIGATION AND FORENSIC AUDIT REPORT
(For Submission to Hon'ble Magistrate)

Case Reference: ${c.title} (${c.id})
Investigating Officer: Senior Detective Inspector, Special Crimes Unit

1. Introduction & Context:
   This report summarizes the comprehensive investigation findings concerning the accused ${c.accused.map(a => a.name).join(', ')} charged under ${c.chargeSheetDetails.sections.join(', ')}.

2. Summary of Findings:
   ${c.investigationSummary}

3. Physical and Digital Evidence Seized:
   ${c.chargeSheetDetails.keyEvidence.map((e, i) => `   [Evidence #${i+1}] ${e}`).join('\n')}

4. Statement of Witnesses Examined:
   - Witness #1: Principal Complainant / Auditor (affirms occurrence of crime).
   - Witness #2: First Responding Officer / Technical Specialist (validates evidence log).

5. Charge Sheet Recommendation:
   Based on the corroborated evidence, the investigating agency recommends that charges be formally pressed against ${c.accused.map(a => `${a.name}`).join(' and ')} for the respective offenses.
`;
  } else if (type === "Bail Order") {
    body = `
COURT ORDER ON BAIL APPLICATION
IN THE COURT OF SESSIONS, ${c.district.toUpperCase()}, ${c.state.toUpperCase()}

Bail Petition Number: BP-${c.id}-99
In the matter of:
${c.accused.map(a => `${a.name} ... Petitioner/Accused`).join('\n')}
Versus
State of ${c.state} ... Respondent

PRESIDING JUDGE: Hon'ble Justice S. K. Sen

ORDER SUMMARY:
Application Status: ${c.bailStatus.status}
Date of Decision: ${c.bailStatus.date}

REASONING & ARGUMENTS RECORDED:
1. Arguments of the Petitioner (Defense):
   The learned counsel for the petitioner argues that the accused has fully cooperated with the investigation, has deep roots in the community, and has zero prior criminal antecedents. There is no possibility of absconding or tampering.

2. Arguments of the Respondent (Prosecutor):
   The Special Public Prosecutor strongly objects to the grant of bail. The prosecutor highlights that:
   - Reasoning: ${c.bailStatus.reasoning}

3. Ruling of the Court:
   Having heard both sides and perused the case diary, the court rules that:
   - Bail is hereby [${c.bailStatus.status.toUpperCase()}].
   - Conditions: ${c.bailStatus.status === 'Granted' ? 'Surety bond required. Passport deposit mandatory. Weekly reporting to local station.' : 'Accused to remain in judicial custody.'}
`;
  } else if (type === "Judgment") {
    body = `
JUDGMENT AND SENTENCING ORDER
IN THE DISTRICT COURT OF ${c.district.toUpperCase()}, ${c.state.toUpperCase()}

Case ID: ${c.id}
Title: ${c.title}
Date of Judgment: ${c.finalJudgment.date || "N/A"}

PRESIDING JUDGE: Hon'ble Chief Sessions Judge

1. BRIEF FACTS OF THE CASE:
   The prosecution filed a case against the accused ${c.accused.map(a => a.name).join(', ')} under ${c.chargeSheetDetails.sections.join(', ')}.
   Briefly, the case involves: ${c.investigationSummary}

2. EVALUATION OF EVIDENCE:
   - CCTV and documentary trails presented by the prosecution were examined.
   - The primary physical evidence includes:
     ${c.chargeSheetDetails.keyEvidence.map(e => `     * ${e}`).join('\n')}
   - Defense arguments regarding lack of direct witness linkages were fully evaluated.

3. FINDINGS & FINAL DECISION:
   This court holds that:
   - Accused Verdict: ${c.finalJudgment.decision || "PENDING DECISION"}
   - Sentence: ${c.finalJudgment.sentence || "N/A"}
   - Reasoning details: ${c.finalJudgment.reasoning || "N/A"}

4. ORDER:
   Let the judgment and sentencing warrants be prepared accordingly.
`;
  } else if (type === "Court Order") {
    body = `
COURT HEARING RECORD & PROCEDURAL DIRECTIONS
IN THE COURT OF MAGISTRATE, ${c.district.toUpperCase()}, ${c.state.toUpperCase()}

Case Registry No: CR-${c.id}-A
State v. ${c.accused.map(a => a.name).join(' & ')}

PRESIDING OFFICERS: District Judicial Registrar

DIRECTIONS ISSUED:
- The court records the procedural status of the trial.
- Total hearings conducted: ${c.hearings.length}.
- Summary of last hearing orders:
  ${c.courtOrders.join('\n  ')}

DIRECTIONS AND NEXT SCHEDULE:
- All digital records are admitted as authenticated forensic evidence.
- Both sides are directed to file their list of final witnesses.
- Next Hearing scheduled for: ${c.nextHearingDate || "Next Registry Cycle"}.
`;
  }

  return header + body + footer;
}

// Ensure target directories exist
const dataDir = path.join(process.cwd(), 'src', 'data');
const docsDir = path.join(process.cwd(), 'src', 'data', 'documents');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

// Generate document files and save cases.json
cases.forEach(c => {
  c.documents.forEach(doc => {
    const docPath = path.join(docsDir, doc.filename);
    const docText = generateDocumentText(c, doc.type, doc.title);
    fs.writeFileSync(docPath, docText, 'utf8');
  });
});

fs.writeFileSync(path.join(dataDir, 'cases.json'), JSON.stringify(cases, null, 2), 'utf8');

console.log("Successfully generated cases.json and 80+ document files for JusticeLens AI dataset!");
