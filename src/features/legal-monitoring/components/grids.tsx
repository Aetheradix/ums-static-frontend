import { useState } from 'react';
import { Button } from 'shared/components/buttons';
import { FormPopup, GridPanel } from 'shared/new-components';
import { formatDate, inr } from '../utils';
import {
  BillDetails,
  CaseDetails,
  CaseFlags,
  OpinionDetails,
  StateDetails,
} from './details';
import type { BillRow, CaseRow, OpinionRow, StateRow } from './hooks';
import { Chip, StageBadge } from './ui';

type Column<T> = Controls.ColumnProps<T>;

interface GridProps<T> {
  rows: T[];
  /** Buttons for the login's own work on that row. */
  actions?: (row: T) => React.ReactNode;
  /** Extra columns, placed before the stage. */
  extra?: Column<T>[];
  toolbar?: React.ReactElement;
  pageSize?: number;
}

function ViewButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      icon="eye"
      size="small"
      variant="outlined"
      tooltip="View details"
      ariaLabel="View details"
      onClick={onClick}
    />
  );
}

const stageColumns = <
  T extends {
    stage: string;
    owner: CaseRow['owner'];
    pendingWith: string;
    pendingAction: string;
  },
>(): Column<T>[] => [
  {
    header: 'Stage',
    field: 'stage',
    sortable: true,
    cell: r => <StageBadge stage={r.stage} owner={r.owner} />,
  },
  {
    header: 'Pending With',
    field: 'pendingWith',
    sortable: true,
    cell: r => (
      <div className="flex flex-col">
        <span className="font-medium">{r.pendingWith}</span>
        {r.owner && (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {r.pendingAction}
          </span>
        )}
      </div>
    ),
  },
];

// ---------- Court cases ----------

type CaseColumnKey = 'advocate' | 'oic' | 'next' | 'result' | 'pending';

export function CaseGrid({
  rows,
  actions,
  extra = [],
  toolbar,
  pageSize = 10,
  show = ['advocate', 'oic', 'pending'],
  forAdvocate = false,
}: GridProps<CaseRow> & { show?: CaseColumnKey[]; forAdvocate?: boolean }) {
  const [viewId, setViewId] = useState<string | null>(null);
  const viewing = rows.find(r => r.id === viewId);

  const columns: Column<CaseRow>[] = [
    {
      header: 'Case No.',
      field: 'caseNo',
      sortable: true,
      cell: r => (
        <div className="flex flex-col gap-1">
          <span className="font-semibold whitespace-nowrap">{r.caseNo}</span>
          <span className="text-[11px] whitespace-nowrap text-slate-500 dark:text-slate-400">
            {r.court}
            {r.court === 'High Court' && r.bench !== 'Indore'
              ? `, ${r.bench}`
              : ''}
          </span>
          <CaseFlags row={r} />
        </div>
      ),
    },
    { header: 'Parties', field: 'title', width: '22%' },
    { header: 'Subject', field: 'subjectText', sortable: true },
    ...(show.includes('advocate')
      ? [
          {
            header: 'Advocate',
            field: 'advocateName',
            sortable: true,
          } as Column<CaseRow>,
        ]
      : []),
    ...(show.includes('oic')
      ? [{ header: 'OIC', field: 'oicName', sortable: true } as Column<CaseRow>]
      : []),
    ...(show.includes('next')
      ? [
          {
            header: 'Next Date',
            field: 'nextHearing',
            sortable: true,
            cell: r => <span>{formatDate(r.nextHearing)}</span>,
          } as Column<CaseRow>,
        ]
      : []),
    ...(show.includes('result')
      ? [
          {
            header: 'Result',
            field: 'result',
            sortable: true,
            cell: r =>
              r.result ? (
                <Chip
                  label={r.result === 'In Favour' ? 'In favour' : 'Against'}
                  tone={r.result === 'In Favour' ? 'green' : 'red'}
                />
              ) : (
                <span>Pending</span>
              ),
          } as Column<CaseRow>,
        ]
      : []),
    ...extra,
    ...(show.includes('pending')
      ? stageColumns<CaseRow>()
      : [stageColumns<CaseRow>()[0]]),
    {
      header: 'Action',
      cell: r => (
        <div className="flex flex-wrap items-center gap-1 [&_button]:whitespace-nowrap">
          <ViewButton onClick={() => setViewId(r.id)} />
          {actions?.(r)}
        </div>
      ),
    },
  ];

  return (
    <>
      <GridPanel
        data={rows}
        columns={columns}
        searchBox
        searchPlaceholder="Search case no., party, subject..."
        searchFields={[
          'caseNo',
          'title',
          'court',
          'bench',
          'subjectText',
          'advocateName',
          'oicName',
          'stage',
          'pendingWith',
        ]}
        toolbar={toolbar}
        pagination={{ rows: pageSize }}
        dataKey="id"
        rowClassName={r => (r.isContempt && !r.result ? 'lm-row-contempt' : '')}
      />
      <FormPopup
        visible={!!viewing}
        onHide={() => setViewId(null)}
        title={viewing ? viewing.caseNo : 'Case'}
        subtitle={viewing?.title}
        size="xl"
      >
        {viewing && <CaseDetails row={viewing} forAdvocate={forAdvocate} />}
      </FormPopup>
    </>
  );
}

