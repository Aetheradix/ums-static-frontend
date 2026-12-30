import { useMemo } from 'react';
import { useLegalStore } from '../store';
import type { Bill, LegalCase, Opinion, Role, StateReply } from '../types';
import { lmUrls } from '../urls';
import { caseNo, caseTitle, daysBetween, todayIso } from '../utils';
import {
  BILL_FLOW,
  CASE_FLOW,
  OPINION_FLOW,
  ROLE_LABEL,
  STATE_FLOW,
} from '../workflow';

interface Pending {
  owner: Role | null;
  pendingWith: string;
  pendingAction: string;
}

const pending = (flow: { owner: Role | null; pending: string }): Pending => ({
  owner: flow.owner,
  pendingWith: flow.owner ? ROLE_LABEL[flow.owner] : '—',
  pendingAction: flow.pending,
});

export type CaseRow = LegalCase &
  Pending & {
    caseNo: string;
    title: string;
    subjectText: string;
    advocateName: string;
    oicName: string;
    status: 'Pending' | 'Disposed';
    isContempt: boolean;
    /** Days since the order was sent, while the vakalatnama is not filed. */
    vakalatnamaDays?: number;
  };

export type StateRow = StateReply &
  Pending & {
    caseNo: string;
    title: string;
    coordinatorName: string;
  };

export type OpinionRow = Opinion &
  Pending & { advocateName: string; relatedCaseNo: string };

export type BillRow = Bill &
  Pending & {
    advocateName: string;
    pan: string;
    reference: string;
    referenceTitle: string;
    oicId?: string;
    groupId?: string;
  };

export function useLookups() {
  const parties = useLegalStore(s => s.parties);
  const advocates = useLegalStore(s => s.advocates);
  const officers = useLegalStore(s => s.officers);
  return useMemo(
    () => ({
      parties,
      advocates,
      officers,
      partyName: (id: string) => parties.find(p => p.id === id)?.name ?? '—',
      advocateName: (id?: string) =>
        advocates.find(a => a.id === id)?.name ?? '—',
      officerName: (id?: string) => {
        const o = officers.find(x => x.id === id);
        return o ? `${o.name}, ${o.designation} (${o.department})` : '—';
      },
    }),
    [parties, advocates, officers]
  );
}

export function useCaseRows(): CaseRow[] {
  const cases = useLegalStore(s => s.cases);
  const look = useLookups();
  return useMemo(
    () =>
      cases.map(c => ({
        ...c,
        ...pending(CASE_FLOW[c.stage]),
        caseNo: caseNo(c),
        title: caseTitle(c, look.parties),
        subjectText: `${c.subject} (${c.subSubject})`,
        advocateName: look.advocateName(c.advocateId),
        oicName: look.officers.find(o => o.id === c.oicId)?.name ?? '—',
        status: c.result ? 'Disposed' : 'Pending',
        isContempt: c.caseType === 'CONC',
        vakalatnamaDays:
          c.stage === 'Vakalatnama Pending' && c.sentToAdvocateOn
            ? daysBetween(c.sentToAdvocateOn, todayIso())
            : undefined,
      })),
    [cases, look]
  );
}

export function useStateRows(): StateRow[] {
  const stateReplies = useLegalStore(s => s.stateReplies);
  const cases = useLegalStore(s => s.cases);
  const look = useLookups();
  return useMemo(
    () =>
      stateReplies.map(r => {
        const c = cases.find(x => x.id === r.caseId);
        return {
          ...r,
          ...pending(STATE_FLOW[r.stage]),
          caseNo: c ? caseNo(c) : '—',
          title: c ? caseTitle(c, look.parties) : '—',
          coordinatorName:
            look.officers.find(o => o.id === r.coordinatorId)?.name ?? '—',
        };
      }),
    [stateReplies, cases, look]
  );
}

export function useOpinionRows(): OpinionRow[] {
  const opinions = useLegalStore(s => s.opinions);
  const cases = useLegalStore(s => s.cases);
  const look = useLookups();
  return useMemo(
    () =>
      opinions.map(o => {
        const c = cases.find(x => x.id === o.relatedCaseId);
        return {
          ...o,
          ...pending(OPINION_FLOW[o.stage]),
          advocateName: look.advocateName(
            o.advocateId ?? o.suggestedAdvocateId
          ),
          relatedCaseNo: c ? caseNo(c) : '—',
        };
      }),
    [opinions, cases, look]
  );
}

export function useBillRows(): BillRow[] {
  const bills = useLegalStore(s => s.bills);
  const cases = useLegalStore(s => s.cases);
  const opinions = useLegalStore(s => s.opinions);
  const look = useLookups();
  return useMemo(
    () =>
      bills.map(b => {
        const c = cases.find(x => x.id === b.caseId);
        const o = opinions.find(x => x.id === b.opinionId);
        return {
          ...b,
          ...pending(BILL_FLOW[b.stage]),
          advocateName: look.advocateName(b.advocateId),
          pan: look.advocates.find(a => a.id === b.advocateId)?.pan ?? '',
          reference: c ? caseNo(c) : (o?.serial ?? '—'),
          referenceTitle: c
            ? caseTitle(c, look.parties)
            : (o?.subject ?? 'Legal opinion'),
          oicId: c?.oicId,
          groupId: c?.groupId,
        };
      }),
    [bills, cases, opinions, look]
  );
}

const LOGIN_HOME: Record<Role, string> = {
  staff: lmUrls.staff.portal,
  ar: lmUrls.ar.portal,
  registrar: lmUrls.registrar.portal,
  department: lmUrls.department.portal,
  advocate: lmUrls.advocate.portal,
  accounts: lmUrls.accounts.portal,
};

export const crumbs = (role: Role, page: string) => [
  { label: 'Home', to: '/home' },
  { label: 'Legal Monitoring', to: lmUrls.portal },
  { label: ROLE_LABEL[role], to: LOGIN_HOME[role] },
  { label: page },
];
