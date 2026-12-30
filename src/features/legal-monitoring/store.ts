import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  SEED_ADVOCATES,
  SEED_BILLS,
  SEED_CASE_TYPES,
  SEED_CASES,
  SEED_OFFICERS,
  SEED_OPINIONS,
  SEED_PARTIES,
  SEED_RATES,
  SEED_STATE_REPLIES,
  SEED_SUBJECTS,
} from './data';
import type {
  Advocate,
  Bill,
  BillStage,
  CaseDoc,
  CaseForm,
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
  Role,
  StateReply,
  StateStage,
  Subject,
} from './types';
import { caseNo, todayIso } from './utils';

/** One step of the workflow: who did what, and any fields that change. */
interface Move<T, S> {
  stage: S;
  by: Role;
  action: string;
  remarks?: string;
  patch?: Partial<T>;
  doc?: { name: string; kind: string };
}

const seed = () => ({
  parties: SEED_PARTIES,
  advocates: SEED_ADVOCATES,
  officers: SEED_OFFICERS,
  subjects: SEED_SUBJECTS,
  caseTypes: SEED_CASE_TYPES,
  rates: SEED_RATES,
  cases: SEED_CASES,
  stateReplies: SEED_STATE_REPLIES,
  opinions: SEED_OPINIONS,
  bills: SEED_BILLS,
  /** Auth is mocked: which officer / advocate the login is acting as. */
  currentOfficerId: 'O01',
  currentAdvocateId: 'A01',
});

type Data = ReturnType<typeof seed>;

interface LegalState extends Data {
  resetDemo: () => void;
  setCurrentOfficer: (id: string) => void;
  setCurrentAdvocate: (id: string) => void;

  // Masters. Each returns an error message, or null when saved.
  saveParty: (p: Party) => string | null;
  removeParty: (id: string) => string | null;
  saveAdvocate: (a: Advocate) => string | null;
  saveOfficer: (o: Officer) => void;
  saveSubject: (s: Subject) => string | null;
  removeSubject: (id: string) => void;
  saveCaseType: (t: CaseType) => string | null;
  removeCaseType: (id: string) => void;
  saveRate: (r: Rate) => void;

  // Court cases
  saveCase: (form: CaseForm, editingId?: string) => string | LegalCase;
  moveCase: (id: string, move: Move<LegalCase, CaseStage>) => void;
  addHearing: (id: string, hearing: Hearing) => void;
  importHearingDates: (rows: { id: string; nextDate: string }[]) => void;

  // State reply
  addStateReply: (
    r: Pick<
      StateReply,
      'letterNo' | 'letterDate' | 'receivedOn' | 'caseId' | 'subject'
    >
  ) => string | null;
  moveState: (id: string, move: Move<StateReply, StateStage>) => void;

  // Legal opinion
  addOpinion: (
    o: Pick<
      Opinion,
      | 'subject'
      | 'kind'
      | 'department'
      | 'requestedBy'
      | 'details'
      | 'relatedCaseId'
    >
  ) => Opinion;
  moveOpinion: (id: string, move: Move<Opinion, OpinionStage>) => void;

  // Bills
  addBill: (
    b: Pick<
      Bill,
      | 'billNo'
      | 'billDate'
      | 'advocateId'
      | 'kind'
      | 'caseId'
      | 'opinionId'
      | 'claimed'
    >
  ) => Bill;
  moveBill: (id: string, move: Move<Bill, BillStage>) => void;
}

const nextId = (prefix: string, ids: string[]) => {
  const max = ids.reduce(
    (m, id) => Math.max(m, Number(id.replace(/\D/g, '')) || 0),
    0
  );
  return `${prefix}${String(max + 1).padStart(2, '0')}`;
};

const entry = (m: {
  by: Role;
  action: string;
  remarks?: string;
}): HistoryEntry => ({
  on: todayIso(),
  by: m.by,
  action: m.action,
  remarks: m.remarks,
});

function apply<
  T extends { id: string; history: HistoryEntry[]; documents?: CaseDoc[] },
  S,
>(rows: T[], id: string, move: Move<T, S>): T[] {
  return rows.map(r =>
    r.id !== id
      ? r
      : ({
          ...r,
          ...move.patch,
          stage: move.stage,
          history: [...r.history, entry(move)],
          ...(move.doc && {
            documents: [
              ...(r.documents ?? []),
              { ...move.doc, on: todayIso(), by: move.by },
            ],
          }),
        } as T)
  );
}

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