// ---------- State replies ----------

export function StateGrid({
  rows,
  actions,
  toolbar,
  pageSize = 10,
}: GridProps<StateRow>) {
  const [viewId, setViewId] = useState<string | null>(null);
  const viewing = rows.find(r => r.id === viewId);
  return (
    <>
      <GridPanel
        data={rows}
        columns={[
          { header: 'Letter No.', field: 'letterNo', sortable: true },
          {
            header: 'Letter Date',
            field: 'letterDate',
            sortable: true,
            cell: r => <span>{formatDate(r.letterDate)}</span>,
          },
          {
            header: 'Received',
            field: 'receivedOn',
            sortable: true,
            cell: r => <span>{formatDate(r.receivedOn)}</span>,
          },
          {
            header: 'Case No.',
            field: 'caseNo',
            sortable: true,
            cell: r => (
              <div className="flex flex-col">
                <span className="font-semibold whitespace-nowrap">
                  {r.caseNo}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {r.title}
                </span>
              </div>
            ),
          },
          { header: 'Subject', field: 'subject' },
          { header: 'Coordinator', field: 'coordinatorName' },
          {
            header: 'Marked To',
            field: 'govAdvocate',
            cell: r => (
              <div className="flex flex-col">
                <span>{r.govAdvocate ?? '—'}</span>
                {r.markedOn && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatDate(r.markedOn)}
                  </span>
                )}
              </div>
            ),
          },
          {
            header: 'Reply Filed',
            field: 'replyFiledOn',
            cell: r => <span>{formatDate(r.replyFiledOn)}</span>,
          },
          ...stageColumns<StateRow>(),
          {
            header: 'Action',
            cell: r => (
              <div className="flex flex-wrap items-center gap-1 [&_button]:whitespace-nowrap">
                <ViewButton onClick={() => setViewId(r.id)} />
                {actions?.(r)}
              </div>
            ),
          },
        ]}
        searchBox
        searchPlaceholder="Search letter no., case no., subject..."
        searchFields={[
          'letterNo',
          'caseNo',
          'title',
          'subject',
          'coordinatorName',
          'govAdvocate',
          'stage',
        ]}
        toolbar={toolbar}
        pagination={{ rows: pageSize }}
        dataKey="id"
      />
      <FormPopup
        visible={!!viewing}
        onHide={() => setViewId(null)}
        title="Reply on Behalf of the State"
        subtitle={viewing ? `${viewing.letterNo} · ${viewing.caseNo}` : ''}
        size="xl"
      >
        {viewing && <StateDetails row={viewing} />}
      </FormPopup>
    </>
  );
}

// ---------- Legal opinions ----------

