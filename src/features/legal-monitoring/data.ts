// ============================================================
//  Legal Monitoring Module (DAVV) — seed data for the prototype.
//  All names are made up. Dates are relative to today so the
//  hearing list and alerts always look current in a demo.
// ============================================================

import type {
  Advocate,
  Bill,
  BillStage,
  CaseDoc,
  CaseStage,
  CaseType,
  Hearing,
  HistoryEntry,
  LegalCase,
  Officer,
  Opinion,
  OpinionStage,
  Party,
  Rate,
  StateReply,
  StateStage,
  Subject,
} from './types';
import { billAmounts, dayOffset } from './utils';

// ---------- Fixed lists ----------

export const COURTS: Record<string, string[]> = {
  'High Court': ['Indore', 'Jabalpur', 'Gwalior', 'Gujarat'],
  'Supreme Court': ['New Delhi'],
  'District Court': ['Indore', 'Ujjain', 'Dewas'],
  'Labour Court': ['Indore'],
  Tribunal: ['Indore', 'Bhopal'],
};

export const PARTY_CATEGORIES = [
  'Teaching Staff',
  'Non-Teaching Staff',
  'Student',
  'College',
  'University Authority',
  'Government',
  'Company / Agency',
  'Other',
];

export const DEPARTMENTS = [
  'Establishment',
  'Examination',
  'Academic',
  'Finance',
  'Development',
  'Student Welfare',
  'College Development Council',
  'Administration',
  'VC Office',
  'Registrar Office',
];

// ---------- Masters ----------

const party = (
  id: string,
  name: string,
  partyType: Party['partyType'],
  category: string,
  contact: string,
  address: string,
  active = true
): Party => ({ id, name, partyType, category, contact, address, active });

export const SEED_PARTIES: Party[] = [
  party(
    'P01',
    'Dr. Anil Kumar Verma',
    'Petitioner',
    'Teaching Staff',
    '9826011201',
    'School of Physics, DAVV, Indore'
  ),
  party(
    'P02',
    'Dr. Sunita Joshi',
    'Petitioner',
    'Teaching Staff',
    '9826011202',
    'School of Chemical Sciences, DAVV, Indore'
  ),
  party(
    'P03',
    'Prof. Rajesh Tiwari',
    'Petitioner',
    'Teaching Staff',
    '9826011203',
    'School of Economics, DAVV, Indore'
  ),
  party(
    'P04',
    'Dr. Meena Agrawal',
    'Petitioner',
    'Teaching Staff',
    '9826011204',
    'School of Life Sciences, DAVV, Indore'
  ),
  party(
    'P05',
    'Dr. Prakash Solanki',
    'Petitioner',
    'Teaching Staff',
    '9826011205',
    'Institute of Management Studies, Indore'
  ),
  party(
    'P06',
    'Dr. Kavita Chouhan',
    'Petitioner',
    'Teaching Staff',
    '9826011206',
    'School of Education, DAVV, Indore'
  ),
  party(
    'P07',
    'Dr. Hemant Patidar',
    'Both',
    'Teaching Staff',
    '9826011207',
    'School of Computer Science & IT, Indore'
  ),
  party(
    'P08',
    'Ramesh Chandra Yadav',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011208',
    '14, Sudama Nagar, Indore'
  ),
  party(
    'P09',
    'Suresh Malviya',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011209',
    '221, Nanda Nagar, Indore'
  ),
  party(
    'P10',
    'Smt. Geeta Bai Parmar',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011210',
    'Village Rau, District Indore'
  ),
  party(
    'P11',
    'Mohanlal Kushwah',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011211',
    '7, Pardeshipura, Indore'
  ),
  party(
    'P12',
    'Dinesh Rathore',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011212',
    '45, Scheme No. 71, Indore'
  ),
  party(
    'P13',
    'Smt. Kamla Bai',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011213',
    'Bhagirathpura, Indore'
  ),
  party(
    'P14',
    'Late Babulal Verma through LRs',
    'Petitioner',
    'Non-Teaching Staff',
    '9826011214',
    'Khajrana, Indore'
  ),
  party(
    'P15',
    'Ku. Priya Sharma',
    'Petitioner',
    'Student',
    '9826011215',
    'B.Com. III Year, Indore'
  ),
  party(
    'P16',
    'Rohit Jain',
    'Petitioner',
    'Student',
    '9826011216',
    'B.E. IV Semester, IET DAVV'
  ),
  party(
    'P17',
    'Aman Khan',
    'Petitioner',
    'Student',
    '9826011217',
    'M.Sc. Previous, Khandwa'
  ),
  party(
    'P18',
    'Ku. Sneha Dubey',
    'Petitioner',
    'Student',
    '9826011218',
    'B.A. LL.B. V Year, Indore'
  ),
  party(
    'P19',
    'Vikram Singh Chouhan',
    'Petitioner',
    'Student',
    '9826011219',
    'MBA II Semester, Dhar'
  ),
  party(
    'P20',
    'Ku. Harshita Mandloi',
    'Petitioner',
    'Student',
    '9826011220',
    'B.Sc. Final, Barwani'
  ),
  party(
    'P21',
    'Ankit Patel',
    'Petitioner',
    'Student',
    '9826011221',
    'B.Pharm. VI Semester, Indore'
  ),
  party(
    'P22',
    'Ku. Nidhi Rawat',
    'Petitioner',
    'Student',
    '9826011222',
    'B.Pharm. VI Semester, Indore'
  ),
  party(
    'P23',
    'Farhan Ansari',
    'Petitioner',
    'Student',
    '9826011223',
    'B.Pharm. VI Semester, Indore'
  ),
  party(
    'P24',
    'Shri Vaishnav College of Commerce, Indore',
    'Both',
    'College',
    '0731-2401001',
    'Sapna Sangeeta Road, Indore'
  ),
  party(
    'P25',
    'Indore Institute of Law',
    'Petitioner',
    'College',
    '0731-2401002',
    'Rau-Pithampur Road, Indore'
  ),
  party(
    'P26',
    'Principal, Gujarati Samaj College',
    'Petitioner',
    'College',
    '0731-2401003',
    'Nasia Road, Indore'
  ),
  party(
    'P27',
    'Managing Committee, Gujarati Samaj College',
    'Respondent',
    'College',
    '0731-2401004',
    'Nasia Road, Indore'
  ),
  party(
    'P28',
    'M/s Shree Construction Co.',
    'Petitioner',
    'Company / Agency',
    '9826011228',
    'Palasia, Indore'
  ),
  party(
    'P29',
    'Regional Provident Fund Commissioner, Indore',
    'Both',
    'Government',
    '0731-2401005',
    'Bhavishya Nidhi Bhawan, Indore'
  ),
  party(
    'P30',
    'Renaissance College of Commerce',
    'Petitioner',
    'College',
    '0731-2401006',
    'A.B. Road, Indore',
    false
  ),
  party(
    'R01',
    'Devi Ahilya Vishwavidyalaya through Registrar',
    'Both',
    'University Authority',
    '0731-2527532',
    'Nalanda Campus, R.N.T. Marg, Indore'
  ),
  party(
    'R02',
    'Devi Ahilya Vishwavidyalaya through Vice Chancellor',
    'Both',
    'University Authority',
    '0731-2521887',
    'Nalanda Campus, R.N.T. Marg, Indore'
  ),
  party(
    'R03',
    'Controller of Examination, DAVV',
    'Respondent',
    'University Authority',
    '0731-2527533',
    'Nalanda Campus, R.N.T. Marg, Indore'
  ),
  party(
    'R04',
    'State of Madhya Pradesh through Principal Secretary, Higher Education',
    'Respondent',
    'Government',
    '0755-2551001',
    'Vallabh Bhawan, Bhopal'
  ),
  party(
    'R05',
    'Commissioner, Higher Education, Madhya Pradesh',
    'Respondent',
    'Government',
    '0755-2551002',
    'Satpura Bhawan, Bhopal'
  ),
  party(
    'R06',
    'University Grants Commission',
    'Respondent',
    'Government',
    '011-23604446',
    'Bahadur Shah Zafar Marg, New Delhi'
  ),
  party(
    'R07',
    'Bar Council of India',
    'Respondent',
    'Government',
    '011-49225000',
    'Rouse Avenue, New Delhi'
  ),
  party(
    'R08',
    'Commissioner, State GST, Indore Division',
    'Both',
    'Government',
    '0731-2401007',
    'Vanijyik Kar Bhawan, Indore'
  ),
];

