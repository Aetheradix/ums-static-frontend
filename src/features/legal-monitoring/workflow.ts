import type {
  BillStage,
  CaseStage,
  OpinionStage,
  Role,
  StateStage,
} from './types';

export const ROLE_LABEL: Record<Role, string> = {
  staff: 'Legal Cell Staff',
  ar: 'Assistant Registrar (Legal Cell)',
  registrar: 'Registrar / VC',
  department: 'Department / OIC',
  advocate: 'Advocate',
  accounts: 'Audit / Accounts',
};

interface FlowStep {
  /** Login the file is lying with; `null` once the work is over. */
  owner: Role | null;
  /** What that login has to do. */
  pending: string;
  /** Index into the tracker steps. */
  step: number;
}

export const CASE_STEPS = [
  'Case Entered',
  'Advocate & OIC Named',
  'Order Issued',
  'Vakalatnama Filed',
  'Reply Filed',
  'Hearings',
  'Final Order',
  'Closed',
];

export const CASE_FLOW: Record<CaseStage, FlowStep> = {
  Entered: {
    owner: 'ar',
    pending: 'Check the entry and send the notesheet',
    step: 0,
  },
  'Returned to Staff': {
    owner: 'staff',
    pending: 'Correct the entry and submit again',
    step: 0,
  },
  'Nomination Pending': {
    owner: 'registrar',
    pending: 'Name the advocate and OIC',
    step: 1,
  },
  'Order To Prepare': {
    owner: 'staff',
    pending: 'Prepare the Hindi order',
    step: 2,
  },
  'Order With AR': { owner: 'ar', pending: 'Sign the order', step: 2 },
  'Order With Registrar': {
    owner: 'registrar',
    pending: 'Sign the order',
    step: 2,
  },
  'Order To Dispatch': {
    owner: 'staff',
    pending: 'Add the outward number and send to the advocate',
    step: 2,
  },
  'Vakalatnama Pending': {
    owner: 'advocate',
    pending: 'File the vakalatnama',
    step: 3,
  },
  'Documents From OIC': {
    owner: 'department',
    pending: 'Give case documents to the advocate',
    step: 4,
  },
  'Reply Under Preparation': {
    owner: 'advocate',
    pending: 'Prepare the reply',
    step: 4,
  },
  'Reply With Registrar': {
    owner: 'registrar',
    pending: 'Approve the reply (critical case)',
    step: 4,
  },
  'Reply To File': {
    owner: 'advocate',
    pending: 'File the reply with affidavit',
    step: 4,
  },
  'Reply Filed': {
    owner: 'staff',
    pending: 'Confirm the reply filing',
    step: 4,
  },
  Hearing: {
    owner: 'staff',
    pending: 'Update the next date after every hearing',
    step: 5,
  },
  'Decision Notesheet': {
    owner: 'ar',
    pending: 'Send the notesheet on the final order',
    step: 6,
  },
  'Decision With Registrar': {
    owner: 'registrar',
    pending: 'Decide: appeal or comply',
    step: 6,
  },
  'Appeal To Register': {
    owner: 'staff',
    pending: 'Register the appeal as a new linked case',
    step: 6,
  },
  'Compliance Pending': {
    owner: 'department',
    pending: 'Comply with the order',
    step: 6,
  },
  Closed: { owner: null, pending: 'Case closed', step: 8 },
};

export const STATE_STEPS = [
  'Letter Entered',
  'Coordinator Order',
  'Marked to Govt. Advocate',
  'Reply Signed',
  'Reply Filed',
];

export const STATE_FLOW: Record<StateStage, FlowStep> = {
  'Letter Entered': {
    owner: 'ar',
    pending: 'Prepare the coordinator order',
    step: 1,
  },
  'Coordinator Order With Registrar': {
    owner: 'registrar',
    pending: 'Sign the coordinator order',
    step: 1,
  },
  'With Coordinator': {
    owner: 'department',
    pending: 'Take charge as Coordinator',
    step: 1,
  },
  'Marking Pending': {
    owner: 'staff',
    pending: 'Enter the Government Advocate and marking date',
    step: 2,
  },
  'Reply To Put Up': {
    owner: 'ar',
    pending: "Put up DAVV's reply as the State's reply",
    step: 3,
  },
  'Reply With Registrar': {
    owner: 'registrar',
    pending: 'Sign the State reply',
    step: 3,
  },
  'To File': { owner: 'staff', pending: 'Enter the reply filed date', step: 4 },
  Filed: { owner: null, pending: 'State reply filed', step: 5 },
};

export const OPINION_STEPS = [
  'Requested',
  'Approved',
  'Advocate Named',
  'File Sent',
  'Opinion Received',
  'With Department',
];

export const OPINION_FLOW: Record<OpinionStage, FlowStep> = {
  Requested: {
    owner: 'registrar',
    pending: 'Approve taking an opinion',
    step: 1,
  },
  Rejected: { owner: null, pending: 'Request not approved', step: 1 },
  'Advocate To Suggest': {
    owner: 'ar',
    pending: 'Suggest an advocate',
    step: 2,
  },
  'Advocate To Confirm': {
    owner: 'registrar',
    pending: "Write the advocate's name",
    step: 2,
  },
  'File To Send': {
    owner: 'staff',
    pending: 'Send the file and enter the sent date',
    step: 3,
  },
  'With Advocate': { owner: 'advocate', pending: 'Give the opinion', step: 4 },
  'Opinion Given': {
    owner: 'staff',
    pending: 'Upload the opinion and enter the received date',
    step: 4,
  },
  'To Forward': {
    owner: 'ar',
    pending: 'Send the opinion to the department',
    step: 5,
  },
  'With Department': {
    owner: 'department',
    pending: 'Act on the opinion',
    step: 5,
  },
  Closed: { owner: null, pending: 'Action taken; file closed', step: 6 },
};

export const BILL_STEPS = [
  'Bill Submitted',
  'OIC Verified',
  'Rate Checked',
  'Audited',
  'Voucher Signed',
  'Paid',
];

export const BILL_FLOW: Record<BillStage, FlowStep> = {
  'With OIC': {
    owner: 'department',
    pending: 'Confirm the case is over; sign and seal the bill',
    step: 1,
  },
  'With Legal Cell': { owner: 'staff', pending: 'Check the rate', step: 2 },
  'With AR': {
    owner: 'ar',
    pending: 'Send the notesheet and bill summary to Audit',
    step: 3,
  },
  'With Audit': { owner: 'accounts', pending: 'Audit the bill', step: 3 },
  'Voucher With AR': { owner: 'ar', pending: 'Sign the voucher', step: 4 },
  'With Accounts': {
    owner: 'accounts',
    pending: 'Make the payment',
    step: 5,
  },
  Paid: { owner: null, pending: 'Payment made', step: 6 },
};

export type BadgeVariant =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'neutral'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'muted';

/** One colour rule for every register: who holds the file decides the badge. */
export function stageVariant(stage: string, owner: Role | null): BadgeVariant {
  if (stage === 'Rejected' || stage === 'Returned to Staff') return 'danger';
  if (owner === null) return 'success';
  if (stage === 'Hearing') return 'info';
  return 'warning';
}
