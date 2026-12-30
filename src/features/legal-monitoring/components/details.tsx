import { GridPanel, PreviewField, PreviewSection } from 'shared/new-components';
import { useLegalStore } from '../store';
import { caseNo, formatDate, inr } from '../utils';
import {
  BILL_FLOW,
  BILL_STEPS,
  CASE_FLOW,
  CASE_STEPS,
  OPINION_FLOW,
  OPINION_STEPS,
  STATE_FLOW,
  STATE_STEPS,
} from '../workflow';
import {
  useLookups,
  type BillRow,
  type CaseRow,
  type OpinionRow,
  type StateRow,
} from './hooks';
import { Chip, DocList, FlowTracker, HistoryList, StageBadge } from './ui';

const yesNo = (date?: string) =>
  date ? `Yes — ${formatDate(date)}` : 'Not yet';

export function CaseFlags({ row }: { row: CaseRow }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {row.isContempt && <Chip label="Contempt" tone="red" />}
      {row.critical && <Chip label="Critical" tone="amber" />}
      {row.davvRole === 'Formal Party' && (
        <Chip label="Formal party" tone="slate" />
      )}
      {row.filedByDavv && <Chip label="Filed by DAVV" tone="blue" />}
      {row.groupId && <Chip label="Similar group" tone="purple" />}
    </span>
  );
}

/**
 * Everything about one court case. `forAdvocate` hides what an advocate must
 * not see: other advocates' similar cases and the internal file notes.
 */
export function CaseDetails({
  row,
  forAdvocate = false,
}: {
  row: CaseRow;
  forAdvocate?: boolean;
}) {
  const cases = useLegalStore(s => s.cases);
  const look = useLookups();
  const flow = CASE_FLOW[row.stage];
  const linked = cases.find(c => c.id === row.linkedCaseId);
  const appeals = cases.filter(c => c.linkedCaseId === row.id);
  const similar = row.groupId
    ? cases.filter(
        c =>
          c.groupId === row.groupId &&
          c.id !== row.id &&
          (!forAdvocate || c.advocateId === row.advocateId)
      )
    : [];

  return (
    <div className="flex flex-col gap-4">
      <FlowTracker
        steps={CASE_STEPS}
        active={flow.step}
        owner={flow.owner}
        pending={flow.pending}
      />

      <PreviewSection
        title="Case Identity"
        headerAction={<CaseFlags row={row} />}
      >
        <PreviewField label="Case No." value={row.caseNo} />
        <PreviewField label="Court" value={row.court} />
        <PreviewField label="Bench" value={row.bench} />
        <PreviewField
          label="Stage"
          value={<StageBadge stage={row.stage} owner={flow.owner} />}
        />
        <PreviewField label="Subject" value={row.subjectText} />
        <PreviewField label="Received On" value={formatDate(row.receivedOn)} />
        <PreviewField label="DAVV's Role" value={row.davvRole} />
        <PreviewField
          label="DAVV Respondent No."
          value={row.davvRespondentNo}
        />
        <PreviewField label="Brief" value={row.brief} fullWidth />
      </PreviewSection>

      <PreviewSection title="Parties">
        <PreviewField
          label={`Petitioner(s) — ${row.petitioners.length}`}
          value={
            <ol className="list-decimal pl-4">
              {row.petitioners.map(id => (
                <li key={id}>{look.partyName(id)}</li>
              ))}
            </ol>
          }
          fullWidth
        />
        <PreviewField
          label={`Respondent(s) — ${row.respondents.length}`}
          value={
            <ol className="list-decimal pl-4">
              {row.respondents.map(id => (
                <li key={id}>{look.partyName(id)}</li>
              ))}
            </ol>
          }
          fullWidth
        />
      </PreviewSection>

      <PreviewSection title="People, Order and Progress">
        <PreviewField label="Advocate" value={row.advocateName} />
        <PreviewField
          label="Officer-in-Charge (OIC)"
          value={look.officerName(row.oicId)}
        />
        <PreviewField label="Order Date" value={formatDate(row.orderDate)} />
        <PreviewField label="Outward No." value={row.outwardNo || '—'} />
        <PreviewField
          label="Sent to Advocate"
          value={formatDate(row.sentToAdvocateOn)}
        />
        <PreviewField
          label="Vakalatnama Filed"
          value={yesNo(row.vakalatnamaFiledOn)}
        />
        <PreviewField
          label="Reply Filed"
          value={
            row.filedByDavv
              ? 'Not applicable — case filed by DAVV'
              : yesNo(row.replyFiledOn)
          }
        />
        <PreviewField
          label="State Reply"
          value={row.stateReplyNeeded ? 'Needed' : 'Not needed'}
        />
        <PreviewField
          label="Next Hearing"
          value={formatDate(row.nextHearing)}
        />
      </PreviewSection>

      {row.result && (
        <PreviewSection title="Result">
          <PreviewField
            label="Final Order Date"
            value={formatDate(row.finalOrderDate)}
          />
          <PreviewField
            label="Result"
            value={
              <Chip
                label={`${row.result === 'In Favour' ? 'In favour of' : 'Against'} DAVV`}
                tone={row.result === 'In Favour' ? 'green' : 'red'}
              />
            }
          />
          <PreviewField label="Next Action" value={row.decision ?? '—'} />
          {row.complianceNote && (
            <PreviewField
              label="Compliance"
              value={row.complianceNote}
              fullWidth
            />
          )}
        </PreviewSection>
      )}

      {(linked || appeals.length > 0 || similar.length > 0) && (
        <PreviewSection title="Linked Cases">
          {linked && (
            <PreviewField
              label="Arises from"
              value={`${caseNo(linked)} — ${linked.result ?? linked.stage}`}
            />
          )}
          {appeals.length > 0 && (
            <PreviewField
              label="Appeal / further case"
              value={appeals.map(caseNo).join(', ')}
            />
          )}
          {similar.length > 0 && (
            <PreviewField
              label={`Similar cases — ${row.groupId}`}
              value={similar.map(caseNo).join(', ')}
              fullWidth
            />
          )}
        </PreviewSection>
      )}

      <PreviewSection title={`Hearings (${row.hearings.length})`}>
        <div className="col-span-full">
          <GridPanel
            data={[...row.hearings].reverse()}
            columns={[
              {
                header: 'Hearing Date',
                cell: h => <span>{formatDate(h.date)}</span>,
              },
              { header: 'What Happened', field: 'remarks' },
              {
                header: 'Next Date',
                cell: h => <span>{formatDate(h.nextDate)}</span>,
              },
            ]}
          />
        </div>
      </PreviewSection>

      <PreviewSection title="Documents">
        <div className="col-span-full">
          <DocList docs={row.documents} />
        </div>
      </PreviewSection>

      {!forAdvocate && (
        <PreviewSection title="File Movement">
          <div className="col-span-full">
            <HistoryList history={row.history} />
          </div>
        </PreviewSection>
      )}
    </div>
  );
}

