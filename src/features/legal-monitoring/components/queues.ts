import { useLegalStore } from '../store';
import type { Role } from '../types';
import { lmUrls } from '../urls';
import { todayIso } from '../utils';
import {
  useBillRows,
  useCaseRows,
  useOpinionRows,
  useStateRows,
  type BillRow,
  type CaseRow,
  type OpinionRow,
  type StateRow,
} from './hooks';

export interface Queue {
  label: string;
  hint: string;
  count: number;
  to: string;
  icon: string;
}

/** A hearing date that has passed (or was never given) needs updating. */
export const needsDate = (c: CaseRow) =>
  c.stage === 'Hearing' && (!c.nextHearing || c.nextHearing < todayIso());

export const vakalatnamaOverdue = (c: CaseRow) => (c.vakalatnamaDays ?? 0) > 7;

/**
 * Records a login may see. Legal Cell, Registrar and Accounts see all;
 * an OIC sees only their own; an advocate never sees another advocate's.
 */
export function useScopedRows(role: Role) {
  const officerId = useLegalStore(s => s.currentOfficerId);
  const advocateId = useLegalStore(s => s.currentAdvocateId);
  const officer = useLegalStore(s => s.officers).find(o => o.id === officerId);
  const cases = useCaseRows();
  const states = useStateRows();
  const opinions = useOpinionRows();
  const bills = useBillRows();

  if (role === 'department')
    return {
      officer,
      cases: cases.filter(c => c.oicId === officerId),
      states: states.filter(s => s.coordinatorId === officerId),
      opinions: opinions.filter(o => o.department === officer?.department),
      bills: bills.filter(b => b.oicId === officerId),
    };
  if (role === 'advocate')
    return {
      officer,
      cases: cases.filter(
        c =>
          c.advocateId === advocateId &&
          // The advocate sees a case only once the order is sent.
          !!c.sentToAdvocateOn
      ),
      states: [] as StateRow[],
      opinions: opinions.filter(o => o.advocateId === advocateId && !!o.sentOn),
      bills: bills.filter(b => b.advocateId === advocateId),
    };
  return { officer, cases, states, opinions, bills };
}

const count = <T extends { stage: string }>(rows: T[], ...stages: string[]) =>
  rows.filter(r => stages.includes(r.stage)).length;

