import { useState } from 'react';
import { DropDownList } from 'shared/components/forms';
import { FormCard, FormGrid, FormPage } from 'shared/new-components';
import { COURTS } from '../data';
import type { Role } from '../types';
import { opt } from '../utils';
import { CaseGrid } from './grids';
import { crumbs, type CaseRow } from './hooks';
import { useScopedRows } from './queues';
import { LoginBar } from './ui';

const ALL = { id: '', text: 'All' };

/** Case register with the filters the Legal Cell asked for. */
export function RegisterCard({
  rows,
  actions,
  toolbar,
  forAdvocate = false,
}: {
  rows: CaseRow[];
  actions?: (row: CaseRow) => React.ReactNode;
  toolbar?: React.ReactElement;
  forAdvocate?: boolean;
}) {
  const [court, setCourt] = useState('');
  const [status, setStatus] = useState('');
  const [subject, setSubject] = useState('');
  const [advocate, setAdvocate] = useState('');

  const subjects = [...new Set(rows.map(r => r.subject))].sort();
  const advocates = [
    ...new Set(rows.map(r => r.advocateName).filter(a => a !== '—')),
  ].sort();

  const filtered = rows.filter(
    r =>
      (!court || r.court === court) &&
      (!subject || r.subject === subject) &&
      (!advocate || r.advocateName === advocate) &&
      (!status ||
        (status === 'Contempt'
          ? r.isContempt
          : status === 'In Favour' || status === 'Against'
            ? r.result === status
            : r.status === status))
  );

  const pick = (
    label: string,
    value: string,
    set: (v: string) => void,
    values: string[]
  ) => (
    <DropDownList
      label={label}
      data={[ALL, ...opt(values)]}
      textField="text"
      valueField="id"
      value={value}
      onChange={v => set((v as string) ?? '')}
    />
  );

  return (
    <>
      <FormCard title="Filters" icon="filter">
        <FormGrid columns={forAdvocate ? 3 : 4}>
          {pick('Court', court, setCourt, Object.keys(COURTS))}
          {pick('Status', status, setStatus, [
            'Pending',
            'Disposed',
            'In Favour',
            'Against',
            'Contempt',
          ])}
          {pick('Subject', subject, setSubject, subjects)}
          {!forAdvocate && pick('Advocate', advocate, setAdvocate, advocates)}
        </FormGrid>
      </FormCard>
      <FormCard
        title={`Cases (${filtered.length})`}
        subtitle={`${filtered.filter(r => !r.result).length} pending · ${filtered.filter(r => r.result === 'In Favour').length} in favour · ${filtered.filter(r => r.result === 'Against').length} against`}
        icon="list"
      >
        <CaseGrid
          rows={filtered}
          actions={actions}
          toolbar={toolbar}
          forAdvocate={forAdvocate}
          show={
            forAdvocate
              ? ['next', 'result', 'pending']
              : ['advocate', 'next', 'result', 'pending']
          }
        />
      </FormCard>
    </>
  );
}

/** Read-only register page shared by the logins that only watch the cases. */
export default function CaseRegisterPage({ role }: { role: Role }) {
  const { cases } = useScopedRows(role);
  return (
    <FormPage
      title="Case Register"
      description="Every case with its court, advocate, next date, result and the login it is lying with."
      breadcrumbs={crumbs(role, 'Case Register')}
      headerAction={<LoginBar role={role} />}
    >
      <RegisterCard rows={cases} forAdvocate={role === 'advocate'} />
    </FormPage>
  );
}
