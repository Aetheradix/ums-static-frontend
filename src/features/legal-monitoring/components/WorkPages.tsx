import { useState } from 'react';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import { FormCard, FormPage } from 'shared/new-components';
import { useCaseActions } from '../actions/caseActions';
import {
  useBillActions,
  useOpinionActions,
  useStateActions,
} from '../actions/otherActions';
import { useLegalStore } from '../store';
import type { BillStage, Role } from '../types';
import { opt, todayIso } from '../utils';
import ActionDialog from './ActionDialog';
import { BillGrid, CaseGrid, OpinionGrid, StateGrid } from './grids';
import { crumbs, useCaseRows } from './hooks';
import { useScopedRows } from './queues';
import { LoginBar, StageNote } from './ui';
import { QueueTabs, useWork } from './work';

interface PageProps {
  role: Role;
  title: string;
  description: string;
  note?: string;
}

// ---------- Court cases (every login except Legal Cell Staff) ----------

export function CaseWorkPage({ role, title, description, note }: PageProps) {
  const { cases } = useScopedRows(role);
  const work = useWork(useCaseActions(role));
  const forAdvocate = role === 'advocate';
  return (
    <FormPage
      title={title}
      description={description}
      breadcrumbs={crumbs(role, title)}
      headerAction={<LoginBar role={role} />}
    >
      {note && <StageNote>{note}</StageNote>}
      <FormCard title="Court Cases" icon="briefcase">
        <QueueTabs
          rows={cases}
          role={role}
          allLabel={
            role === 'ar' || role === 'registrar' ? 'All Cases' : 'My Cases'
          }
        >
          {(rows, mine) => (
            <CaseGrid
              rows={rows}
              actions={work.buttons}
              forAdvocate={forAdvocate}
              show={
                mine
                  ? forAdvocate
                    ? ['oic', 'next']
                    : ['advocate', 'oic']
                  : forAdvocate
                    ? ['oic', 'next', 'pending']
                    : ['advocate', 'next', 'result', 'pending']
              }
            />
          )}
        </QueueTabs>
      </FormCard>
      {work.dialog}
    </FormPage>
  );
}

// ---------- Reply on behalf of the State ----------

export function StateReplyPage({ role, title, description, note }: PageProps) {
  const { states } = useScopedRows(role);
  const allCases = useCaseRows();
  const addStateReply = useLegalStore(s => s.addStateReply);
  const work = useWork(useStateActions(role));
  const [adding, setAdding] = useState(false);

  // Cases where the State is also a party and no letter is entered yet.
  const eligible = allCases.filter(
    c =>
      !c.result &&
      (c.stateReplyNeeded ||
        c.respondents.some(r => r === 'R04' || r === 'R05')) &&
      !states.some(s => s.caseId === c.id)
  );

  return (
    <FormPage
      title={title}
      description={description}
      breadcrumbs={crumbs(role, title)}
      headerAction={<LoginBar role={role} />}
    >
      {note && <StageNote>{note}</StageNote>}
      <FormCard title="State Reply Register" icon="building">
        <QueueTabs rows={states} role={role} allLabel="All State Letters">
          {rows => (
            <StateGrid
              rows={rows}
              actions={work.buttons}
              toolbar={
                role === 'staff' ? (
                  <Button
                    label="Enter State Letter"
                    icon="plus"
                    variant="primary"
                    onClick={() => setAdding(true)}
                  />
                ) : undefined
              }
            />
          )}
        </QueueTabs>
      </FormCard>
      {work.dialog}

      <ActionDialog
        visible={adding}
        onHide={() => setAdding(false)}
        title="Enter the State's Letter"
        note="The State authorises DAVV's Registrar to file the State's reply also. The letter is linked to the case in the register."
        fields={[
          {
            key: 'letterNo',
            label: 'Letter No.',
            type: 'text',
            required: true,
          },
          {
            key: 'letterDate',
            label: 'Letter Date',
            type: 'date',
            required: true,
            noFuture: true,
          },
          {
            key: 'receivedOn',
            label: 'Date Received',
            type: 'date',
            required: true,
            noFuture: true,
          },
          {
            key: 'caseId',
            label: 'Case No.',
            type: 'select',
            required: true,
            subLabel: 'Cases where the State is also a party',
            options: eligible.map(c => ({
              id: c.id,
              text: `${c.caseNo} — ${c.title}`,
            })),
          },
          { key: 'file', label: "State's Letter (scanned copy)", type: 'file' },
        ]}
        initial={{ receivedOn: todayIso() }}
        submitLabel="Save and Send to Assistant Registrar"
        onSubmit={v => {
          const c = allCases.find(x => x.id === v.caseId);
          const error = addStateReply({
            letterNo: v.letterNo,
            letterDate: v.letterDate,
            receivedOn: v.receivedOn,
            caseId: v.caseId,
            subject: c?.subjectText ?? '',
          });
          if (error) return error;
          ToastService.success(
            `Letter ${v.letterNo} entered for ${c?.caseNo}. Sent to the Assistant Registrar for the coordinator order.`
          );
          setAdding(false);
        }}
      />
    </FormPage>
  );
}