const adv = (
  id: string,
  name: string,
  practiceYears: number,
  area: string,
  courts: string,
  pan: string,
  ecOffset: number,
  active = true
): Advocate => ({
  id,
  name,
  mobile: `98930${id.slice(1)}4${id.slice(1)}1`,
  email: `${name
    .replace(/^(Shri|Smt\.|Ku\.)\s+/, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, '.')
    .replace(/\.$/, '')}@advocate.example`,
  practiceYears,
  area,
  courts,
  barCouncilNo: `MP/${1000 + Number(id.slice(1)) * 37}/${2026 - practiceYears}`,
  pan,
  bankName: pan ? 'State Bank of India, DAVV Branch' : '',
  accountNo: pan ? `3${id.slice(1)}45678${id.slice(1)}21` : '',
  ifsc: pan ? 'SBIN0030525' : '',
  ecApprovalDate: dayOffset(ecOffset),
  active,
});

export const SEED_ADVOCATES: Advocate[] = [
  adv(
    'A01',
    'Shri Nitin Bhargava',
    22,
    'Service',
    'High Court',
    'ABCPB1201K',
    -2400
  ),
  adv(
    'A02',
    'Smt. Shalini Kothari',
    18,
    'Service',
    'High Court',
    'AKTPK4402L',
    -2100
  ),
  adv(
    'A03',
    'Shri Rakesh Pandya',
    15,
    'Examination',
    'High Court',
    'BGHPP7713M',
    -1800
  ),
  adv(
    'A04',
    'Smt. Farida Qureshi',
    25,
    'College / Affiliation',
    'High Court',
    'CQRPQ2204N',
    -2600
  ),
  adv(
    'A05',
    'Shri Devendra Rajput',
    12,
    'Examination',
    'High Court',
    'DRJPR9905P',
    -1500
  ),
  adv(
    'A06',
    'Shri Om Prakash Sisodiya',
    28,
    'Labour',
    'Labour Court',
    'ESIPS3306Q',
    -3000
  ),
  adv(
    'A07',
    'Shri Tanmay Kelkar',
    8,
    'Civil',
    'District Court',
    'FKLPK5507R',
    -700
  ),
  adv(
    'A08',
    'Ku. Pooja Nahar',
    6,
    'Labour',
    'District Court, Labour Court',
    'GNHPN6608S',
    -500
  ),
  adv(
    'A09',
    'Shri S. K. Mehrotra (Senior Advocate)',
    35,
    'Constitutional',
    'Supreme Court, High Court',
    'HMHPM1109T',
    -3300
  ),
  adv(
    'A10',
    'Shri Arvind Nagar (AOR)',
    20,
    'Service',
    'Supreme Court',
    'INGPN8810U',
    -1900
  ),
  adv(
    'A11',
    'Smt. Jyoti Bundela',
    14,
    'College / Affiliation',
    'High Court (Jabalpur)',
    'JBDPB4411V',
    -1200
  ),
  adv(
    'A12',
    'Shri Mahesh Bhadoria',
    16,
    'Service',
    'High Court (Gwalior)',
    'KBHPB2212W',
    -1400
  ),
  adv(
    'A13',
    'Shri Hitesh Gandhi',
    11,
    'Tax / PF',
    'Tribunal',
    'LGDPG7713X',
    -900
  ),
  adv('A14', 'Smt. Rekha Upadhyay', 13, 'Fee', 'High Court', '', -300),
  adv(
    'A15',
    'Shri Imran Sheikh',
    9,
    'Criminal',
    'District Court',
    'MSKPS5515Y',
    -1600,
    false
  ),
  adv(
    'A16',
    'Shri Sandeep Vyas',
    19,
    'Examination',
    'High Court',
    'NVYPV3316Z',
    -2000
  ),
];

export const SEED_OFFICERS: Officer[] = [
  {
    id: 'O01',
    name: 'Shri R. K. Baghel',
    designation: 'Deputy Registrar',
    department: 'Establishment',
  },
  {
    id: 'O02',
    name: 'Dr. Vandana Kothekar',
    designation: 'Deputy Registrar',
    department: 'Examination',
  },
  {
    id: 'O03',
    name: 'Shri Prakash Garg',
    designation: 'Assistant Registrar',
    department: 'Academic',
  },
  {
    id: 'O04',
    name: 'Shri Manish Dubey',
    designation: 'Finance Officer',
    department: 'Finance',
  },
  {
    id: 'O05',
    name: 'Er. Sanjay Pathak',
    designation: 'University Engineer',
    department: 'Development',
  },
  {
    id: 'O06',
    name: 'Dr. Laxman Shinde',
    designation: 'Dean, Student Welfare',
    department: 'Student Welfare',
  },
  {
    id: 'O07',
    name: 'Dr. Rajeev Dixit',
    designation: 'Director',
    department: 'College Development Council',
  },
  {
    id: 'O08',
    name: 'Smt. Anita Solanki',
    designation: 'Deputy Registrar',
    department: 'Administration',
  },
];

const subj = (main: string, subs: string[], start: number): Subject[] =>
  subs.map((sub, i) => ({
    id: `S${String(start + i).padStart(2, '0')}`,
    main,
    sub,
  }));

export const SEED_SUBJECTS: Subject[] = [
  ...subj(
    'Service (Teaching)',
    ['Promotion', 'Arrears', '7th Pay', 'Regularisation', 'Career Advancement'],
    1
  ),
  ...subj(
    'Service (Non-Teaching)',
    ['Promotion', 'Arrears', '5th / 6th Pay', 'Regularisation', 'Gratuity'],
    6
  ),
  ...subj(
    'Examination',
    [
      'Fewer marks',
      'Result declaration',
      'Permission to sit in exam',
      'Marksheet',
      'Change of name',
    ],
    11
  ),
  ...subj('Fee', ['Fee refund', 'Fee fixation'], 16),
  ...subj(
    'College',
    ['Affiliation', 'Principal dispute', 'Management dispute'],
    18
  ),
  ...subj('Other', ['Contract', 'Provident Fund', 'GST', 'Recruitment'], 21),
];

