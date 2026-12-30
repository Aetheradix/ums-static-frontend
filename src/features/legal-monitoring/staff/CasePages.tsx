import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import { DropDownList } from 'shared/components/forms';
import {
  FormCard,
  FormPage,
  FormPopup,
  GridPanel,
  Tabs,
} from 'shared/new-components';
import { useCaseActions } from '../actions/caseActions';
import { CaseGrid } from '../components/grids';
import { crumbs, useCaseRows, type CaseRow } from '../components/hooks';
import { needsDate } from '../components/queues';
import { RegisterCard } from '../components/Register';
import { Chip, LoginBar, StageNote } from '../components/ui';
import { useWork } from '../components/work';
import { COURTS } from '../data';
import { useLegalStore } from '../store';
import type { CaseStage } from '../types';
import { lmUrls } from '../urls';
import { dayOffset, formatDate, opt, todayIso } from '../utils';

const inStage = (rows: CaseRow[], ...stages: CaseStage[]) =>
  rows.filter(r => stages.includes(r.stage));

const dateCell = (iso?: string) => <span>{formatDate(iso)}</span>;

// ---------- Case register ----------

export function StaffCases() {
  const navigate = useNavigate();
  const rows = useCaseRows();
  const work = useWork(useCaseActions('staff'));
  const returned = inStage(rows, 'Returned to Staff');
  const appeals = inStage(rows, 'Appeal To Register');
  const withAr = inStage(rows, 'Entered', 'Nomination Pending');

  return (
    <FormPage
      title="Case Register"
      description="All court cases. Search by case number, or filter by court to see, for example, all Labour Court cases."
      breadcrumbs={crumbs('staff', 'Case Register')}
      headerAction={<LoginBar role="staff" />}
    >
      <Tabs
        tabs={[
          {
            title: `All Cases (${rows.length})`,
            content: (
              <div className="flex flex-col gap-4">
                <RegisterCard
                  rows={rows}
                  actions={work.buttons}
                  toolbar={
                    <Button
                      label="Enter New Case"
                      icon="plus"
                      variant="primary"
                      onClick={() => navigate(lmUrls.staff.caseEntry)}
                    />
                  }
                />
              </div>
            ),
          },
          {
            title: `Returned by Assistant Registrar (${returned.length})`,
            content: (
              <CaseGrid
                rows={returned}
                actions={work.buttons}
                show={[]}
                extra={[
                  {
                    header: 'Remarks of Assistant Registrar',
                    field: 'returnRemarks',
                  },
                ]}
              />
            ),
          },
          {
            title: `Appeals to Register (${appeals.length})`,
            content: (
              <CaseGrid
                rows={appeals}
                actions={work.buttons}
                show={['advocate', 'result']}
                extra={[
                  {
                    header: 'Final Order',
                    field: 'finalOrderDate',
                    cell: r => dateCell(r.finalOrderDate),
                  },
                ]}
              />
            ),
          },
          {
            title: `New Entries Under Process (${withAr.length})`,
            content: <CaseGrid rows={withAr} show={['pending']} />,
          },
        ]}
      />
      {work.dialog}
    </FormPage>
  );
}

// ---------- Orders and dispatch ----------

export function StaffOrders() {
  const rows = useCaseRows();
  const work = useWork(useCaseActions('staff'));
  const prepare = inStage(rows, 'Order To Prepare');
  const signing = inStage(rows, 'Order With AR', 'Order With Registrar');
  const dispatch = inStage(rows, 'Order To Dispatch');

  return (
    <FormPage
      title="Orders and Dispatch"
      description="Prepare the Hindi appointment order, get it signed, add the outward number and send it to the advocate."
      breadcrumbs={crumbs('staff', 'Orders and Dispatch')}
      headerAction={<LoginBar role="staff" />}
    >
      <StageNote>
        Courts do not accept digital signatures. The order is printed, signed by
        hand by the Assistant Registrar and the Registrar, and the signed copy
        is uploaded here.
      </StageNote>
      <FormCard title="Appointment Orders" icon="file-edit">
        <Tabs
          tabs={[
            {
              title: `Orders to Prepare (${prepare.length})`,
              content: (
                <CaseGrid
                  rows={prepare}
                  actions={work.buttons}
                  show={['advocate', 'oic']}
                />
              ),
            },
            {
              title: `Out for Signature (${signing.length})`,
              content: (
                <CaseGrid rows={signing} show={['advocate', 'pending']} />
              ),
            },
            {
              title: `Signed Orders to Send (${dispatch.length})`,
              content: (
                <CaseGrid
                  rows={dispatch}
                  actions={work.buttons}
                  show={['advocate', 'oic']}
                />
              ),
            },
          ]}
        />
      </FormCard>
      {work.dialog}
    </FormPage>
  );
}

