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

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  sources?: CaseDoc[];
}

export interface CaseUpdateNotification {
  id: string;
  caseId: string;
  caseTitle: string;
  date: string;
  event: string;
  description: string;
  aiExplanation: string;
  isRead: boolean;
  timestamp: string;
}