export function useQueues(role: Role): Queue[] {
  const { cases, states, opinions, bills } = useScopedRows(role);
  const c = (...s: string[]) => count<CaseRow>(cases, ...s);
  const st = (...s: string[]) => count<StateRow>(states, ...s);
  const op = (...s: string[]) => count<OpinionRow>(opinions, ...s);
  const bl = (...s: string[]) => count<BillRow>(bills, ...s);

  switch (role) {
    case 'staff':
      return [
        {
          label: 'Entries returned by Assistant Registrar',
          hint: 'Correct and submit again',
          count: c('Returned to Staff'),
          to: lmUrls.staff.cases,
          icon: 'undo',
        },
        {
          label: 'Orders to prepare',
          hint: 'Advocate and OIC named by the Registrar',
          count: c('Order To Prepare'),
          to: lmUrls.staff.orders,
          icon: 'file-edit',
        },
        {
          label: 'Signed orders to send',
          hint: 'Add outward no. and send to the advocate',
          count: c('Order To Dispatch'),
          to: lmUrls.staff.orders,
          icon: 'send',
        },
        {
          label: 'Vakalatnama not filed in 7 days',
          hint: 'Follow up with the advocate',
          count: cases.filter(vakalatnamaOverdue).length,
          to: lmUrls.staff.followUp,
          icon: 'exclamation-triangle',
        },
        {
          label: 'Reply filings to confirm',
          hint: 'Advocate has filed the reply',
          count: c('Reply Filed'),
          to: lmUrls.staff.followUp,
          icon: 'check-square',
        },
        {
          label: 'Hearing dates to update',
          hint: 'Date passed or not yet received',
          count: cases.filter(needsDate).length,
          to: lmUrls.staff.hearings,
          icon: 'calendar',
        },
        {
          label: 'Appeals to register',
          hint: 'Registrar decided to appeal',
          count: c('Appeal To Register'),
          to: lmUrls.staff.cases,
          icon: 'reply',
        },
        {
          label: 'State reply: entries pending',
          hint: 'Govt. Advocate marking / filed date',
          count: st('Marking Pending', 'To File'),
          to: lmUrls.staff.stateReply,
          icon: 'building',
        },
        {
          label: 'Legal opinion files',
          hint: 'To send / opinion to upload',
          count: op('File To Send', 'Opinion Given'),
          to: lmUrls.staff.opinions,
          icon: 'comments',
        },
        {
          label: 'Bills to check',
          hint: 'Check the rate; TDS is applied',
          count: bl('With Legal Cell'),
          to: lmUrls.staff.bills,
          icon: 'wallet',
        },
      ];
    case 'ar':
      return [
        {
          label: 'New case entries to check',
          hint: 'Check and send the notesheet',
          count: c('Entered'),
          to: lmUrls.ar.cases,
          icon: 'verified',
        },
        {
          label: 'Orders to sign',
          hint: 'Then goes to the Registrar',
          count: c('Order With AR'),
          to: lmUrls.ar.cases,
          icon: 'pencil',
        },
        {
          label: 'Final orders against DAVV',
          hint: 'Send notesheet for appeal / comply',
          count: c('Decision Notesheet'),
          to: lmUrls.ar.cases,
          icon: 'file-export',
        },
        {
          label: 'State reply work',
          hint: 'Coordinator order / put up the reply',
          count: st('Letter Entered', 'Reply To Put Up'),
          to: lmUrls.ar.stateReply,
          icon: 'building',
        },
        {
          label: 'Legal opinion work',
          hint: 'Suggest advocate / send to department',
          count: op('Advocate To Suggest', 'To Forward'),
          to: lmUrls.ar.opinions,
          icon: 'comments',
        },
        {
          label: 'Bills and vouchers',
          hint: 'Send to Audit / sign the voucher',
          count: bl('With AR', 'Voucher With AR'),
          to: lmUrls.ar.bills,
          icon: 'wallet',
        },
      ];
    case 'registrar':
      return [
        {
          label: 'Name the advocate and OIC',
          hint: 'Notesheets from the Assistant Registrar',
          count: c('Nomination Pending'),
          to: lmUrls.registrar.cases,
          icon: 'user-plus',
        },
        {
          label: 'Orders to sign',
          hint: 'Signed by the Assistant Registrar',
          count: c('Order With Registrar'),
          to: lmUrls.registrar.cases,
          icon: 'pencil',
        },
        {
          label: 'Replies to approve',
          hint: 'Critical cases only',
          count: c('Reply With Registrar'),
          to: lmUrls.registrar.cases,
          icon: 'file-check',
        },
        {
          label: 'Appeal or comply',
          hint: 'Final order against DAVV',
          count: c('Decision With Registrar'),
          to: lmUrls.registrar.cases,
          icon: 'directions',
        },
        {
          label: 'State reply: papers to sign',
          hint: 'Coordinator order / State reply',
          count: st('Coordinator Order With Registrar', 'Reply With Registrar'),
          to: lmUrls.registrar.stateReply,
          icon: 'building',
        },
        {
          label: 'Legal opinion files',
          hint: 'Approve request / name the advocate',
          count: op('Requested', 'Advocate To Confirm'),
          to: lmUrls.registrar.opinions,
          icon: 'comments',
        },
      ];
    case 'department':
      return [
        {
          label: 'Documents to give to the advocate',
          hint: 'For preparing the reply',
          count: c('Documents From OIC'),
          to: lmUrls.department.cases,
          icon: 'folder-open',
        },
        {
          label: 'Orders to comply with',
          hint: 'Registrar decided to comply',
          count: c('Compliance Pending'),
          to: lmUrls.department.cases,
          icon: 'check-circle',
        },
        {
          label: 'Coordinator for State reply',
          hint: 'Take charge as Coordinator',
          count: st('With Coordinator'),
          to: lmUrls.department.stateReply,
          icon: 'building',
        },
        {
          label: 'Opinions received',
          hint: 'Act on the opinion',
          count: op('With Department'),
          to: lmUrls.department.opinions,
          icon: 'comments',
        },
        {
          label: 'Bills to verify',
          hint: 'Confirm the case is over; sign and seal',
          count: bl('With OIC'),
          to: lmUrls.department.bills,
          icon: 'wallet',
        },
      ];
    case 'advocate':
      return [
        {
          label: 'Vakalatnama to file',
          hint: 'Within one week of the order',
          count: c('Vakalatnama Pending'),
          to: lmUrls.advocate.cases,
          icon: 'file',
        },
        {
          label: 'Replies to prepare',
          hint: 'Documents received from the OIC',
          count: c('Reply Under Preparation'),
          to: lmUrls.advocate.cases,
          icon: 'file-edit',
        },
        {
          label: 'Approved replies to file',
          hint: 'File with affidavit',
          count: c('Reply To File'),
          to: lmUrls.advocate.cases,
          icon: 'send',
        },
        {
          label: 'Opinions to give',
          hint: 'Files sent by the Legal Cell',
          count: op('With Advocate'),
          to: lmUrls.advocate.opinions,
          icon: 'comments',
        },
      ];
    case 'accounts':
      return [
        {
          label: 'Bills to audit',
          hint: 'Notesheet and bill summary received',
          count: bl('With Audit'),
          to: lmUrls.accounts.audit,
          icon: 'search',
        },
        {
          label: 'Payments to make',
          hint: 'Voucher signed by the Assistant Registrar',
          count: bl('With Accounts'),
          to: lmUrls.accounts.payments,
          icon: 'credit-card',
        },
      ];
  }
}