export const SEED_CASE_TYPES: CaseType[] = [
  { id: 'T01', court: 'High Court', code: 'WP', name: 'Writ Petition' },
  { id: 'T02', court: 'High Court', code: 'WA', name: 'Writ Appeal' },
  { id: 'T03', court: 'High Court', code: 'CONC', name: 'Contempt Petition' },
  { id: 'T04', court: 'High Court', code: 'CAVEAT', name: 'Caveat' },
  { id: 'T05', court: 'High Court', code: 'FA', name: 'First Appeal' },
  { id: 'T06', court: 'High Court', code: 'RP', name: 'Review Petition' },
  {
    id: 'T07',
    court: 'Supreme Court',
    code: 'SLP',
    name: 'Special Leave Petition',
  },
  { id: 'T08', court: 'District Court', code: 'RCS', name: 'Civil Suit' },
  { id: 'T09', court: 'District Court', code: 'CRL', name: 'Criminal Case' },
  { id: 'T10', court: 'Labour Court', code: 'L', name: 'Service Related' },
  { id: 'T11', court: 'Labour Court', code: 'LG', name: 'Gratuity' },
  { id: 'T12', court: 'Tribunal', code: 'PF', name: 'Provident Fund' },
  { id: 'T13', court: 'Tribunal', code: 'GST', name: 'GST' },
];

export const SEED_RATES: Rate[] = [
  {
    id: 'RT01',
    work: 'Supreme Court: Senior Advocate',
    fee: 75000,
    expenses: 0,
  },
  {
    id: 'RT02',
    work: 'Supreme Court: Advocate on Record (AOR)',
    fee: 35000,
    expenses: 10000,
  },
  {
    id: 'RT03',
    work: 'Supreme Court: AOR who also argues the case',
    fee: 40000,
    expenses: 10000,
  },
  { id: 'RT04', work: 'Filing a caveat', fee: 8000, expenses: 2000 },
  { id: 'RT05', work: 'National Commission', fee: 25000, expenses: 5000 },
  {
    id: 'RT06',
    work: 'High Court: Additional Advocate General',
    fee: 35000,
    expenses: 5000,
  },
  { id: 'RT07', work: 'High Court: Advocate', fee: 20000, expenses: 5000 },
  { id: 'RT08', work: 'Legal opinion', fee: 5000, expenses: 0 },
  {
    id: 'RT09',
    work: 'District / Labour Court / Tribunal: Advocate',
    fee: 10000,
    expenses: 2500,
  },
];

// ---------- Court cases ----------

const RANK: CaseStage[] = [
  'Entered',
  'Nomination Pending',
  'Order To Prepare',
  'Order With AR',
  'Order With Registrar',
  'Order To Dispatch',
  'Vakalatnama Pending',
  'Documents From OIC',
  'Reply Under Preparation',
  'Reply With Registrar',
  'Reply To File',
  'Reply Filed',
  'Hearing',
  'Decision Notesheet',
  'Decision With Registrar',
  'Appeal To Register',
  'Compliance Pending',
  'Closed',
];

const HEARING_REMARKS = [
  'Notice issued to respondents. Time granted to file reply.',
  'Reply taken on record. Rejoinder, if any, within two weeks.',
  'Advocate for petitioner sought time. Adjourned.',
  'Part heard. List for further arguments.',
  'Bench did not assemble. Next date given.',
  'Court directed the University to produce the service record.',
  'Arguments heard in part. Interim relief refused.',
];

interface Spec {
  id: string;
  /** Case type code, number, year. */
  t: string;
  n: string;
  y: number;
  ct?: string;
  b?: string;
  p: string[];
  r: string[];
  /** `Main subject|Sub-subject`. */
  s: string;
  st: CaseStage;
  /** Days since the petition was received. */
  age: number;
  adv?: string;
  oic?: string;
  /** Next hearing, days from today. */
  next?: number;
  /** Final order, days ago. */
  fin?: number;
  res?: 'In Favour' | 'Against';
  dec?: 'Appeal' | 'Comply';
  g?: string;
  link?: string;
  /** c = critical, f = formal party, d = filed by DAVV, s = State reply needed. */
  flags?: string;
  brief: string;
  ret?: string;
}