export const useLegalStore = create<LegalState>()(
  persist(
    (set, get) => ({
      ...seed(),

      resetDemo: () => set(seed()),
      setCurrentOfficer: id => set({ currentOfficerId: id }),
      setCurrentAdvocate: id => set({ currentAdvocateId: id }),

      // ---------- Masters ----------

      saveParty: p => {
        const { parties } = get();
        if (parties.some(x => x.id !== p.id && same(x.name, p.name)))
          return 'This name is already added.';
        set({
          parties: p.id
            ? parties.map(x => (x.id === p.id ? p : x))
            : [
                ...parties,
                {
                  ...p,
                  id: nextId(
                    'P',
                    parties.filter(x => x.id.startsWith('P')).map(x => x.id)
                  ),
                },
              ],
        });
        return null;
      },

      removeParty: id => {
        const { parties, cases } = get();
        const used = cases.filter(
          c => c.petitioners.includes(id) || c.respondents.includes(id)
        ).length;
        if (used)
          return `Used in ${used} case(s). Mark it inactive instead of deleting.`;
        set({ parties: parties.filter(p => p.id !== id) });
        return null;
      },

      saveAdvocate: a => {
        const { advocates } = get();
        if (advocates.some(x => x.id !== a.id && same(x.name, a.name)))
          return 'An advocate with this name is already on the panel.';
        set({
          advocates: a.id
            ? advocates.map(x => (x.id === a.id ? a : x))
            : [
                ...advocates,
                {
                  ...a,
                  id: nextId(
                    'A',
                    advocates.map(x => x.id)
                  ),
                },
              ],
        });
        return null;
      },

      saveOfficer: o => {
        const { officers } = get();
        set({
          officers: o.id
            ? officers.map(x => (x.id === o.id ? o : x))
            : [
                ...officers,
                {
                  ...o,
                  id: nextId(
                    'O',
                    officers.map(x => x.id)
                  ),
                },
              ],
        });
      },

      saveSubject: s => {
        const { subjects } = get();
        if (
          subjects.some(
            x => x.id !== s.id && same(x.main, s.main) && same(x.sub, s.sub)
          )
        )
          return 'This subject and sub-subject already exist.';
        set({
          subjects: s.id
            ? subjects.map(x => (x.id === s.id ? s : x))
            : [
                ...subjects,
                {
                  ...s,
                  id: nextId(
                    'S',
                    subjects.map(x => x.id)
                  ),
                },
              ],
        });
        return null;
      },
      removeSubject: id =>
        set({ subjects: get().subjects.filter(s => s.id !== id) }),

      saveCaseType: t => {
        const { caseTypes } = get();
        if (
          caseTypes.some(
            x => x.id !== t.id && x.court === t.court && same(x.code, t.code)
          )
        )
          return 'This case type already exists for the court.';
        set({
          caseTypes: t.id
            ? caseTypes.map(x => (x.id === t.id ? t : x))
            : [
                ...caseTypes,
                {
                  ...t,
                  id: nextId(
                    'T',
                    caseTypes.map(x => x.id)
                  ),
                },
              ],
        });
        return null;
      },
      removeCaseType: id =>
        set({ caseTypes: get().caseTypes.filter(t => t.id !== id) }),

      saveRate: r => {
        const { rates } = get();
        set({
          rates: r.id
            ? rates.map(x => (x.id === r.id ? r : x))
            : [
                ...rates,
                {
                  ...r,
                  id: nextId(
                    'RT',
                    rates.map(x => x.id)
                  ),
                },
              ],
        });
      },

      // ---------- Court cases ----------

      saveCase: (form, editingId) => {
        const { cases } = get();
        const { petitionFile, ...fields } = form;
        // Court + bench + type + number + year together identify a case.
        const dup = cases.find(
          c =>
            c.id !== editingId &&
            c.court === fields.court &&
            c.bench === fields.bench &&
            c.caseType === fields.caseType &&
            c.number.trim() === fields.number.trim() &&
            c.year === fields.year
        );
        if (dup)
          return `${caseNo(dup)} is already in the register for ${dup.court}, ${dup.bench}.`;

        if (editingId) {
          const old = cases.find(c => c.id === editingId)!;
          const updated: LegalCase = {
            ...old,
            ...fields,
            returnRemarks: undefined,
            stage: 'Entered',
            history: [
              ...old.history,
              entry({ by: 'staff', action: 'Entry corrected and resubmitted' }),
            ],
          };
          set({ cases: cases.map(c => (c.id === editingId ? updated : c)) });
          return updated;
        }

        const created: LegalCase = {
          ...fields,
          id: nextId(
            'C',
            cases.map(c => c.id)
          ),
          hearings: [],
          stage: 'Entered',
          documents: [
            {
              name:
                petitionFile ||
                `Petition_${fields.caseType}_${fields.number}_${fields.year}.pdf`,
              kind: 'Petition',
              on: todayIso(),
              by: 'staff',
            },
          ],
          history: [
            entry({
              by: 'staff',
              action: 'Case entered and petition uploaded',
            }),
          ],
        };
        // An appeal closes the old case and stays linked to it.
        const appealOf = fields.linkedCaseId
          ? cases.find(c => c.id === fields.linkedCaseId)
          : undefined;
        set({
          cases: [
            created,
            ...cases.map(c =>
              appealOf &&
              c.id === appealOf.id &&
              c.stage === 'Appeal To Register'
                ? {
                    ...c,
                    stage: 'Closed' as CaseStage,
                    history: [
                      ...c.history,
                      entry({
                        by: 'staff',
                        action: `Appeal registered as ${caseNo(created)}; case closed`,
                      }),
                    ],
                  }
                : c
            ),
          ],
        });
        return created;
      },

      moveCase: (id, move) => set({ cases: apply(get().cases, id, move) }),

      addHearing: (id, hearing) =>
        set({
          cases: get().cases.map(c =>
            c.id !== id
              ? c
              : {
                  ...c,
                  hearings: [...c.hearings, hearing],
                  nextHearing: hearing.nextDate,
                  history: [
                    ...c.history,
                    entry({
                      by: 'staff',
                      action: 'Hearing recorded; next date updated',
                      remarks: hearing.remarks,
                    }),
                  ],
                }
          ),
        }),

      importHearingDates: rows =>
        set({
          cases: get().cases.map(c => {
            const row = rows.find(r => r.id === c.id);
            return row
              ? {
                  ...c,
                  nextHearing: row.nextDate,
                  history: [
                    ...c.history,
                    entry({
                      by: 'staff',
                      action: 'Next date updated from Excel import',
                    }),
                  ],
                }
              : c;
          }),
        }),

      // ---------- State reply ----------

      addStateReply: r => {
        const { stateReplies } = get();
        if (stateReplies.some(x => same(x.letterNo, r.letterNo)))
          return 'A letter with this number is already entered.';
        set({
          stateReplies: [
            {
              ...r,
              id: nextId(
                'SR',
                stateReplies.map(x => x.id)
              ),
              stage: 'Letter Entered',
              history: [
                entry({ by: 'staff', action: "State's letter entered" }),
              ],
            },
            ...stateReplies,
          ],
        });
        return null;
      },

      moveState: (id, move) =>
        set({ stateReplies: apply(get().stateReplies, id, move) }),

      // ---------- Legal opinion ----------

      addOpinion: o => {
        const { opinions } = get();
        const year = new Date().getFullYear();
        const serialNo =
          opinions.reduce(
            (m, x) => Math.max(m, Number(x.serial.match(/LO-(\d+)/)?.[1] ?? 0)),
            0
          ) + 1;
        const created: Opinion = {
          ...o,
          id: nextId(
            'OP',
            opinions.map(x => x.id)
          ),
          serial: `LO-${serialNo}/${year}`,
          requestedOn: todayIso(),
          stage: 'Requested',
          documents: [],
          history: [
            entry({
              by: 'department',
              action: 'Request sent with notesheet and papers',
            }),
          ],
        };
        set({ opinions: [created, ...opinions] });
        return created;
      },

      moveOpinion: (id, move) =>
        set({ opinions: apply(get().opinions, id, move) }),

      // ---------- Bills ----------

      addBill: b => {
        const { bills } = get();
        const created: Bill = {
          ...b,
          id: nextId(
            'B',
            bills.map(x => x.id)
          ),
          similar: false,
          fee: 0,
          expenses: 0,
          gross: 0,
          tds: 0,
          net: 0,
          // An opinion has no court case, so no OIC step.
          stage: b.kind === 'Case' ? 'With OIC' : 'With Legal Cell',
          history: [entry({ by: 'advocate', action: 'Bill submitted' })],
        };
        set({ bills: [created, ...bills] });
        return created;
      },

      moveBill: (id, move) => set({ bills: apply(get().bills, id, move) }),
    }),
    { name: 'davv-legal-monitoring-v1' }
  )
);