export function StateDetails({ row }: { row: StateRow }) {
  const flow = STATE_FLOW[row.stage];
  return (
    <div className="flex flex-col gap-4">
      <FlowTracker
        steps={STATE_STEPS}
        active={flow.step}
        owner={flow.owner}
        pending={flow.pending}
      />
      <PreviewSection title="State's Letter">
        <PreviewField label="Letter No." value={row.letterNo} />
        <PreviewField label="Letter Date" value={formatDate(row.letterDate)} />
        <PreviewField
          label="Date Received"
          value={formatDate(row.receivedOn)}
        />
        <PreviewField label="Case No." value={row.caseNo} />
        <PreviewField label="Parties" value={row.title} />
        <PreviewField label="Subject" value={row.subject} />
      </PreviewSection>
      <PreviewSection title="Reply on Behalf of the State">
        <PreviewField
          label="Coordinator (DAVV's OIC)"
          value={row.coordinatorName}
        />
        <PreviewField
          label="Marked to (Govt. Advocate)"
          value={row.govAdvocate ?? '—'}
        />
        <PreviewField label="Marking Date" value={formatDate(row.markedOn)} />
        <PreviewField
          label="Reply Filed Date"
          value={formatDate(row.replyFiledOn)}
        />
      </PreviewSection>
      <PreviewSection title="File Movement">
        <div className="col-span-full">
          <HistoryList history={row.history} />
        </div>
      </PreviewSection>
    </div>
  );
}

