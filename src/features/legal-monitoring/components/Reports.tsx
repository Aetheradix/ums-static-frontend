import { useState } from 'react';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import { DropDownList } from 'shared/components/forms';
import { FormCard, FormPage, GridPanel, Tabs } from 'shared/new-components';
import { exportToCSV } from 'shared/utils/exportToCSV';
import { useLegalStore } from '../store';
import type { Role } from '../types';
import { dayOffset, formatDate, todayIso } from '../utils';
import { crumbs, useCaseRows, useStateRows } from './hooks';
import { LoginBar, StageNote } from './ui';

type Row = Record<string, string | number>;

const PERIODS = [
  { id: '7', text: 'Weekly (Friday report)' },
  { id: '31', text: 'Monthly' },
  { id: '365', text: 'Yearly' },
  { id: '', text: 'All' },
];

function ReportTable({
  name,
  summary,
  rows,
}: {
  name: string;
  summary: string;
  rows: Row[];
}) {
  const headers = rows.length ? Object.keys(rows[0]) : [];
  return (
    <div className="flex flex-col gap-3">
      <StageNote>{summary}</StageNote>
      <GridPanel
        data={rows}
        columns={headers.map(h => ({ header: h, field: h, sortable: true }))}
        searchBox
        searchFields={headers}
        pagination={{ rows: 10 }}
        toolbar={
          <div className="flex gap-2">
            <Button
              label="Export Excel"
              icon="file-excel"
              variant="outlined"
              onClick={() => {
                if (!rows.length) {
                  ToastService.error('Nothing to export.');
                  return;
                }
                exportToCSV(rows, `${name}_${todayIso()}`);
                ToastService.success(`${name} exported.`);
              }}
            />
            <Button
              label="Print"
              icon="print"
              variant="outlined"
              onClick={() => window.print()}
            />
          </div>
        }
      />
    </div>
  );
}

