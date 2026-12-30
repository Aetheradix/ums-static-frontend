import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import {
  ConfirmDialog,
  FormCard,
  FormPage,
  StatCard,
} from 'shared/new-components';
import { useLegalStore } from '../store';
import type { Role } from '../types';
import { dayOffset, inr, todayIso } from '../utils';
import { ROLE_LABEL } from '../workflow';
import { CaseGrid } from './grids';
import { crumbs } from './hooks';
import { useQueues, useScopedRows } from './queues';
import { LoginBar, StageNote } from './ui';

const INTRO: Record<Role, string> = {
  staff:
    'Enter cases, State letters and opinion files; prepare orders; update dates; take out reports.',
  ar: 'Check entries, send notesheets, sign orders, check bills and sign vouchers.',
  registrar:
    'Name the advocate and OIC, sign orders and the State reply, decide on appeal.',
  department:
    'Your own cases as Officer-in-Charge, opinion requests of your department and bills to verify.',
  advocate:
    'Only the cases and opinion files given to you. Other advocates’ work is never shown.',
  accounts: 'Audit the bills sent by the Legal Cell and make the payment.',
};

/** Landing page of every login: what is waiting here, and what is coming up. */
export default function RoleDashboard({ role }: { role: Role }) {
  const navigate = useNavigate();
  const resetDemo = useLegalStore(s => s.resetDemo);
  const queues = useQueues(role);
  const { cases, bills, officer } = useScopedRows(role);
  const advocate = useLegalStore(s =>
    s.advocates.find(a => a.id === s.currentAdvocateId)
  );
  const [resetting, setResetting] = useState(false);

  const today = todayIso();
  const weekEnd = dayOffset(7);
  const pendingCases = cases.filter(c => !c.result);
  const disposed = cases.filter(c => c.result);
  const upcoming = cases
    .filter(
      c =>
        c.stage === 'Hearing' &&
        c.nextHearing &&
        c.nextHearing >= today &&
        c.nextHearing <= weekEnd
    )
    .sort(
      (a, b) =>
        Number(b.isContempt) - Number(a.isContempt) ||
        (a.nextHearing ?? '').localeCompare(b.nextHearing ?? '')
    );
  const replyNotFiled = pendingCases.filter(
    c => !c.filedByDavv && c.sentToAdvocateOn && !c.replyFiledOn
  ).length;
  const waiting = queues.reduce((s, q) => s + q.count, 0);
  const paid = bills.filter(b => b.stage === 'Paid');

  const who =
    role === 'department' && officer
      ? `${officer.name}, ${officer.designation} (${officer.department})`
      : role === 'advocate' && advocate
        ? advocate.name
        : ROLE_LABEL[role];

  return (
    <FormPage
      title={`${ROLE_LABEL[role]} — Dashboard`}
      description={INTRO[role]}
      breadcrumbs={crumbs(role, 'Dashboard')}
      headerAction={<LoginBar role={role} />}
    >
      <StageNote tone={waiting ? 'warning' : 'success'}>
        {waiting
          ? `Signed in as ${who}. ${waiting} file(s) are waiting for action in this login.`
          : `Signed in as ${who}. Nothing is waiting in this login right now.`}
      </StageNote>

      {role === 'accounts' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Bills to Audit"
            value={queues[0].count}
            icon="fact_check"
            colorScheme="amber"
          />
          <StatCard
            title="Payments to Make"
            value={queues[1].count}
            icon="payments"
            colorScheme="orange"
          />
          <StatCard
            title="Paid to Advocates"
            value={inr(paid.reduce((s, b) => s + b.net, 0))}
            icon="account_balance_wallet"
            colorScheme="green"
            subtitle={`${paid.length} bill(s)`}
          />
          <StatCard
            title="TDS Deducted"
            value={inr(paid.reduce((s, b) => s + b.tds, 0))}
            icon="percent"
            colorScheme="blue"
            subtitle="10% of every bill"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Pending Cases"
            value={pendingCases.length}
            icon="gavel"
            colorScheme="blue"
            subtitle={`${pendingCases.filter(c => c.isContempt).length} contempt`}
          />
          <StatCard
            title="Disposed Cases"
            value={disposed.length}
            icon="task_alt"
            colorScheme="green"
            subtitle={`${disposed.filter(c => c.result === 'In Favour').length} in favour · ${disposed.filter(c => c.result === 'Against').length} against`}
          />
          <StatCard
            title="Hearings in 7 Days"
            value={upcoming.length}
            icon="event"
            colorScheme="purple"
          />
          <StatCard
            title="Reply Not Filed"
            value={replyNotFiled}
            icon="warning"
            colorScheme="red"
            subtitle="Cases filed by DAVV are not counted"
          />
        </div>
      )}

      <FormCard
        title="Work Waiting in This Login"
        subtitle="Click a tile to open the screen where the work is done."
        icon="inbox"
        headerAction={
          <Button
            label="Reset Demo Data"
            icon="refresh"
            variant="outlined"
            size="small"
            onClick={() => setResetting(true)}
          />
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {queues.map(q => (
            <button
              key={q.label}
              type="button"
              onClick={() => navigate(q.to)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors hover:border-primary ${
                q.count
                  ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30'
                  : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
              }`}
            >
              <i
                className={`pi pi-${q.icon} text-xl text-primary dark:text-blue-300`}
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {q.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {q.hint}
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${
                  q.count
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {q.count}
              </span>
            </button>
          ))}
        </div>
      </FormCard>

      {role !== 'accounts' && (
        <FormCard
          title={`Hearings in the Next 7 Days (${upcoming.length})`}
          subtitle="Contempt cases are shown first, in a separate colour."
          icon="calendar"
        >
          <CaseGrid
            rows={upcoming}
            show={role === 'advocate' ? ['next'] : ['advocate', 'next']}
            forAdvocate={role === 'advocate'}
            pageSize={5}
          />
        </FormCard>
      )}

      <ConfirmDialog
        visible={resetting}
        onHide={() => setResetting(false)}
        onConfirm={() => {
          resetDemo();
          setResetting(false);
          ToastService.success('Demo data reset to the starting position.');
        }}
        title="Reset demo data?"
        message="All cases, letters, opinions, bills and masters go back to the starting position. Work done in this demo will be lost."
        confirmLabel="Reset"
        variant="warning"
      />
    </FormPage>
  );
}