function seedCase(x: Spec): LegalCase {
  const rank = x.st === 'Returned to Staff' ? 0 : RANK.indexOf(x.st);
  const flags = x.flags ?? '';
  const filedByDavv = flags.includes('d');
  const critical = flags.includes('c');
  const at = (k: number) => dayOffset(Math.min(0, -x.age + k));
  const [subject, subSubject] = x.s.split('|');
  const history: HistoryEntry[] = [];
  const documents: CaseDoc[] = [];
  const log = (on: string, by: HistoryEntry['by'], action: string) =>
    history.push({ on, by, action });
  const tag = `${x.t}_${x.n}_${x.y}`;

  log(at(0), 'staff', 'Case entered and petition uploaded');
  documents.push({
    name: `Petition_${tag}.pdf`,
    kind: 'Petition',
    on: at(0),
    by: 'staff',
  });
  if (x.st === 'Returned to Staff')
    log(at(1), 'ar', 'Entry returned to Legal Cell Staff');
  if (rank >= 1)
    log(at(1), 'ar', 'Entry checked; notesheet sent for advocate and OIC');
  if (rank >= 2) log(at(3), 'registrar', 'Advocate and OIC named');
  if (rank >= 3) log(at(4), 'staff', 'Order prepared and sent for signature');
  if (rank >= 4) log(at(5), 'ar', 'Order signed');
  if (rank >= 5) log(at(6), 'registrar', 'Order signed');
  if (rank >= 6) {
    log(at(7), 'staff', 'Order, vakalatnama and petition copy sent');
    documents.push({
      name: `Signed_Order_${tag}.pdf`,
      kind: 'Appointment Order',
      on: at(7),
      by: 'staff',
    });
  }
  if (rank >= 7) {
    log(at(12), 'advocate', 'Vakalatnama filed');
    documents.push({
      name: `Vakalatnama_${tag}.pdf`,
      kind: 'Vakalatnama',
      on: at(12),
      by: 'advocate',
    });
  }
  if (!filedByDavv) {
    if (rank >= 8) log(at(16), 'department', 'Documents given to the advocate');
    if (rank >= 9 && critical)
      log(at(25), 'advocate', 'Reply sent for approval');
    if (rank >= 10 && critical) log(at(27), 'registrar', 'Reply approved');
    if (rank >= 11) {
      log(at(30), 'advocate', 'Reply filed with affidavit');
      documents.push({
        name: `Reply_${tag}.pdf`,
        kind: 'Reply',
        on: at(30),
        by: 'advocate',
      });
    }
    if (rank >= 12) log(at(31), 'staff', 'Reply filing confirmed');
  }

  const hearings: Hearing[] = [];
  const finalOrderDate = rank >= 13 ? dayOffset(-(x.fin ?? 20)) : undefined;
  if (rank >= 12) {
    const stop = rank >= 13 ? -(x.fin ?? 20) : 0;
    for (let k = -x.age + 45, i = 0; k < stop && i < 6; k += 38, i++) {
      hearings.push({
        date: dayOffset(k),
        remarks: HEARING_REMARKS[(i + x.n.length) % HEARING_REMARKS.length],
        nextDate: k + 38 < stop ? dayOffset(k + 38) : undefined,
      });
    }
  }
  const nextHearing = x.st === 'Hearing' ? dayOffset(x.next ?? 7) : undefined;
  if (hearings.length && nextHearing)
    hearings[hearings.length - 1].nextDate = nextHearing;

  if (rank >= 13 && finalOrderDate) {
    log(finalOrderDate, 'staff', `Final order uploaded: ${x.res ?? 'Against'}`);
    documents.push({
      name: `Final_Order_${tag}.pdf`,
      kind: 'Final Order',
      on: finalOrderDate,
      by: 'staff',
    });
    if (x.res !== 'In Favour') {
      if (rank >= 14) log(finalOrderDate, 'ar', 'Notesheet sent for decision');
      if (rank >= 15 && x.dec)
        log(finalOrderDate, 'registrar', `Decision: ${x.dec}`);
    }
    if (x.st === 'Closed') log(finalOrderDate, 'staff', 'Case closed');
  }

  return {
    id: x.id,
    court: x.ct ?? 'High Court',
    bench: x.b ?? 'Indore',
    caseType: x.t,
    number: x.n,
    year: x.y,
    petitioners: x.p,
    respondents: x.r,
    davvRespondentNo: filedByDavv
      ? '—'
      : String(
          Math.max(1, x.r.findIndex(r => r.startsWith('R0') && r <= 'R03') + 1)
        ),
    davvRole: flags.includes('f') ? 'Formal Party' : 'Main Party',
    filedByDavv,
    critical,
    stateReplyNeeded: flags.includes('s'),
    subject,
    subSubject,
    receivedOn: at(0),
    brief: x.brief,
    advocateId: rank >= 2 ? x.adv : undefined,
    oicId: rank >= 2 ? x.oic : undefined,
    orderDate: rank >= 6 ? at(6) : undefined,
    outwardNo:
      rank >= 6 ? `DAVV/Legal/${x.y}/${1000 + Number(x.id.slice(1)) * 7}` : '',
    sentToAdvocateOn: rank >= 6 ? at(7) : undefined,
    vakalatnamaFiledOn: rank >= 7 ? at(12) : undefined,
    replyFiledOn: !filedByDavv && rank >= 11 ? at(30) : undefined,
    hearings,
    nextHearing,
    finalOrderDate,
    result: rank >= 13 ? (x.res ?? 'Against') : undefined,
    decision: x.dec,
    complianceNote:
      x.st === 'Closed' && x.dec === 'Comply'
        ? 'Order complied with; compliance report sent to the Legal Cell.'
        : undefined,
    linkedCaseId: x.link,
    groupId: x.g,
    returnRemarks: x.ret,
    stage: x.st,
    documents,
    history,
  };
}

const DAVV = ['R01'];
const STATE_DAVV = ['R04', 'R05', 'R01'];
const PROMO = '67 teachers — Promotion under CAS (2024)';