/** Weekly, monthly and yearly reports, all from the same case data. */
export default function ReportsPage({ role }: { role: Role }) {
  const cases = useCaseRows();
  const states = useStateRows();
  const advocates = useLegalStore(s => s.advocates);
  const [period, setPeriod] = useState('7');

  const today = todayIso();
  const days = period ? Number(period) : undefined;
  const ahead = (d?: string) =>
    !!d && (!days || (d >= today && d <= dayOffset(days)));
  const back = (d?: string) =>
    !!d && (!days || (d <= today && d >= dayOffset(-days)));
  const yn = (d?: string) => (d ? `Yes (${formatDate(d)})` : 'No');

  const pending = cases.filter(c => !c.result);
  const base = (c: (typeof cases)[number]): Row => ({
    'Case No.': c.caseNo,
    Parties: c.title,
    Court: c.court,
    Subject: c.subjectText,
    Advocate: c.advocateName,
  });

  const hearingList = pending
    .filter(c => c.stage === 'Hearing' && ahead(c.nextHearing))
    .sort(
      (a, b) =>
        Number(b.isContempt) - Number(a.isContempt) ||
        (a.nextHearing ?? '').localeCompare(b.nextHearing ?? '')
    )
    .map(c => ({
      ...base(c),
      'Hearing Date': formatDate(c.nextHearing),
      'Vakalatnama Filed': yn(c.vakalatnamaFiledOn),
      'Reply Filed': c.filedByDavv ? 'N/A (filed by DAVV)' : yn(c.replyFiledOn),
      Remark: c.isContempt ? 'CONTEMPT' : '',
    }));

  const pendingList = pending.map(c => ({
    ...base(c),
    'Next Date': formatDate(c.nextHearing),
    Stage: c.stage,
    'Pending With': c.pendingWith,
  }));

  const disposedRows = cases.filter(c => c.result && back(c.finalOrderDate));
  const disposedList = disposedRows.map(c => ({
    ...base(c),
    'Final Order Date': formatDate(c.finalOrderDate),
    Result: c.result === 'In Favour' ? 'In favour of DAVV' : 'Against DAVV',
    'Next Action': c.decision ?? '—',
  }));

  // DAVV's own cases are replied to by the other side — never counted here.
  const replyNotFiled = pending
    .filter(c => !c.filedByDavv && c.sentToAdvocateOn && !c.replyFiledOn)
    .map(c => ({
      ...base(c),
      'Order Sent On': formatDate(c.sentToAdvocateOn),
      'Vakalatnama Filed': yn(c.vakalatnamaFiledOn),
      Stage: c.stage,
    }));

  const replyFiled = cases
    .filter(c => back(c.replyFiledOn))
    .map(c => ({
      ...base(c),
      'Reply Filed On': formatDate(c.replyFiledOn),
      'Next Date': formatDate(c.nextHearing),
    }));

  const vakalatnama = cases
    .filter(c => c.stage === 'Vakalatnama Pending')
    .map(c => ({
      ...base(c),
      'Order Sent On': formatDate(c.sentToAdvocateOn),
      'Days Since Order': c.vakalatnamaDays ?? 0,
      Alert:
        (c.vakalatnamaDays ?? 0) > 7 ? 'More than 7 days' : 'Within 7 days',
    }));

  const stateList = states.map(s => ({
    'Letter No.': s.letterNo,
    'Letter Date': formatDate(s.letterDate),
    'Date Received': formatDate(s.receivedOn),
    'Case No.': s.caseNo,
    Subject: s.subject,
    'Marked To': s.govAdvocate ?? '—',
    'Marking Date': formatDate(s.markedOn),
    'Reply Filed Date': formatDate(s.replyFiledOn),
    Status: s.stage,
  }));

  const panel = advocates.map((a, i) => ({
    'S. No.': i + 1,
    Name: a.name,
    Mobile: a.mobile,
    'Years of Practice': a.practiceYears,
    'Area of Work': a.area,
    Courts: a.courts,
    'EC Approval': formatDate(a.ecApprovalDate),
    PAN: a.pan || 'Not available',
    Status: a.active ? 'Active' : 'Inactive',
  }));

  const favour = disposedRows.filter(c => c.result === 'In Favour').length;
  const tab = (title: string, summary: string, rows: Row[]) => ({
    title: `${title} (${rows.length})`,
    content: <ReportTable name={title} summary={summary} rows={rows} />,
  });

  return (
    <FormPage
      title="Reports"
      description="Main report day is Friday. The same reports are available monthly and yearly."
      breadcrumbs={crumbs(role, 'Reports')}
      headerAction={<LoginBar role={role} />}
    >
      <FormCard
        title="Legal Cell Reports"
        icon="chart-bar"
        headerAction={
          <div className="w-64">
            <DropDownList
              label="Period"
              data={PERIODS}
              textField="text"
              valueField="id"
              value={period}
              onChange={v => setPeriod((v as string) ?? '')}
            />
          </div>
        }
      >
        <Tabs
          tabs={[
            tab(
              'Hearing List',
              'Hearings falling in the selected period. Contempt cases come first.',
              hearingList
            ),
            tab(
              'Pending Cases',
              `Total pending cases: ${pendingList.length}.`,
              pendingList
            ),
            tab(
              'Disposed Cases',
              `Disposed in the selected period: ${disposedList.length} — ${favour} in favour of DAVV, ${disposedList.length - favour} against.`,
              disposedList
            ),
            tab(
              'Reply Not Filed',
              'Order sent to the advocate but DAVV’s reply is not yet filed. Cases filed by DAVV itself are not counted.',
              replyNotFiled
            ),
            tab(
              'Reply Filed Summary',
              'Replies filed in the selected period.',
              replyFiled
            ),
            tab(
              'Vakalatnama Check',
              'Orders sent, but the vakalatnama is not yet filed.',
              vakalatnama
            ),
            tab(
              'State Reply List',
              'Replies on behalf of the State. Updated every Friday.',
              stateList
            ),
            tab(
              'Advocate Panel',
              'Full panel list in one click, as asked for by the VC.',
              panel
            ),
          ]}
        />
      </FormCard>
    </FormPage>
  );
}