export function OpinionGrid({
  rows,
  actions,
  toolbar,
  pageSize = 10,
  forAdvocate = false,
}: GridProps<OpinionRow> & { forAdvocate?: boolean }) {
  const [viewId, setViewId] = useState<string | null>(null);
  const viewing = rows.find(r => r.id === viewId);
  return (
    <>
      <GridPanel
        data={rows}
        columns={[
          { header: 'File No.', field: 'serial', sortable: true },
          { header: 'Subject / Person', field: 'subject' },
          {
            header: 'Type',
            field: 'kind',
            sortable: true,
            cell: r => (
              <Chip
                label={r.kind}
                tone={r.kind === 'Agreement' ? 'purple' : 'blue'}
              />
            ),
          },
          { header: 'Department', field: 'department', sortable: true },
          ...(forAdvocate
            ? []
            : [
                {
                  header: 'Advocate',
                  field: 'advocateName',
                  sortable: true,
                } as Column<OpinionRow>,
              ]),
          {
            header: 'Sent',
            field: 'sentOn',
            cell: r => <span>{formatDate(r.sentOn)}</span>,
          },
          {
            header: 'Received',
            field: 'receivedOn',
            cell: r => <span>{formatDate(r.receivedOn)}</span>,
          },
          { header: 'Related Case', field: 'relatedCaseNo' },
          ...stageColumns<OpinionRow>(),
          {
            header: 'Action',
            cell: r => (
              <div className="flex flex-wrap items-center gap-1 [&_button]:whitespace-nowrap">
                <ViewButton onClick={() => setViewId(r.id)} />
                {actions?.(r)}
              </div>
            ),
          },
        ]}
        searchBox
        searchPlaceholder="Search file no., subject, department..."
        searchFields={[
          'serial',
          'subject',
          'kind',
          'department',
          'advocateName',
          'relatedCaseNo',
          'stage',
        ]}
        toolbar={toolbar}
        pagination={{ rows: pageSize }}
        dataKey="id"
      />
      <FormPopup
        visible={!!viewing}
        onHide={() => setViewId(null)}
        title={viewing ? `Legal Opinion ${viewing.serial}` : 'Legal Opinion'}
        subtitle={viewing?.subject}
        size="xl"
      >
        {viewing && <OpinionDetails row={viewing} forAdvocate={forAdvocate} />}
      </FormPopup>
    </>
  );
}

// ---------- Bills ----------

export function BillGrid({
  rows,
  actions,
  toolbar,
  pageSize = 10,
  forAdvocate = false,
}: GridProps<BillRow> & { forAdvocate?: boolean }) {
  const [viewId, setViewId] = useState<string | null>(null);
  const viewing = rows.find(r => r.id === viewId);
  const money = (n: number) => <span>{n > 0 ? inr(n) : '—'}</span>;
  return (
    <>
      <GridPanel
        data={rows}
        columns={[
          { header: 'Bill No.', field: 'billNo', sortable: true },
          {
            header: 'Bill Date',
            field: 'billDate',
            sortable: true,
            cell: r => <span>{formatDate(r.billDate)}</span>,
          },
          ...(forAdvocate
            ? []
            : [
                {
                  header: 'Advocate',
                  field: 'advocateName',
                  sortable: true,
                  cell: r => (
                    <div className="flex flex-col gap-1">
                      <span>{r.advocateName}</span>
                      {!r.pan && <Chip label="PAN missing" tone="red" />}
                    </div>
                  ),
                } as Column<BillRow>,
              ]),
          {
            header: 'For',
            field: 'reference',
            sortable: true,
            cell: r => (
              <div className="flex flex-col gap-1">
                <span className="font-semibold whitespace-nowrap">
                  {r.reference}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {r.referenceTitle}
                </span>
                {r.similar && <Chip label="Similar case 20%" tone="purple" />}
              </div>
            ),
          },
          {
            header: 'Claimed',
            field: 'claimed',
            sortable: true,
            cell: r => money(r.claimed),
          },
          {
            header: 'Bill Amount',
            field: 'gross',
            sortable: true,
            cell: r => money(r.gross),
          },
          { header: 'TDS 10%', field: 'tds', cell: r => money(r.tds) },
          {
            header: 'Net Payable',
            field: 'net',
            sortable: true,
            cell: r => <b>{money(r.net)}</b>,
          },
          ...stageColumns<BillRow>(),
          {
            header: 'Action',
            cell: r => (
              <div className="flex flex-wrap items-center gap-1 [&_button]:whitespace-nowrap">
                <ViewButton onClick={() => setViewId(r.id)} />
                {actions?.(r)}
              </div>
            ),
          },
        ]}
        searchBox
        searchPlaceholder="Search bill no., advocate, case no...."
        searchFields={[
          'billNo',
          'advocateName',
          'reference',
          'referenceTitle',
          'stage',
          'voucherNo',
          'utr',
        ]}
        toolbar={toolbar}
        pagination={{ rows: pageSize }}
        dataKey="id"
      />
      <FormPopup
        visible={!!viewing}
        onHide={() => setViewId(null)}
        title={viewing ? `Bill ${viewing.billNo}` : 'Bill'}
        subtitle={
          viewing ? `${viewing.reference} · ${viewing.advocateName}` : ''
        }
        size="xl"
      >
        {viewing && <BillDetails row={viewing} />}
      </FormPopup>
    </>
  );
}
