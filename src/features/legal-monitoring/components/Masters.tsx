import { FormCard, FormPage, StatusBadge, Tabs } from 'shared/new-components';
import { COURTS, DEPARTMENTS } from '../data';
import { useLegalStore } from '../store';
import type { Role } from '../types';
import { formatDate, inr, opt } from '../utils';
import { crumbs } from './hooks';
import MasterGrid from './MasterGrid';
import { Chip, LoginBar, StageNote } from './ui';

const ACTIVE = opt(['Active', 'Inactive']);
const num = (v: string) => Number(v) || 0;

const status = (active: boolean) => (
  <StatusBadge
    label={active ? 'Active' : 'Inactive'}
    variant={active ? 'success' : 'muted'}
  />
);

// ---------- Advocate panel ----------

export function AdvocatePanelPage({ role }: { role: Role }) {
  const advocates = useLegalStore(s => s.advocates);
  const cases = useLegalStore(s => s.cases);
  const saveAdvocate = useLegalStore(s => s.saveAdvocate);

  const rows = advocates.map(a => ({
    ...a,
    pending: cases.filter(c => c.advocateId === a.id && !c.result).length,
    disposed: cases.filter(c => c.advocateId === a.id && c.result).length,
  }));

  return (
    <FormPage
      title="Advocate Panel"
      description="An advocate applies, the Executive Council approves, and the name is added. The full list opens in one click."
      breadcrumbs={crumbs(role, 'Advocate Panel')}
      headerAction={<LoginBar role={role} />}
    >
      <StageNote tone="warning">
        Advocates with less than 10 years of practice are generally not given
        High Court cases. Without a PAN the bill payment gets stuck. This list
        is never shown to advocates.
      </StageNote>
      <FormCard
        title={`Panel (${rows.length})`}
        subtitle={`${rows.filter(r => r.active).length} active · ${rows.filter(r => !r.pan).length} without PAN`}
        icon="id-card"
      >
        <MasterGrid
          rows={rows}
          readOnly={role !== 'staff'}
          noun="Advocate"
          label={r => r.name}
          searchFields={['name', 'area', 'courts', 'mobile', 'pan']}
          columns={[
            { header: 'Name', field: 'name', sortable: true },
            { header: 'Mobile', field: 'mobile' },
            {
              header: 'Practice',
              field: 'practiceYears',
              sortable: true,
              cell: r => (
                <div className="flex flex-col gap-1">
                  <span>{r.practiceYears} years</span>
                  {r.practiceYears < 10 && (
                    <Chip label="Below 10 years" tone="amber" />
                  )}
                </div>
              ),
            },
            { header: 'Area of Work', field: 'area', sortable: true },
            { header: 'Courts', field: 'courts' },
            {
              header: 'EC Approval',
              field: 'ecApprovalDate',
              sortable: true,
              cell: r => <span>{formatDate(r.ecApprovalDate)}</span>,
            },
            {
              header: 'PAN',
              field: 'pan',
              cell: r =>
                r.pan ? (
                  <span className="font-mono">{r.pan}</span>
                ) : (
                  <Chip label="PAN missing" tone="red" />
                ),
            },
            { header: 'Pending Cases', field: 'pending', sortable: true },
            { header: 'Disposed', field: 'disposed', sortable: true },
            { header: 'Status', field: 'active', cell: r => status(r.active) },
          ]}
          fields={[
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'mobile', label: 'Mobile', type: 'text', required: true },
            { key: 'email', label: 'E-mail', type: 'text' },
            {
              key: 'practiceYears',
              label: 'Years of Practice',
              type: 'number',
              required: true,
            },
            {
              key: 'area',
              label: 'Area of Work',
              type: 'text',
              required: true,
              placeholder: 'Service, Labour, Examination...',
            },
            {
              key: 'courts',
              label: 'Courts',
              type: 'text',
              placeholder: 'High Court, District Court...',
            },
            {
              key: 'barCouncilNo',
              label: 'MP State Bar Council No.',
              type: 'text',
            },
            {
              key: 'ecApprovalDate',
              label: 'EC Approval Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
            {
              key: 'pan',
              label: 'PAN',
              type: 'text',
              subLabel: 'Needed for payment',
            },
            { key: 'bankName', label: 'Bank and Branch', type: 'text' },
            { key: 'accountNo', label: 'Account No.', type: 'text' },
            { key: 'ifsc', label: 'IFSC', type: 'text' },
            { key: 'bioData', label: 'Bio-data', type: 'file' },
            { key: 'sanad', label: 'BCI Sanad', type: 'file' },
            { key: 'llb', label: 'LLB Final Marksheet', type: 'file' },
            { key: 'ecCopy', label: 'EC Approval Copy', type: 'file' },
            { key: 'active', label: 'Status', type: 'select', options: ACTIVE },
          ]}
          blank={{ active: 'Active' }}
          toValues={r => ({
            name: r.name,
            mobile: r.mobile,
            email: r.email,
            practiceYears: String(r.practiceYears),
            area: r.area,
            courts: r.courts,
            barCouncilNo: r.barCouncilNo,
            ecApprovalDate: r.ecApprovalDate,
            pan: r.pan,
            bankName: r.bankName,
            accountNo: r.accountNo,
            ifsc: r.ifsc,
            active: r.active ? 'Active' : 'Inactive',
          })}
          save={(v, id) => {
            const pan = (v.pan ?? '').trim().toUpperCase();
            if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan))
              return 'PAN must be 10 characters, e.g. ABCPK1234L.';
            return saveAdvocate({
              id,
              name: v.name.trim(),
              mobile: v.mobile,
              email: v.email ?? '',
              practiceYears: num(v.practiceYears),
              area: v.area,
              courts: v.courts ?? '',
              barCouncilNo: v.barCouncilNo ?? '',
              pan,
              bankName: v.bankName ?? '',
              accountNo: v.accountNo ?? '',
              ifsc: (v.ifsc ?? '').toUpperCase(),
              ecApprovalDate: v.ecApprovalDate,
              active: v.active !== 'Inactive',
            });
          }}
        />
      </FormCard>
    </FormPage>
  );
}