// ---------- Vakalatnama and reply follow-up ----------

export function StaffFollowUp() {
  const rows = useCaseRows();
  const work = useWork(useCaseActions('staff'));
  const vakalatnama = inStage(rows, 'Vakalatnama Pending').sort(
    (a, b) => (b.vakalatnamaDays ?? 0) - (a.vakalatnamaDays ?? 0)
  );
  const replyPending = inStage(
    rows,
    'Documents From OIC',
    'Reply Under Preparation',
    'Reply With Registrar',
    'Reply To File'
  );
  const confirm = inStage(rows, 'Reply Filed');

  const sentColumn = {
    header: 'Order Sent',
    field: 'sentToAdvocateOn' as const,
    sortable: true,
    cell: (r: CaseRow) => dateCell(r.sentToAdvocateOn),
  };

  return (
    <FormPage
      title="Vakalatnama and Reply Follow-up"
      description="One week after the order is sent, check that the vakalatnama is filed. Later, check that the reply is filed."
      breadcrumbs={crumbs('staff', 'Vakalatnama and Reply Follow-up')}
      headerAction={<LoginBar role="staff" />}
    >
      <FormCard title="Follow-up" icon="clock">
        <Tabs
          tabs={[
            {
              title: `Vakalatnama Check (${vakalatnama.length})`,
              content: (
                <CaseGrid
                  rows={vakalatnama}
                  actions={work.buttons}
                  show={['advocate']}
                  extra={[
                    sentColumn,
                    {
                      header: 'Days',
                      field: 'vakalatnamaDays',
                      sortable: true,
                      cell: r => (
                        <Chip
                          label={`${r.vakalatnamaDays ?? 0} days`}
                          tone={(r.vakalatnamaDays ?? 0) > 7 ? 'red' : 'green'}
                        />
                      ),
                    },
                  ]}
                />
              ),
            },
            {
              title: `Reply Not Yet Filed (${replyPending.length})`,
              content: (
                <CaseGrid
                  rows={replyPending}
                  show={['advocate', 'oic', 'pending']}
                  extra={[sentColumn]}
                />
              ),
            },
            {
              title: `Reply Filings to Confirm (${confirm.length})`,
              content: (
                <CaseGrid
                  rows={confirm}
                  actions={work.buttons}
                  show={['advocate']}
                  extra={[
                    {
                      header: 'Reply Filed',
                      field: 'replyFiledOn',
                      cell: r => dateCell(r.replyFiledOn),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </FormCard>
      {work.dialog}
    </FormPage>
  );
}

// ---------- Hearings and final order ----------

export function StaffHearings() {
  const rows = useCaseRows();
  const work = useWork(useCaseActions('staff'));
  const importHearingDates = useLegalStore(s => s.importHearingDates);
  const [court, setCourt] = useState('');
  const [importing, setImporting] = useState(false);

  const today = todayIso();
  const hearing = inStage(rows, 'Hearing')
    .filter(r => !court || r.court === court)
    // Contempt first, then dates to update, then the nearest date.
    .sort(
      (a, b) =>
        Number(b.isContempt) - Number(a.isContempt) ||
        Number(needsDate(b)) - Number(needsDate(a)) ||
        (a.nextHearing ?? '').localeCompare(b.nextHearing ?? '')
    );
  const toUpdate = hearing.filter(needsDate);

  // What an Excel sheet of the High Court cause list would bring in.
  const importRows = inStage(rows, 'Hearing')
    .filter(r => r.court === 'High Court')
    .slice(0, 6)
    .map((r, i) => ({
      id: r.id,
      caseNo: r.caseNo,
      title: r.title,
      current: r.nextHearing,
      nextDate: dayOffset(10 + i * 4),
    }));

  const columns = [
    {
      header: 'Last Hearing',
      cell: (r: CaseRow) => dateCell(r.hearings[r.hearings.length - 1]?.date),
    },
    {
      header: 'Next Date',
      field: 'nextHearing' as const,
      sortable: true,
      cell: (r: CaseRow) => (
        <div className="flex flex-col gap-1">
          {dateCell(r.nextHearing)}
          {needsDate(r) && (
            <Chip
              label={r.nextHearing ? 'Date passed' : 'No date'}
              tone="red"
            />
          )}
          {r.nextHearing === today && <Chip label="Today" tone="amber" />}
        </div>
      ),
    },
  ];

  return (
    <FormPage
      title="Hearings and Final Order"
      description="Update the next date after every hearing. When the case is decided, upload the final order and mark it in favour of or against DAVV."
      breadcrumbs={crumbs('staff', 'Hearings and Final Order')}
      headerAction={<LoginBar role="staff" />}
    >
      <StageNote tone="warning">
        Contempt cases are shown first in a separate colour. Call the advocate a
        day before the date and keep the compliance ready.
      </StageNote>
      <FormCard
        title="Hearing List"
        icon="calendar"
        headerAction={
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-56">
              <DropDownList
                label="Court"
                data={[
                  { id: '', text: 'All Courts' },
                  ...opt(Object.keys(COURTS)),
                ]}
                textField="text"
                valueField="id"
                value={court}
                onChange={v => setCourt((v as string) ?? '')}
              />
            </div>
            <Button
              label="Import Dates from Excel"
              icon="file-excel"
              variant="outlined"
              onClick={() => setImporting(true)}
            />
            <Button
              label="Print List for Advocate"
              icon="print"
              variant="outlined"
              onClick={() => window.print()}
            />
          </div>
        }
      >
        <Tabs
          tabs={[
            {
              title: `Cases in Hearing (${hearing.length})`,
              content: (
                <CaseGrid
                  rows={hearing}
                  actions={work.buttons}
                  show={['advocate']}
                  extra={columns}
                />
              ),
            },
            {
              title: `Dates to Update (${toUpdate.length})`,
              content: (
                <CaseGrid
                  rows={toUpdate}
                  actions={work.buttons}
                  show={['advocate']}
                  extra={columns}
                />
              ),
            },
          ]}
        />
      </FormCard>
      {work.dialog}

      <FormPopup
        visible={importing}
        onHide={() => setImporting(false)}
        title="Import Next Dates from Excel"
        subtitle="High Court cases — sheet prepared from the court website"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              label="Cancel"
              variant="outlined"
              onClick={() => setImporting(false)}
            />
            <Button
              label={`Update ${importRows.length} Case(s)`}
              icon="check"
              variant="primary"
              onClick={() => {
                importHearingDates(importRows);
                ToastService.success(
                  `Next date updated for ${importRows.length} case(s) from the Excel sheet.`
                );
                setImporting(false);
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <StageNote>
            File read: HighCourt_NextDates.xlsx. Each row is matched on court,
            bench, case type, number and year. Check the dates and confirm.
          </StageNote>
          <GridPanel
            data={importRows}
            columns={[
              { header: 'Case No.', field: 'caseNo' },
              { header: 'Parties', field: 'title' },
              { header: 'Date in System', cell: r => dateCell(r.current) },
              {
                header: 'Date in Excel',
                cell: r => <b>{formatDate(r.nextDate)}</b>,
              },
            ]}
          />
        </div>
      </FormPopup>
    </FormPage>
  );
}
