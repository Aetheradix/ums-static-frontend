// ============================================================
//  Legal Monitoring Module (DAVV) — domain types
// ============================================================

export type Role =
  | 'staff'
  | 'ar'
  | 'registrar'
  | 'department'
  | 'advocate'
  | 'accounts';

export interface HistoryEntry {
  on: string;
  by: Role;
  action: string;
  remarks?: string;
}

export interface CaseDoc {
  name: string;
  kind: string;
  on: string;
  by: Role;
}

// ---------- Masters ----------

export type PartyType = 'Petitioner' | 'Respondent' | 'Both';

export interface Party {
  id: string;
  name: string;
  partyType: PartyType;
  category: string;
  contact: string;
  address: string;
  active: boolean;
}

export interface Advocate {
  id: string;
  name: string;
  mobile: string;
  email: string;
  practiceYears: number;
  area: string;
  courts: string;
  barCouncilNo: string;
  pan: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  ecApprovalDate: string;
  active: boolean;
}

export interface Officer {
  id: string;
  name: string;
  designation: string;
  department: string;
}

export interface Subject {
  id: string;
  main: string;
  sub: string;
}

export interface CaseType {
  id: string;
  court: string;
  code: string;
  name: string;
}

export interface Rate {
  id: string;
  work: string;
  fee: number;
  expenses: number;
}

// ---------- Court case ----------

export type CaseStage =
  | 'Entered'
  | 'Returned to Staff'
  | 'Nomination Pending'
  | 'Order To Prepare'
  | 'Order With AR'
  | 'Order With Registrar'
  | 'Order To Dispatch'
  | 'Vakalatnama Pending'
  | 'Documents From OIC'
  | 'Reply Under Preparation'
  | 'Reply With Registrar'
  | 'Reply To File'
  | 'Reply Filed'
  | 'Hearing'
  | 'Decision Notesheet'
  | 'Decision With Registrar'
  | 'Appeal To Register'
  | 'Compliance Pending'
  | 'Closed';

export interface Hearing {
  date: string;
  remarks: string;
  nextDate?: string;
}

export interface LegalCase {
  id: string;
  court: string;
  bench: string;
  caseType: string;
  number: string;
  year: number;
  petitioners: string[];
  respondents: string[];
  davvRespondentNo: string;
  davvRole: 'Main Party' | 'Formal Party';
  /** DAVV itself filed the case (appeal, caveat) — the other side replies. */
  filedByDavv: boolean;
  critical: boolean;
  stateReplyNeeded: boolean;
  subject: string;
  subSubject: string;
  receivedOn: string;
  brief: string;
  advocateId?: string;
  oicId?: string;
  orderText?: string;
  orderDate?: string;
  outwardNo?: string;
  sentToAdvocateOn?: string;
  vakalatnamaFiledOn?: string;
  replyFiledOn?: string;
  hearings: Hearing[];
  nextHearing?: string;
  finalOrderDate?: string;
  result?: 'In Favour' | 'Against';
  decision?: 'Appeal' | 'Comply';
  complianceNote?: string;
  /** Earlier case this one is an appeal of. */
  linkedCaseId?: string;
  /** Similar cases on the same issue share a group. */
  groupId?: string;
  returnRemarks?: string;
  stage: CaseStage;
  documents: CaseDoc[];
  history: HistoryEntry[];
}

export type CaseForm = Pick<
  LegalCase,
  | 'court'
  | 'bench'
  | 'caseType'
  | 'number'
  | 'year'
  | 'petitioners'
  | 'respondents'
  | 'davvRespondentNo'
  | 'davvRole'
  | 'filedByDavv'
  | 'critical'
  | 'stateReplyNeeded'
  | 'subject'
  | 'subSubject'
  | 'receivedOn'
  | 'brief'
  | 'linkedCaseId'
  | 'groupId'
> & { petitionFile: string };

// ---------- State reply ----------

export type StateStage =
  | 'Letter Entered'
  | 'Coordinator Order With Registrar'
  | 'With Coordinator'
  | 'Marking Pending'
  | 'Reply To Put Up'
  | 'Reply With Registrar'
  | 'To File'
  | 'Filed';

export interface StateReply {
  id: string;
  letterNo: string;
  letterDate: string;
  receivedOn: string;
  caseId: string;
  subject: string;
  coordinatorId?: string;
  govAdvocate?: string;
  markedOn?: string;
  replyFiledOn?: string;
  stage: StateStage;
  history: HistoryEntry[];
}

// ---------- Legal opinion ----------

export type OpinionStage =
  | 'Requested'
  | 'Rejected'
  | 'Advocate To Suggest'
  | 'Advocate To Confirm'
  | 'File To Send'
  | 'With Advocate'
  | 'Opinion Given'
  | 'To Forward'
  | 'With Department'
  | 'Closed';

export interface Opinion {
  id: string;
  serial: string;
  subject: string;
  kind: 'Opinion' | 'Agreement';
  department: string;
  requestedBy: string;
  requestedOn: string;
  details: string;
  relatedCaseId?: string;
  suggestedAdvocateId?: string;
  advocateId?: string;
  sentOn?: string;
  receivedOn?: string;
  opinionText?: string;
  actionTaken?: string;
  stage: OpinionStage;
  documents: CaseDoc[];
  history: HistoryEntry[];
}

// ---------- Bill ----------

export type BillStage =
  | 'With OIC'
  | 'With Legal Cell'
  | 'With AR'
  | 'With Audit'
  | 'Voucher With AR'
  | 'With Accounts'
  | 'Paid';

export interface Bill {
  id: string;
  billNo: string;
  billDate: string;
  advocateId: string;
  kind: 'Case' | 'Opinion';
  caseId?: string;
  opinionId?: string;
  claimed: number;
  rateId?: string;
  similar: boolean;
  fee: number;
  expenses: number;
  gross: number;
  tds: number;
  net: number;
  voucherNo?: string;
  utr?: string;
  paidOn?: string;
  objection?: string;
  stage: BillStage;
  history: HistoryEntry[];
}