export function OpinionDetails({
  row,
  forAdvocate = false,
}: {
  row: OpinionRow;
  forAdvocate?: boolean;
}) {
  const flow = OPINION_FLOW[row.stage];
  return (
    <div className="flex flex-col gap-4">
      <FlowTracker
        steps={OPINION_STEPS}
        active={flow.step}
        owner={flow.owner}
        pending={flow.pending}
      />
      <PreviewSection title="Request">
        <PreviewField label="File No." value={row.serial} />
        <PreviewField label="Type" value={row.kind} />
        <PreviewField label="Department" value={row.department} />
        <PreviewField label="Requested By" value={row.requestedBy} />
        <PreviewField
          label="Requested On"
          value={formatDate(row.requestedOn)}
        />
        <PreviewField label="Related Case" value={row.relatedCaseNo} />
        <PreviewField label="Subject / Person" value={row.subject} fullWidth />
        <PreviewField label="Details" value={row.details} fullWidth />
      </PreviewSection>
      <PreviewSection title="Opinion">
        <PreviewField label="Advocate" value={row.advocateName} />
        <PreviewField label="Sent Date" value={formatDate(row.sentOn)} />
        <PreviewField
          label="Received Date"
          value={formatDate(row.receivedOn)}
        />
        {row.opinionText && (
          <PreviewField
            label="Opinion Given"
            value={row.opinionText}
            fullWidth
          />
        )}
        {row.actionTaken && (
          <PreviewField
            label="Action Taken by Department"
            value={row.actionTaken}
            fullWidth
          />
        )}
      </PreviewSection>
      <PreviewSection title="Documents">
        <div className="col-span-full">
          <DocList docs={row.documents} />
        </div>
      </PreviewSection>
      {!forAdvocate && (
        <PreviewSection title="File Movement">
          <div className="col-span-full">
            <HistoryList history={row.history} />
          </div>
        </PreviewSection>
      )}
    </div>
  );
}

/** Bill summary: bill amount, TDS, net amount, PAN and bank details. */
export function BillDetails({ row }: { row: BillRow }) {
  const advocate = useLegalStore(s => s.advocates).find(
    a => a.id === row.advocateId
  );
  const rate = useLegalStore(s => s.rates).find(r => r.id === row.rateId);
  const flow = BILL_FLOW[row.stage];
  const checked = row.gross > 0;
  return (
    <div className="flex flex-col gap-4">
      <FlowTracker
        steps={BILL_STEPS}
        active={flow.step}
        owner={flow.owner}
        pending={flow.pending}
      />
      <PreviewSection title="Bill">
        <PreviewField label="Bill No." value={row.billNo} />
        <PreviewField label="Bill Date" value={formatDate(row.billDate)} />
        <PreviewField label="Advocate" value={row.advocateName} />
        <PreviewField
          label={row.kind === 'Case' ? 'Case No.' : 'Opinion File No.'}
          value={row.reference}
        />
        <PreviewField label="Matter" value={row.referenceTitle} fullWidth />
        <PreviewField label="Amount Claimed" value={inr(row.claimed)} />
        {row.objection && (
          <PreviewField
            label="Audit Objection"
            value={row.objection}
            fullWidth
          />
        )}
      </PreviewSection>
      <PreviewSection
        title="Bill Summary"
        subtitle={
          checked ? undefined : 'Filled when the Legal Cell checks the rate.'
        }
      >
        <PreviewField label="Rate Applied" value={rate?.work ?? '—'} />
        <PreviewField
          label="Similar-case Rule"
          value={row.similar ? '20% of the fee applied' : 'Not applied'}
        />
        <PreviewField label="Fee" value={checked ? inr(row.fee) : '—'} />
        <PreviewField
          label="Expenses"
          value={checked ? inr(row.expenses) : '—'}
        />
        <PreviewField
          label="Bill Amount"
          value={checked ? inr(row.gross) : '—'}
        />
        <PreviewField label="TDS (10%)" value={checked ? inr(row.tds) : '—'} />
        <PreviewField
          label="Net Payable"
          value={checked ? <b>{inr(row.net)}</b> : '—'}
        />
      </PreviewSection>
      <PreviewSection title="Payment Details">
        <PreviewField label="PAN" value={advocate?.pan || 'Not available'} />
        <PreviewField label="Bank" value={advocate?.bankName || '—'} />
        <PreviewField label="Account No." value={advocate?.accountNo || '—'} />
        <PreviewField label="IFSC" value={advocate?.ifsc || '—'} />
        <PreviewField label="Voucher No." value={row.voucherNo ?? '—'} />
        <PreviewField label="UTR / Reference" value={row.utr ?? '—'} />
        <PreviewField label="Paid On" value={formatDate(row.paidOn)} />
      </PreviewSection>
      <PreviewSection title="File Movement">
        <div className="col-span-full">
          <HistoryList history={row.history} />
        </div>
      </PreviewSection>
    </div>
  );
}