// ---------- Legal opinion / agreement check ----------

export function OpinionPage({ role, title, description, note }: PageProps) {
  const { opinions, cases, officer } = useScopedRows(role);
  const addOpinion = useLegalStore(s => s.addOpinion);
  const work = useWork(useOpinionActions(role));
  const [adding, setAdding] = useState(false);

  return (
    <FormPage
      title={title}
      description={description}
      breadcrumbs={crumbs(role, title)}
      headerAction={<LoginBar role={role} />}
    >
      {note && <StageNote>{note}</StageNote>}
      <FormCard title="Legal Opinion Register" icon="comments">
        <QueueTabs
          rows={opinions}
          role={role}
          allLabel={
            role === 'department' || role === 'advocate'
              ? 'My Files'
              : 'All Opinion Files'
          }
        >
          {rows => (
            <OpinionGrid
              rows={rows}
              actions={work.buttons}
              forAdvocate={role === 'advocate'}
              toolbar={
                role === 'department' ? (
                  <Button
                    label="New Opinion Request"
                    icon="plus"
                    variant="primary"
                    onClick={() => setAdding(true)}
                  />
                ) : undefined
              }
            />
          )}
        </QueueTabs>
      </FormCard>
      {work.dialog}

      <ActionDialog
        visible={adding}
        onHide={() => setAdding(false)}
        title="Request a Legal Opinion"
        subtitle={officer ? `${officer.department} · ${officer.name}` : ''}
        note="Use this for matters that are not in court but need an advocate's advice, or for checking an agreement. The request goes to the Registrar for approval."
        fields={[
          {
            key: 'subject',
            label: "Subject or Person's Name",
            type: 'text',
            required: true,
            full: true,
          },
          {
            key: 'kind',
            label: 'Type',
            type: 'select',
            required: true,
            options: opt(['Opinion', 'Agreement']),
          },
          {
            key: 'relatedCaseId',
            label: 'Related Case (if any)',
            type: 'select',
            options: [
              { id: '', text: 'None — matter is not in court' },
              ...cases.map(c => ({ id: c.id, text: c.caseNo })),
            ],
          },
          {
            key: 'details',
            label: 'Point on Which Opinion Is Needed',
            type: 'textarea',
            rows: 4,
            required: true,
            full: true,
          },
          { key: 'file', label: 'Notesheet and Papers', type: 'file' },
        ]}
        initial={{ kind: 'Opinion', relatedCaseId: '' }}
        submitLabel="Send to Registrar"
        submitIcon="send"
        onSubmit={v => {
          if (!officer) return 'Select the officer you are signed in as.';
          const created = addOpinion({
            subject: v.subject,
            kind: v.kind as 'Opinion' | 'Agreement',
            department: officer.department,
            requestedBy: officer.name,
            details: v.details,
            relatedCaseId: v.relatedCaseId || undefined,
          });
          ToastService.success(
            `Request ${created.serial} sent to the Registrar for approval.`
          );
          setAdding(false);
        }}
      />
    </FormPage>
  );
}