const SPECS: Spec[] = [
  {
    id: 'C01',
    t: 'WP',
    n: '8313',
    y: 2024,
    p: ['P01'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Hearing',
    age: 640,
    adv: 'A01',
    oic: 'O01',
    next: 2,
    g: PROMO,
    flags: 'cs',
    brief:
      'Claim for promotion to Professor under the Career Advancement Scheme from the date of eligibility.',
  },
  {
    id: 'C02',
    t: 'WP',
    n: '8314',
    y: 2024,
    p: ['P02'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Hearing',
    age: 638,
    adv: 'A01',
    oic: 'O01',
    next: 2,
    g: PROMO,
    flags: 's',
    brief: 'Same issue as WP 8313/2024 — promotion under CAS.',
  },
  {
    id: 'C03',
    t: 'WP',
    n: '8320',
    y: 2024,
    p: ['P03'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Hearing',
    age: 630,
    adv: 'A02',
    oic: 'O01',
    next: 9,
    g: PROMO,
    flags: 's',
    brief: 'Same issue as WP 8313/2024 — promotion under CAS.',
  },
  {
    id: 'C04',
    t: 'WP',
    n: '8321',
    y: 2024,
    p: ['P04'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Reply Under Preparation',
    age: 24,
    adv: 'A02',
    oic: 'O01',
    g: PROMO,
    brief: 'Same issue as WP 8313/2024 — promotion under CAS.',
  },
  {
    id: 'C05',
    t: 'WP',
    n: '8377',
    y: 2024,
    p: ['P05'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Closed',
    age: 620,
    adv: 'A01',
    oic: 'O01',
    fin: 95,
    res: 'In Favour',
    g: PROMO,
    brief:
      'Promotion under CAS. Petition dismissed as the petitioner had not completed the qualifying service.',
  },
  {
    id: 'C06',
    t: 'CONC',
    n: '1245',
    y: 2026,
    p: ['P08'],
    r: ['R01', 'R02'],
    s: 'Service (Non-Teaching)|Arrears',
    st: 'Hearing',
    age: 150,
    adv: 'A01',
    oic: 'O04',
    next: 1,
    flags: 'c',
    link: 'C40',
    brief:
      'Contempt for non-payment of arrears ordered in WP 3320/2024. Compliance report to be kept ready.',
  },
  {
    id: 'C07',
    t: 'CONC',
    n: '2210',
    y: 2026,
    p: ['P09'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Regularisation',
    st: 'Vakalatnama Pending',
    age: 18,
    adv: 'A02',
    oic: 'O01',
    flags: 'c',
    brief: 'Contempt alleging that the regularisation order was not followed.',
  },
  {
    id: 'C08',
    t: 'WP',
    n: '15672',
    y: 2026,
    p: ['P21', 'P22', 'P23', 'P15', 'P16', 'P17'],
    r: ['R01', 'R03'],
    s: 'Examination|Result declaration',
    st: 'Entered',
    age: 1,
    brief:
      'Six B.Pharm. students seek declaration of the withheld VI semester result.',
  },
  {
    id: 'C09',
    t: 'WP',
    n: '15810',
    y: 2026,
    p: ['P15'],
    r: ['R01', 'R03'],
    s: 'Examination|Fewer marks',
    st: 'Nomination Pending',
    age: 3,
    brief: 'Revaluation sought; petitioner claims fewer marks in two papers.',
  },
  {
    id: 'C10',
    t: 'WP',
    n: '16002',
    y: 2026,
    p: ['P16'],
    r: ['R01', 'R03'],
    s: 'Examination|Permission to sit in exam',
    st: 'Order To Prepare',
    age: 5,
    adv: 'A03',
    oic: 'O02',
    brief: 'Permission to appear in the examination despite short attendance.',
  },
  {
    id: 'C11',
    t: 'WP',
    n: '16144',
    y: 2026,
    p: ['P17'],
    r: ['R01', 'R03'],
    s: 'Examination|Marksheet',
    st: 'Order With AR',
    age: 6,
    adv: 'A05',
    oic: 'O02',
    brief: 'Issue of corrected marksheet for M.Sc. Previous.',
  },
  {
    id: 'C12',
    t: 'WP',
    n: '16250',
    y: 2026,
    p: ['P18'],
    r: ['R01'],
    s: 'Examination|Change of name',
    st: 'Order With Registrar',
    age: 7,
    adv: 'A16',
    oic: 'O02',
    brief: 'Change of name in degree and marksheets after marriage.',
  },
  {
    id: 'C13',
    t: 'WP',
    n: '16391',
    y: 2026,
    p: ['P24'],
    r: ['R04', 'R01'],
    s: 'College|Affiliation',
    st: 'Order To Dispatch',
    age: 8,
    adv: 'A04',
    oic: 'O07',
    flags: 's',
    brief: 'Challenge to refusal of affiliation for a new B.Com. section.',
  },
  {
    id: 'C14',
    t: 'WP',
    n: '14980',
    y: 2026,
    p: ['P19'],
    r: ['R01'],
    s: 'Fee|Fee refund',
    st: 'Vakalatnama Pending',
    age: 10,
    adv: 'A14',
    oic: 'O04',
    brief: 'Refund of fee after withdrawal of admission.',
  },
  {
    id: 'C15',
    t: 'WP',
    n: '14011',
    y: 2026,
    p: ['P10'],
    r: STATE_DAVV,
    s: 'Service (Non-Teaching)|Regularisation',
    st: 'Documents From OIC',
    age: 15,
    adv: 'A02',
    oic: 'O01',
    flags: 's',
    brief: 'Regularisation of a daily-wage employee working since 2009.',
  },
  {
    id: 'C16',
    t: 'WP',
    n: '13377',
    y: 2026,
    p: ['P11'],
    r: STATE_DAVV,
    s: 'Service (Non-Teaching)|Arrears',
    st: 'Reply Under Preparation',
    age: 22,
    adv: 'A01',
    oic: 'O04',
    flags: 's',
    brief: 'Arrears of 6th pay revision with interest.',
  },
  {
    id: 'C17',
    t: 'WP',
    n: '12804',
    y: 2026,
    p: ['P06'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|7th Pay',
    st: 'Reply With Registrar',
    age: 30,
    adv: 'A02',
    oic: 'O01',
    flags: 'cs',
    brief:
      '7th pay benefit to self-finance teachers. Critical: the stand affects many pending cases.',
  },
  {
    id: 'C18',
    t: 'WP',
    n: '12051',
    y: 2026,
    p: ['P12'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Promotion',
    st: 'Reply To File',
    age: 34,
    adv: 'A01',
    oic: 'O01',
    flags: 'c',
    brief: 'Promotion to Section Officer superseding the seniority list.',
  },
  {
    id: 'C19',
    t: 'WP',
    n: '11790',
    y: 2026,
    p: ['P20'],
    r: ['R01', 'R03'],
    s: 'Examination|Result declaration',
    st: 'Reply Filed',
    age: 36,
    adv: 'A03',
    oic: 'O02',
    brief: 'Result withheld for want of the migration certificate.',
  },
  {
    id: 'C21',
    t: 'WP',
    n: '4410',
    y: 2023,
    p: ['P07'],
    r: DAVV,
    s: 'Service (Teaching)|Arrears',
    st: 'Closed',
    age: 1050,
    adv: 'A02',
    oic: 'O01',
    fin: 210,
    res: 'Against',
    dec: 'Appeal',
    brief:
      'Arrears of the higher pay scale allowed by the Single Bench. DAVV decided to appeal.',
  },
  {
    id: 'C20',
    t: 'WA',
    n: '512',
    y: 2026,
    p: ['R01'],
    r: ['P07'],
    s: 'Service (Teaching)|Arrears',
    st: 'Hearing',
    age: 190,
    adv: 'A09',
    oic: 'O01',
    next: 12,
    flags: 'dc',
    link: 'C21',
    brief:
      'Writ appeal by DAVV against the order in WP 4410/2023. The other side files the reply.',
  },
  {
    id: 'C22',
    t: 'WP',
    n: '21034',
    y: 2025,
    b: 'Jabalpur',
    p: ['P25'],
    r: ['R07', 'R01'],
    s: 'College|Affiliation',
    st: 'Hearing',
    age: 390,
    adv: 'A11',
    oic: 'O07',
    next: 14,
    flags: 'f',
    brief:
      'Dispute between the college and the Bar Council of India on intake. DAVV is a formal party.',
  },
  {
    id: 'C23',
    t: 'WP',
    n: '9981',
    y: 2025,
    b: 'Gwalior',
    p: ['P26'],
    r: ['P27', 'R01'],
    s: 'College|Principal dispute',
    st: 'Hearing',
    age: 460,
    adv: 'A12',
    oic: 'O07',
    next: 5,
    flags: 'f',
    brief:
      'Principal challenges removal by the managing committee. DAVV waits for the college reply.',
  },
  {
    id: 'C24',
    t: 'SLP',
    n: '4521',
    y: 2022,
    ct: 'Supreme Court',
    b: 'New Delhi',
    p: ['R01'],
    r: ['P24'],
    s: 'College|Affiliation',
    st: 'Closed',
    age: 1500,
    adv: 'A10',
    oic: 'O07',
    fin: 400,
    res: 'In Favour',
    flags: 'd',
    brief: 'SLP by DAVV against the High Court order on affiliation fee.',
  },
  {
    id: 'C25',
    t: 'SLP',
    n: '10933',
    y: 2021,
    ct: 'Supreme Court',
    b: 'New Delhi',
    p: ['P03'],
    r: DAVV,
    s: 'Service (Teaching)|Regularisation',
    st: 'Closed',
    age: 1900,
    adv: 'A10',
    oic: 'O01',
    fin: 600,
    res: 'Against',
    dec: 'Comply',
    brief: 'Regularisation of contract teachers. Order complied with.',
  },
  {
    id: 'C26',
    t: 'RCS',
    n: '344',
    y: 2025,
    ct: 'District Court',
    p: ['P28'],
    r: DAVV,
    s: 'Other|Contract',
    st: 'Hearing',
    age: 420,
    adv: 'A07',
    oic: 'O05',
    next: 20,
    brief:
      'Recovery suit for the balance bill of the Takshashila hostel block.',
  },
  {
    id: 'C27',
    t: 'CRL',
    n: '221',
    y: 2026,
    ct: 'District Court',
    p: ['R01'],
    r: ['P30'],
    s: 'Examination|Marksheet',
    st: 'Hearing',
    age: 200,
    adv: 'A07',
    oic: 'O02',
    next: 27,
    flags: 'd',
    brief: 'Complaint by DAVV in a forged marksheet matter.',
  },
  {
    id: 'C28',
    t: 'LG',
    n: '12',
    y: 2025,
    ct: 'Labour Court',
    p: ['P13'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Gratuity',
    st: 'Hearing',
    age: 500,
    adv: 'A06',
    oic: 'O04',
    next: 6,
    brief: 'Gratuity claim by the widow of a retired peon.',
  },
  {
    id: 'C29',
    t: 'LG',
    n: '15',
    y: 2026,
    ct: 'Labour Court',
    p: ['P14'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Gratuity',
    st: 'Reply Under Preparation',
    age: 28,
    adv: 'A06',
    oic: 'O04',
    brief: 'Gratuity with interest claimed by the legal heirs.',
  },
  {
    id: 'C30',
    t: 'L',
    n: '7',
    y: 2024,
    ct: 'Labour Court',
    p: ['P09'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Regularisation',
    st: 'Hearing',
    age: 800,
    adv: 'A06',
    oic: 'O01',
    next: -3,
    brief:
      'Reinstatement with back wages. Next date not yet received from the advocate.',
  },
  {
    id: 'C31',
    t: 'L',
    n: '9',
    y: 2026,
    ct: 'Labour Court',
    p: ['P12'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Promotion',
    st: 'Entered',
    age: 2,
    brief: 'Claim for the higher grade on completing 20 years of service.',
  },
  {
    id: 'C32',
    t: 'PF',
    n: '88',
    y: 2025,
    ct: 'Tribunal',
    p: ['P29'],
    r: DAVV,
    s: 'Other|Provident Fund',
    st: 'Hearing',
    age: 330,
    adv: 'A13',
    oic: 'O04',
    next: 16,
    brief: 'PF dues assessed for contract staff for 2018–2021.',
  },
  {
    id: 'C33',
    t: 'GST',
    n: '41',
    y: 2026,
    ct: 'Tribunal',
    b: 'Bhopal',
    p: ['R01'],
    r: ['R08'],
    s: 'Other|GST',
    st: 'Nomination Pending',
    age: 4,
    flags: 'd',
    brief: 'Appeal by DAVV against GST demand on affiliation fee.',
  },
  {
    id: 'C34',
    t: 'CAVEAT',
    n: '3301',
    y: 2026,
    p: ['R01'],
    r: ['P24'],
    s: 'Other|Recruitment',
    st: 'Order To Prepare',
    age: 5,
    adv: 'A16',
    oic: 'O08',
    flags: 'd',
    brief:
      'Caveat after the recruitment advertisement, so that no stay is given without hearing DAVV.',
  },
  {
    id: 'C35',
    t: 'FA',
    n: '230',
    y: 2025,
    p: ['P28'],
    r: DAVV,
    s: 'Other|Contract',
    st: 'Hearing',
    age: 300,
    adv: 'A04',
    oic: 'O05',
    next: 23,
    brief: 'First appeal against the dismissal of the contractor’s suit.',
  },
  {
    id: 'C36',
    t: 'WP',
    n: '7001',
    y: 2025,
    p: ['P11'],
    r: DAVV,
    s: 'Service (Non-Teaching)|5th / 6th Pay',
    st: 'Decision Notesheet',
    age: 520,
    adv: 'A01',
    oic: 'O04',
    fin: 4,
    res: 'Against',
    brief:
      'Court directed payment of the 6th pay difference within three months.',
  },
  {
    id: 'C37',
    t: 'WP',
    n: '6120',
    y: 2025,
    p: ['P06'],
    r: DAVV,
    s: 'Service (Teaching)|Career Advancement',
    st: 'Decision With Registrar',
    age: 560,
    adv: 'A02',
    oic: 'O01',
    fin: 8,
    res: 'Against',
    flags: 'c',
    brief: 'CAS benefit ordered from the date of eligibility.',
  },
  {
    id: 'C38',
    t: 'WP',
    n: '5533',
    y: 2025,
    p: ['P02'],
    r: DAVV,
    s: 'Service (Teaching)|Arrears',
    st: 'Appeal To Register',
    age: 600,
    adv: 'A02',
    oic: 'O01',
    fin: 12,
    res: 'Against',
    dec: 'Appeal',
    brief: 'Arrears with 9% interest ordered. Registrar decided to appeal.',
  },
  {
    id: 'C39',
    t: 'WP',
    n: '5012',
    y: 2025,
    p: ['P10'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Regularisation',
    st: 'Compliance Pending',
    age: 610,
    adv: 'A01',
    oic: 'O01',
    fin: 15,
    res: 'Against',
    dec: 'Comply',
    brief:
      'Court directed that the employee be allowed to join within 30 days.',
  },
  {
    id: 'C40',
    t: 'WP',
    n: '3320',
    y: 2024,
    p: ['P08'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Arrears',
    st: 'Closed',
    age: 900,
    adv: 'A01',
    oic: 'O04',
    fin: 240,
    res: 'Against',
    dec: 'Comply',
    brief: 'Arrears of pay fixation ordered.',
  },
  {
    id: 'C41',
    t: 'WP',
    n: '2987',
    y: 2024,
    p: ['P20'],
    r: ['R01', 'R03'],
    s: 'Examination|Fewer marks',
    st: 'Closed',
    age: 880,
    adv: 'A03',
    oic: 'O02',
    fin: 30,
    res: 'In Favour',
    brief: 'Revaluation claim dismissed; ordinance does not provide for it.',
  },
  {
    id: 'C42',
    t: 'WP',
    n: '1203',
    y: 2019,
    p: ['P03'],
    r: DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Closed',
    age: 2700,
    adv: 'A02',
    oic: 'O01',
    fin: 1400,
    res: 'In Favour',
    brief: 'Old matter: promotion claim dismissed.',
  },
  {
    id: 'C43',
    t: 'WP',
    n: '765',
    y: 2008,
    p: ['P14'],
    r: DAVV,
    s: 'Service (Non-Teaching)|Gratuity',
    st: 'Closed',
    age: 6600,
    adv: 'A04',
    oic: 'O04',
    fin: 5200,
    res: 'Against',
    dec: 'Comply',
    brief: 'Oldest matter on record (2007-08): gratuity paid as directed.',
  },
  {
    id: 'C44',
    t: 'WP',
    n: '17001',
    y: 2026,
    p: ['P19'],
    r: ['R01'],
    s: 'Fee|Fee fixation',
    st: 'Returned to Staff',
    age: 3,
    brief: 'Challenge to the fee fixed for the MBA (Executive) course.',
    ret: 'Respondent no. of DAVV not matching the petition. Please add the State as respondent no. 1 and upload a clear copy.',
  },
  {
    id: 'C45',
    t: 'WP',
    n: '10422',
    y: 2026,
    p: ['P05'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Regularisation',
    st: 'Hearing',
    age: 110,
    adv: 'A16',
    oic: 'O01',
    next: 4,
    flags: 's',
    brief: 'Regularisation of guest faculty engaged under self-finance.',
  },
  {
    id: 'C46',
    t: 'WA',
    n: '688',
    y: 2025,
    p: ['P05'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Hearing',
    age: 80,
    adv: 'A01',
    oic: 'O01',
    next: 30,
    link: 'C05',
    g: PROMO,
    brief: 'Appeal by the teacher against the dismissal of WP 8377/2024.',
  },
  {
    id: 'C47',
    t: 'WP',
    n: '9050',
    y: 2025,
    p: ['P18'],
    r: ['R01', 'R03'],
    s: 'Examination|Permission to sit in exam',
    st: 'Closed',
    age: 470,
    adv: 'A03',
    oic: 'O02',
    fin: 45,
    res: 'In Favour',
    brief: 'Petition dismissed as infructuous after the examination.',
  },
  {
    id: 'C48',
    t: 'WP',
    n: '8390',
    y: 2024,
    p: ['P06'],
    r: STATE_DAVV,
    s: 'Service (Teaching)|Promotion',
    st: 'Closed',
    age: 615,
    adv: 'A01',
    oic: 'O01',
    fin: 60,
    res: 'In Favour',
    g: PROMO,
    brief:
      'Same issue as WP 8377/2024 — dismissed on the same ground. Similar-case rate applies to the bill.',
  },
];

export const SEED_CASES: LegalCase[] = SPECS.map(seedCase);

// ---------- State replies ----------

const STATE_RANK: StateStage[] = [
  'Letter Entered',
  'Coordinator Order With Registrar',
  'With Coordinator',
  'Marking Pending',
  'Reply To Put Up',
  'Reply With Registrar',
  'To File',
  'Filed',
];

const GOV_ADVOCATES = [
  'Shri Anand Soni, Govt. Advocate',
  'Smt. Bhavna Dave, Dy. Govt. Advocate',
  'Shri Kuldeep Bhargav, Govt. Advocate',
];

function seedState(
  i: number,
  caseId: string,
  stage: StateStage,
  age: number
): StateReply {
  const rank = STATE_RANK.indexOf(stage);
  const c = SEED_CASES.find(x => x.id === caseId)!;
  const at = (k: number) => dayOffset(Math.min(0, -age + k));
  const history: HistoryEntry[] = [
    { on: at(0), by: 'staff', action: "State's letter entered" },
  ];
  if (rank >= 1)
    history.push({ on: at(1), by: 'ar', action: 'Coordinator order prepared' });
  if (rank >= 2)
    history.push({
      on: at(2),
      by: 'registrar',
      action: 'Coordinator order signed',
    });
  if (rank >= 3)
    history.push({
      on: at(3),
      by: 'department',
      action: 'OIC took charge as Coordinator',
    });
  if (rank >= 4)
    history.push({
      on: at(6),
      by: 'staff',
      action: 'Marked to Government Advocate',
    });
  if (rank >= 5)
    history.push({
      on: at(8),
      by: 'ar',
      action: "DAVV's reply put up as the State's reply",
    });
  if (rank >= 6)
    history.push({
      on: at(9),
      by: 'registrar',
      action: 'State reply signed',
    });
  if (rank >= 7)
    history.push({ on: at(12), by: 'staff', action: 'State reply filed' });
  return {
    id: `SR${String(i).padStart(2, '0')}`,
    letterNo: `F-${21 + i}/${300 + i * 13}/2026/38-${(i % 3) + 1}`,
    letterDate: at(-4),
    receivedOn: at(0),
    caseId,
    subject: `${c.subject} (${c.subSubject})`,
    coordinatorId: rank >= 1 ? c.oicId : undefined,
    govAdvocate: rank >= 4 ? GOV_ADVOCATES[i % 3] : undefined,
    markedOn: rank >= 4 ? at(6) : undefined,
    replyFiledOn: rank >= 7 ? at(12) : undefined,
    stage,
    history,
  };
}

export const SEED_STATE_REPLIES: StateReply[] = [
  seedState(1, 'C01', 'Filed', 400),
  seedState(2, 'C02', 'Filed', 380),
  seedState(3, 'C03', 'To File', 20),
  seedState(4, 'C45', 'Reply With Registrar', 14),
  seedState(5, 'C16', 'Reply To Put Up', 11),
  seedState(6, 'C17', 'Marking Pending', 8),
  seedState(7, 'C15', 'With Coordinator', 5),
  seedState(8, 'C46', 'Coordinator Order With Registrar', 3),
  seedState(9, 'C48', 'Filed', 300),
  seedState(10, 'C04', 'Letter Entered', 1),
];

// ---------- Legal opinions ----------

const OPINION_RANK: OpinionStage[] = [
  'Requested',
  'Advocate To Suggest',
  'Advocate To Confirm',
  'File To Send',
  'With Advocate',
  'Opinion Given',
  'To Forward',
  'With Department',
  'Closed',
];

function seedOpinion(
  i: number,
  subject: string,
  kind: Opinion['kind'],
  department: string,
  stage: OpinionStage,
  age: number,
  advocateId: string,
  details: string,
  relatedCaseId?: string
): Opinion {
  const rank = stage === 'Rejected' ? 0 : OPINION_RANK.indexOf(stage);
  const at = (k: number) => dayOffset(Math.min(0, -age + k));
  const history: HistoryEntry[] = [
    {
      on: at(0),
      by: 'department',
      action: 'Request sent with notesheet and papers',
    },
  ];
  if (stage === 'Rejected')
    history.push({
      on: at(1),
      by: 'registrar',
      action: 'Request not approved',
      remarks: 'Matter can be decided under the existing ordinance.',
    });
  if (rank >= 1)
    history.push({
      on: at(1),
      by: 'registrar',
      action: 'Approved taking an opinion',
    });
  if (rank >= 2)
    history.push({ on: at(2), by: 'ar', action: 'Advocate suggested' });
  if (rank >= 3)
    history.push({ on: at(3), by: 'registrar', action: 'Advocate named' });
  if (rank >= 4)
    history.push({ on: at(4), by: 'staff', action: 'File sent to advocate' });
  if (rank >= 5)
    history.push({ on: at(12), by: 'advocate', action: 'Opinion given' });
  if (rank >= 6)
    history.push({
      on: at(13),
      by: 'staff',
      action: 'Opinion uploaded; received date entered',
    });
  if (rank >= 7)
    history.push({
      on: at(14),
      by: 'ar',
      action: 'Opinion sent to the department',
    });
  if (rank >= 8)
    history.push({ on: at(20), by: 'department', action: 'Action taken' });
  return {
    id: `OP${String(i).padStart(2, '0')}`,
    serial: `LO-${i}/2026`,
    subject,
    kind,
    department,
    requestedBy:
      SEED_OFFICERS.find(o => o.department === department)?.name ?? department,
    requestedOn: at(0),
    details,
    relatedCaseId,
    suggestedAdvocateId: rank >= 2 ? advocateId : undefined,
    advocateId: rank >= 3 ? advocateId : undefined,
    sentOn: rank >= 4 ? at(4) : undefined,
    receivedOn: rank >= 6 ? at(13) : undefined,
    opinionText:
      rank >= 5
        ? 'On a reading of the statute, ordinance and the papers sent, the University may proceed as proposed, subject to a speaking order and an opportunity of hearing to the person concerned.'
        : undefined,
    actionTaken:
      rank >= 8 ? 'Order issued as per the opinion; file closed.' : undefined,
    stage,
    documents:
      rank >= 6
        ? [
            {
              name: `Opinion_LO-${i}_2026.pdf`,
              kind: 'Opinion',
              on: at(13),
              by: 'staff',
            },
          ]
        : [],
    history,
  };
}

export const SEED_OPINIONS: Opinion[] = [
  seedOpinion(
    1,
    'Suspension of Shri Mukesh Goyal, Assistant Grade-III',
    'Opinion',
    'Establishment',
    'Closed',
    160,
    'A01',
    'Employee remained in judicial custody for more than 48 hours. Whether deemed suspension applies.'
  ),
  seedOpinion(
    2,
    'MoU with State Bank of India for fee collection',
    'Agreement',
    'Finance',
    'Closed',
    130,
    'A04',
    'Vetting of the draft agreement for the online fee gateway.'
  ),
  seedOpinion(
    3,
    'Increment to Dr. Kavita Chouhan during pending case',
    'Opinion',
    'Establishment',
    'With Department',
    40,
    'A02',
    'Whether the annual increment can be released while WP 12804/2026 is pending.',
    'C17'
  ),
  seedOpinion(
    4,
    'Leased line agreement with BSNL',
    'Agreement',
    'Development',
    'To Forward',
    30,
    'A04',
    'Checking of the penalty and termination clauses in the BSNL agreement.'
  ),
  seedOpinion(
    5,
    'Cancellation of degree obtained on forged marksheet',
    'Opinion',
    'Examination',
    'Opinion Given',
    22,
    'A03',
    'Procedure to cancel a degree awarded in 2019 on a forged qualifying marksheet.'
  ),
  seedOpinion(
    6,
    'Recovery of excess payment from a retired employee',
    'Opinion',
    'Finance',
    'With Advocate',
    12,
    'A01',
    'Whether excess pay of ₹2,14,000 can be recovered after retirement.'
  ),
  seedOpinion(
    7,
    'Canteen licence agreement — Takshashila Campus',
    'Agreement',
    'Development',
    'With Advocate',
    9,
    'A16',
    'Draft licence deed for the campus canteen for three years.'
  ),
  seedOpinion(
    8,
    'Withdrawal of affiliation of a non-functional college',
    'Opinion',
    'College Development Council',
    'File To Send',
    7,
    'A04',
    'College has not admitted students for three sessions.'
  ),
  seedOpinion(
    9,
    'Compassionate appointment to the son of late Shri Babulal Verma',
    'Opinion',
    'Establishment',
    'Advocate To Confirm',
    5,
    'A02',
    'Claim made eight years after the death of the employee.',
    'C29'
  ),
  seedOpinion(
    10,
    'Hostel mess contract — termination for poor quality',
    'Agreement',
    'Student Welfare',
    'Advocate To Suggest',
    4,
    'A05',
    'Whether the contract can be ended before its term without notice pay.'
  ),
  seedOpinion(
    11,
    'Grace marks policy for NEP batch',
    'Opinion',
    'Examination',
    'Requested',
    2,
    'A03',
    'Whether grace marks can be given by a notification without amending the ordinance.'
  ),
  seedOpinion(
    12,
    'Appointment on a post reserved by roster',
    'Opinion',
    'Administration',
    'Requested',
    1,
    'A01',
    'Roster point dispute raised by an applicant before the interview.'
  ),
  seedOpinion(
    13,
    'Change of date of birth in service book',
    'Opinion',
    'Establishment',
    'Rejected',
    60,
    'A02',
    'Request made by an employee two years before retirement.'
  ),
  seedOpinion(
    14,
    'Software licence agreement for the examination system',
    'Agreement',
    'Examination',
    'With Department',
    35,
    'A16',
    'Vetting of indemnity and data ownership clauses.'
  ),
];

// ---------- Bills ----------

const BILL_RANK: BillStage[] = [
  'With OIC',
  'With Legal Cell',
  'With AR',
  'With Audit',
  'Voucher With AR',
  'With Accounts',
  'Paid',
];

function seedBill(
  i: number,
  ref: { caseId?: string; opinionId?: string },
  advocateId: string,
  stage: BillStage,
  age: number,
  rateId: string,
  similar = false,
  objection?: string
): Bill {
  const rank = BILL_RANK.indexOf(stage);
  const rate = SEED_RATES.find(r => r.id === rateId)!;
  const at = (k: number) => dayOffset(Math.min(0, -age + k));
  const kind = ref.caseId ? 'Case' : 'Opinion';
  const checked = rank >= 2;
  const amounts = checked
    ? billAmounts(rate.fee, rate.expenses, similar)
    : { fee: 0, expenses: 0, gross: 0, tds: 0, net: 0 };
  const history: HistoryEntry[] = [
    { on: at(0), by: 'advocate', action: 'Bill submitted' },
  ];
  if (kind === 'Case' && rank >= 1)
    history.push({
      on: at(2),
      by: 'department',
      action: 'Case confirmed as over; bill signed and sealed',
    });
  if (objection)
    history.push({
      on: at(8),
      by: 'accounts',
      action: 'Returned with audit objection',
      remarks: objection,
    });
  if (rank >= 2)
    history.push({
      on: at(4),
      by: 'staff',
      action: 'Rate checked; TDS applied',
    });
  if (rank >= 3)
    history.push({
      on: at(5),
      by: 'ar',
      action: 'Notesheet and bill summary sent to Audit',
    });
  if (rank >= 4)
    history.push({ on: at(9), by: 'accounts', action: 'Bill audited' });
  if (rank >= 5)
    history.push({ on: at(10), by: 'ar', action: 'Voucher signed' });
  if (rank >= 6)
    history.push({ on: at(14), by: 'accounts', action: 'Payment made' });
  return {
    id: `B${String(i).padStart(2, '0')}`,
    billNo: `${advocateId}/2026/${String(10 + i * 3).padStart(3, '0')}`,
    billDate: at(-1),
    advocateId,
    kind,
    ...ref,
    claimed: rate.fee + rate.expenses,
    rateId: checked ? rateId : undefined,
    similar: checked && similar,
    ...amounts,
    voucherNo: rank >= 4 ? `LV/2026/${String(200 + i)}` : undefined,
    utr: rank >= 6 ? `SBIN${String(626000000 + i * 7919)}` : undefined,
    paidOn: rank >= 6 ? at(14) : undefined,
    objection,
    stage,
    history,
  };
}

export const SEED_BILLS: Bill[] = [
  seedBill(1, { caseId: 'C05' }, 'A01', 'Paid', 80, 'RT07'),
  seedBill(2, { caseId: 'C42' }, 'A02', 'Paid', 1300, 'RT07'),
  seedBill(3, { caseId: 'C40' }, 'A01', 'With Accounts', 30, 'RT07'),
  seedBill(4, { caseId: 'C24' }, 'A10', 'Voucher With AR', 25, 'RT03'),
  seedBill(5, { caseId: 'C25' }, 'A10', 'With Audit', 18, 'RT02'),
  seedBill(6, { caseId: 'C43' }, 'A04', 'With AR', 12, 'RT07'),
  seedBill(7, { caseId: 'C48' }, 'A01', 'With Legal Cell', 6, 'RT07', true),
  seedBill(8, { caseId: 'C47' }, 'A03', 'With OIC', 3, 'RT07'),
  seedBill(9, { opinionId: 'OP01' }, 'A01', 'Paid', 140, 'RT08'),
  seedBill(10, { opinionId: 'OP02' }, 'A04', 'With AR', 10, 'RT08'),
  seedBill(11, { opinionId: 'OP03' }, 'A02', 'With Legal Cell', 5, 'RT08'),
  seedBill(
    12,
    { opinionId: 'OP14' },
    'A16',
    'With Legal Cell',
    20,
    'RT08',
    false,
    'PAN copy and cancelled cheque not attached with the bill.'
  ),
];