// ---------- Subjects, case types, rate list, officers ----------

export function OtherMastersPage() {
  const s = useLegalStore();
  const mains = [...new Set(s.subjects.map(x => x.main))];

  return (
    <FormPage
      title="Other Masters"
      description="Subjects, case types, the DAVV rate list and the officers who can be named Officer-in-Charge."
      breadcrumbs={crumbs('staff', 'Other Masters')}
      headerAction={<LoginBar role="staff" />}
    >
      <FormCard title="Masters" icon="database">
        <Tabs
          tabs={[
            {
              title: `Subjects (${s.subjects.length})`,
              content: (
                <MasterGrid
                  rows={s.subjects}
                  noun="Subject"
                  note="Reasons change from time to time. Add a new sub-subject under an existing main subject, or type a new main subject."
                  label={r => `${r.main} (${r.sub})`}
                  searchFields={['main', 'sub']}
                  columns={[
                    { header: 'Main Subject', field: 'main', sortable: true },
                    { header: 'Sub-subject', field: 'sub', sortable: true },
                    {
                      header: 'Cases',
                      cell: r => (
                        <span>
                          {
                            s.cases.filter(
                              c =>
                                c.subject === r.main && c.subSubject === r.sub
                            ).length
                          }
                        </span>
                      ),
                    },
                  ]}
                  fields={[
                    {
                      key: 'main',
                      label: 'Main Subject',
                      type: 'text',
                      required: true,
                      subLabel: `In use: ${mains.join(', ')}`,
                      full: true,
                    },
                    {
                      key: 'sub',
                      label: 'Sub-subject',
                      type: 'text',
                      required: true,
                      full: true,
                    },
                  ]}
                  blank={{}}
                  toValues={r => ({ main: r.main, sub: r.sub })}
                  save={(v, id) =>
                    s.saveSubject({
                      id,
                      main: v.main.trim(),
                      sub: v.sub.trim(),
                    })
                  }
                  remove={r =>
                    s.cases.some(
                      c => c.subject === r.main && c.subSubject === r.sub
                    )
                      ? 'This subject is used in cases and cannot be deleted.'
                      : s.removeSubject(r.id)
                  }
                />
              ),
            },
            {
              title: `Courts and Case Types (${s.caseTypes.length})`,
              content: (
                <MasterGrid
                  rows={s.caseTypes}
                  noun="Case Type"
                  note="Match the list with the High Court website. New types, such as a review petition, can be added at any time."
                  label={r => `${r.code} — ${r.name}`}
                  searchFields={['court', 'code', 'name']}
                  columns={[
                    { header: 'Court', field: 'court', sortable: true },
                    { header: 'Code', field: 'code', sortable: true },
                    { header: 'Case Type', field: 'name', sortable: true },
                    {
                      header: 'Benches / Places',
                      cell: r => (
                        <span>{(COURTS[r.court] ?? []).join(', ')}</span>
                      ),
                    },
                  ]}
                  fields={[
                    {
                      key: 'court',
                      label: 'Court',
                      type: 'select',
                      required: true,
                      options: opt(Object.keys(COURTS)),
                    },
                    {
                      key: 'code',
                      label: 'Short Code',
                      type: 'text',
                      required: true,
                      placeholder: 'e.g. WP',
                    },
                    {
                      key: 'name',
                      label: 'Case Type',
                      type: 'text',
                      required: true,
                      full: true,
                    },
                  ]}
                  blank={{ court: 'High Court' }}
                  toValues={r => ({
                    court: r.court,
                    code: r.code,
                    name: r.name,
                  })}
                  save={(v, id) =>
                    s.saveCaseType({
                      id,
                      court: v.court,
                      code: v.code.trim().toUpperCase(),
                      name: v.name.trim(),
                    })
                  }
                  remove={r =>
                    s.cases.some(
                      c => c.court === r.court && c.caseType === r.code
                    )
                      ? 'This case type is used in cases and cannot be deleted.'
                      : s.removeCaseType(r.id)
                  }
                />
              ),
            },
            {
              title: `Rate List (${s.rates.length})`,
              content: (
                <MasterGrid
                  rows={s.rates}
                  noun="Rate"
                  note="Rates as per the DAVV fee order. A similar case with the same advocate gets 20% of the fee; TDS of 10% is deducted from every bill."
                  label={r => r.work}
                  searchFields={['work']}
                  columns={[
                    { header: 'Work', field: 'work', sortable: true },
                    {
                      header: 'Fee',
                      field: 'fee',
                      sortable: true,
                      cell: r => <span>{inr(r.fee)}</span>,
                    },
                    {
                      header: 'Expenses',
                      field: 'expenses',
                      cell: r => (
                        <span>{r.expenses ? inr(r.expenses) : '—'}</span>
                      ),
                    },
                    {
                      header: 'Total',
                      cell: r => <b>{inr(r.fee + r.expenses)}</b>,
                    },
                    {
                      header: 'Similar Case (20% fee + expenses)',
                      cell: r => (
                        <span>{inr(Math.round(r.fee * 0.2) + r.expenses)}</span>
                      ),
                    },
                  ]}
                  fields={[
                    {
                      key: 'work',
                      label: 'Work',
                      type: 'text',
                      required: true,
                      full: true,
                    },
                    {
                      key: 'fee',
                      label: 'Fee (₹)',
                      type: 'number',
                      required: true,
                    },
                    { key: 'expenses', label: 'Expenses (₹)', type: 'number' },
                  ]}
                  blank={{ expenses: '0' }}
                  toValues={r => ({
                    work: r.work,
                    fee: String(r.fee),
                    expenses: String(r.expenses),
                  })}
                  save={(v, id) =>
                    s.saveRate({
                      id,
                      work: v.work.trim(),
                      fee: num(v.fee),
                      expenses: num(v.expenses),
                    })
                  }
                />
              ),
            },
            {
              title: `Officers / OIC (${s.officers.length})`,
              content: (
                <MasterGrid
                  rows={s.officers}
                  noun="Officer"
                  note="Officers who can be named Officer-in-Charge of a case. Each one sees only their own cases in the Department / OIC login."
                  label={r => r.name}
                  searchFields={['name', 'designation', 'department']}
                  columns={[
                    { header: 'Name', field: 'name', sortable: true },
                    { header: 'Designation', field: 'designation' },
                    {
                      header: 'Department',
                      field: 'department',
                      sortable: true,
                    },
                    {
                      header: 'Cases as OIC',
                      cell: r => (
                        <span>
                          {s.cases.filter(c => c.oicId === r.id).length}
                        </span>
                      ),
                    },
                  ]}
                  fields={[
                    {
                      key: 'name',
                      label: 'Name',
                      type: 'text',
                      required: true,
                    },
                    {
                      key: 'designation',
                      label: 'Designation',
                      type: 'text',
                      required: true,
                    },
                    {
                      key: 'department',
                      label: 'Department',
                      type: 'select',
                      required: true,
                      options: opt(DEPARTMENTS),
                    },
                  ]}
                  blank={{}}
                  toValues={r => ({
                    name: r.name,
                    designation: r.designation,
                    department: r.department,
                  })}
                  save={(v, id) =>
                    s.saveOfficer({
                      id,
                      name: v.name.trim(),
                      designation: v.designation.trim(),
                      department: v.department,
                    })
                  }
                />
              ),
            },
          ]}
        />
      </FormCard>
    </FormPage>
  );
}