// ---------- Bills ----------

export function BillPage({
  role,
  title,
  description,
  note,
  only,
}: PageProps & { only?: BillStage[] }) {
  const scoped = useScopedRows(role);
  const addBill = useLegalStore(s => s.addBill);
  const advocateId = useLegalStore(s => s.currentAdvocateId);
  const work = useWork(useBillActions(role));
  const [adding, setAdding] = useState(false);

  const bills = only
    ? scoped.bills.filter(b => only.includes(b.stage))
    : scoped.bills;

  // An advocate bills a case after its final order, or an opinion once given.
  const billable = [
    ...scoped.cases
      .filter(c => c.result && !scoped.bills.some(b => b.caseId === c.id))
      .map(c => ({ id: `case:${c.id}`, text: `${c.caseNo} — ${c.title}` })),
    ...scoped.opinions
      .filter(
        o => o.opinionText && !scoped.bills.some(b => b.opinionId === o.id)
      )
      .map(o => ({ id: `op:${o.id}`, text: `${o.serial} — ${o.subject}` })),
  ];

  const grid = (rows: typeof bills) => (
    <BillGrid
      rows={rows}
      actions={work.buttons}
      forAdvocate={role === 'advocate'}
      toolbar={
        role === 'advocate' ? (
          <Button
            label="Submit Bill"
            icon="plus"
            variant="primary"
            onClick={() => setAdding(true)}
          />
        ) : undefined
      }
    />
  );

  return (
    <FormPage
      title={title}
      description={description}
      breadcrumbs={crumbs(role, title)}
      headerAction={<LoginBar role={role} />}
    >
      {note && <StageNote>{note}</StageNote>}
      <FormCard title={only ? title : 'Bill Register'} icon="wallet">
        {only ? (
          grid(bills)
        ) : (
          <QueueTabs
            rows={bills}
            role={role}
            allLabel={
              role === 'department' || role === 'advocate'
                ? 'My Bills'
                : 'All Bills'
            }
          >
            {rows => grid(rows)}
          </QueueTabs>
        )}
      </FormCard>
      {work.dialog}

      <ActionDialog
        visible={adding}
        onHide={() => setAdding(false)}
        title="Submit Bill"
        note="A case bill is submitted after the final order and first goes to the Officer-in-Charge. A legal opinion bill goes straight to the Legal Cell."
        fields={[
          {
            key: 'ref',
            label: 'Bill For',
            type: 'select',
            required: true,
            full: true,
            subLabel: 'Your disposed cases and opinions given, not yet billed',
            options: billable,
          },
          { key: 'billNo', label: 'Bill No.', type: 'text', required: true },
          {
            key: 'billDate',
            label: 'Bill Date',
            type: 'date',
            required: true,
            noFuture: true,
          },
          {
            key: 'claimed',
            label: 'Amount Claimed (₹)',
            type: 'number',
            required: true,
          },
          { key: 'file', label: 'Bill (scanned copy)', type: 'file' },
        ]}
        initial={{ billDate: todayIso() }}
        submitLabel="Submit Bill"
        submitIcon="send"
        onSubmit={v => {
          const [kind, id] = v.ref.split(':');
          const created = addBill({
            billNo: v.billNo,
            billDate: v.billDate,
            advocateId,
            kind: kind === 'case' ? 'Case' : 'Opinion',
            caseId: kind === 'case' ? id : undefined,
            opinionId: kind === 'op' ? id : undefined,
            claimed: Number(v.claimed),
          });
          ToastService.success(
            created.kind === 'Case'
              ? `Bill ${v.billNo} submitted. Sent to the Officer-in-Charge for verification.`
              : `Bill ${v.billNo} submitted. Sent to the Legal Cell.`
          );
          setAdding(false);
        }}
      />
    </FormPage>
  );
}
