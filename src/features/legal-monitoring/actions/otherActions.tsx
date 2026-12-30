import { PreviewField, PreviewSection } from 'shared/new-components';
import type { BillRow, OpinionRow, StateRow } from '../components/hooks';
import { StageNote } from '../components/ui';
import type { WorkAction } from '../components/work';
import { useLegalStore } from '../store';
import { buildCoordinatorOrder } from '../templates';
import type { Role } from '../types';
import { billAmounts, caseNo, caseTitle, inr, opt, todayIso } from '../utils';

const paper =
  'lm-order-paper rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

// ============================================================
//  Reply on behalf of the State
// ============================================================

export function useStateActions(role: Role): WorkAction<StateRow>[] {
  const moveState = useLegalStore(s => s.moveState);
  const cases = useLegalStore(s => s.cases);
  const parties = useLegalStore(s => s.parties);
  const officers = useLegalStore(s => s.officers);

  const coordinatorOrder = (r: StateRow) => {
    const c = cases.find(x => x.id === r.caseId);
    return buildCoordinatorOrder(
      {
        caseNo: r.caseNo,
        title: c ? caseTitle(c, parties) : r.title,
        court: c?.court ?? '',
        bench: c?.bench ?? '',
      },
      r.letterNo,
      officers.find(o => o.id === (r.coordinatorId ?? c?.oicId))
    );
  };

  switch (role) {
    case 'staff':
      return [
        {
          label: 'Enter Govt. Advocate',
          icon: 'user-edit',
          when: r => r.stage === 'Marking Pending',
          title: 'Marked to a Government Advocate',
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          note: () =>
            "The letter and court file were taken to the Additional Advocate General's office. Enter the Government Advocate named there and the marking date.",
          fields: () => [
            {
              key: 'govAdvocate',
              label: 'Marked To (Government Advocate)',
              type: 'text',
              required: true,
            },
            {
              key: 'markedOn',
              label: 'Marking Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
          ],
          initial: () => ({ markedOn: todayIso() }),
          submit: (r, v) =>
            moveState(r.id, {
              stage: 'Reply To Put Up',
              by: 'staff',
              action: 'Marked to Government Advocate',
              remarks: v.govAdvocate,
              patch: { govAdvocate: v.govAdvocate, markedOn: v.markedOn },
            }),
          done: r =>
            `${r.caseNo}: marking entered. Sent to the Assistant Registrar.`,
        },
        {
          label: 'Enter Filed Date',
          icon: 'calendar',
          when: r => r.stage === 'To File',
          title: 'State Reply Filed',
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          fields: () => [
            {
              key: 'date',
              label: 'Reply Filed Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
          ],
          initial: () => ({ date: todayIso() }),
          submit: (r, v) =>
            moveState(r.id, {
              stage: 'Filed',
              by: 'staff',
              action: 'State reply filed',
              patch: { replyFiledOn: v.date },
            }),
          done: r =>
            `${r.caseNo}: State reply filed. The case continues with its hearings.`,
        },
      ];

    case 'ar':
      return [
        {
          label: 'Prepare Coordinator Order',
          icon: 'file-edit',
          when: r => r.stage === 'Letter Entered',
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          note: () =>
            "DAVV's Officer-in-Charge for this case is made the Coordinator for the State's reply.",
          preview: r => <div className={paper}>{coordinatorOrder(r)}</div>,
          submitLabel: 'Send to Registrar for Signature',
          submit: r => {
            const oicId = cases.find(c => c.id === r.caseId)?.oicId;
            if (!oicId)
              return 'The OIC is not yet named for this case. The Registrar must name the advocate and OIC first.';
            moveState(r.id, {
              stage: 'Coordinator Order With Registrar',
              by: 'ar',
              action: 'Coordinator order prepared',
              patch: { coordinatorId: oicId },
            });
          },
          done: r => `${r.caseNo}: coordinator order sent to the Registrar.`,
        },
        {
          label: 'Put Up Reply',
          icon: 'file-export',
          when: r => r.stage === 'Reply To Put Up',
          title: "Put Up DAVV's Reply as the State's Reply",
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          note: r => {
            const c = cases.find(x => x.id === r.caseId);
            return c?.replyFiledOn
              ? "DAVV's own reply is filed in this case. It is adopted for the State. Only the Registrar can sign it."
              : "DAVV's own reply is not yet filed in this case. The State reply is normally adopted from it — put up only if the draft is ready.";
          },
          tone: 'warning',
          fields: () => [
            { key: 'file', label: 'State Reply (draft)', type: 'file' },
            {
              key: 'remarks',
              label: 'Notesheet',
              type: 'textarea',
              full: true,
            },
          ],
          submitLabel: 'Send to Registrar',
          submit: (r, v) =>
            moveState(r.id, {
              stage: 'Reply With Registrar',
              by: 'ar',
              action: "DAVV's reply put up as the State's reply",
              remarks: v.remarks || undefined,
            }),
          done: r => `${r.caseNo}: State reply put up to the Registrar.`,
        },
      ];

    case 'registrar':
      return [
        {
          label: 'Sign Coordinator Order',
          icon: 'pencil',
          when: r => r.stage === 'Coordinator Order With Registrar',
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          note: () =>
            'Print and sign by hand. The OIC then sees the case in their login as Coordinator.',
          preview: r => <div className={paper}>{coordinatorOrder(r)}</div>,
          submitLabel: 'Signed — Send to Coordinator',
          submit: r =>
            moveState(r.id, {
              stage: 'With Coordinator',
              by: 'registrar',
              action: 'Coordinator order signed',
            }),
          done: r => `${r.caseNo}: order signed. Sent to ${r.coordinatorName}.`,
        },
        {
          label: 'Sign State Reply',
          icon: 'pencil',
          when: r => r.stage === 'Reply With Registrar',
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          note: () =>
            "Only the Registrar can sign the State's reply. After signing, the Legal Cell files it and enters the date.",
          fields: () => [
            { key: 'remarks', label: 'Remarks', type: 'textarea', full: true },
          ],
          submitLabel: 'Signed — Send to Legal Cell',
          submit: (r, v) =>
            moveState(r.id, {
              stage: 'To File',
              by: 'registrar',
              action: 'State reply signed',
              remarks: v.remarks || undefined,
            }),
          done: r =>
            `${r.caseNo}: State reply signed. Legal Cell will file it.`,
        },
      ];

    case 'department':
      return [
        {
          label: 'Take Charge as Coordinator',
          icon: 'check',
          when: r => r.stage === 'With Coordinator',
          subtitle: r => `${r.letterNo} · ${r.caseNo}`,
          note: () =>
            "You are the Coordinator for the State's reply in this case. The Legal Cell will now get the case marked to a Government Advocate.",
          fields: () => [
            { key: 'remarks', label: 'Remarks', type: 'text', full: true },
          ],
          submit: (r, v) =>
            moveState(r.id, {
              stage: 'Marking Pending',
              by: 'department',
              action: 'OIC took charge as Coordinator',
              remarks: v.remarks || undefined,
            }),
          done: r => `${r.caseNo}: noted. Sent back to Legal Cell Staff.`,
        },
      ];

    default:
      return [];
  }
}

// ============================================================
//  Legal opinion / agreement check
// ============================================================

export function useOpinionActions(role: Role): WorkAction<OpinionRow>[] {
  const moveOpinion = useLegalStore(s => s.moveOpinion);
  const addBill = useLegalStore(s => s.addBill);
  const advocates = useLegalStore(s => s.advocates);
  const cases = useLegalStore(s => s.cases);

  const advocateField = (label: string) => ({
    key: 'advocateId',
    label,
    type: 'select' as const,
    required: true,
    options: advocates
      .filter(a => a.active)
      .map(a => ({
        id: a.id,
        text: `${a.name} — ${a.area}, ${a.practiceYears} yrs`,
      })),
  });

  switch (role) {
    case 'registrar':
      return [
        {
          label: 'Approve Request',
          icon: 'check',
          when: r => r.stage === 'Requested',
          title: 'Approve Taking a Legal Opinion',
          subtitle: r => `${r.serial} · ${r.department}`,
          note: r => `${r.subject} — ${r.details}`,
          fields: () => [
            { key: 'remarks', label: 'Remarks', type: 'textarea', full: true },
          ],
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'Advocate To Suggest',
              by: 'registrar',
              action: 'Approved taking an opinion',
              remarks: v.remarks || undefined,
            }),
          done: r =>
            `${r.serial}: approved. Assistant Registrar will suggest an advocate.`,
          alternate: {
            label: 'Not Approved',
            icon: 'times',
            require: ['remarks'],
            submit: (r, v) =>
              moveOpinion(r.id, {
                stage: 'Rejected',
                by: 'registrar',
                action: 'Request not approved',
                remarks: v.remarks,
              }),
            done: 'Request not approved. The department can see the remarks.',
          },
        },
        {
          label: 'Name Advocate',
          icon: 'user-plus',
          when: r => r.stage === 'Advocate To Confirm',
          title: "Write the Advocate's Name",
          subtitle: r => `${r.serial} · ${r.subject}`,
          note: r =>
            `Suggested by the Assistant Registrar: ${r.advocateName}. You may keep or change the name.`,
          fields: () => [advocateField('Advocate')],
          initial: r => ({ advocateId: r.suggestedAdvocateId ?? '' }),
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'File To Send',
              by: 'registrar',
              action: 'Advocate named',
              patch: { advocateId: v.advocateId },
            }),
          done: r =>
            `${r.serial}: advocate named. Legal Cell will send the file.`,
        },
      ];

    case 'ar':
      return [
        {
          label: 'Suggest Advocate',
          icon: 'user-plus',
          when: r => r.stage === 'Advocate To Suggest',
          subtitle: r => `${r.serial} · ${r.subject}`,
          note: r =>
            r.relatedCaseId
              ? `This matter is already in court (${r.relatedCaseNo}). The same advocate is suggested.`
              : 'The matter is not in court, so an independent advocate can be suggested.',
          fields: () => [advocateField('Suggested Advocate')],
          initial: r => ({
            advocateId:
              cases.find(c => c.id === r.relatedCaseId)?.advocateId ?? '',
          }),
          submitLabel: 'Send to Registrar',
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'Advocate To Confirm',
              by: 'ar',
              action: 'Advocate suggested',
              patch: { suggestedAdvocateId: v.advocateId },
            }),
          done: r => `${r.serial}: suggestion sent to the Registrar.`,
        },
        {
          label: 'Send to Department',
          icon: 'send',
          when: r => r.stage === 'To Forward',
          title: 'Send the Opinion to the Department',
          subtitle: r => `${r.serial} · ${r.department}`,
          note: r => r.opinionText ?? '',
          fields: () => [
            {
              key: 'remarks',
              label: 'Covering Note',
              type: 'textarea',
              full: true,
            },
          ],
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'With Department',
              by: 'ar',
              action: 'Opinion sent to the department',
              remarks: v.remarks || undefined,
            }),
          done: r => `${r.serial}: original opinion sent to ${r.department}.`,
        },
      ];

    case 'staff':
      return [
        {
          label: 'Send File',
          icon: 'send',
          when: r => r.stage === 'File To Send',
          title: 'Send the File to the Advocate',
          subtitle: r => `${r.serial} · ${r.advocateName}`,
          fields: () => [
            {
              key: 'date',
              label: 'Sent Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
          ],
          initial: () => ({ date: todayIso() }),
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'With Advocate',
              by: 'staff',
              action: 'File sent to advocate',
              patch: { sentOn: v.date },
            }),
          done: r => `${r.serial}: file sent to ${r.advocateName}.`,
        },
        {
          label: 'Upload Opinion',
          icon: 'upload',
          when: r => r.stage === 'Opinion Given',
          title: 'Opinion Received',
          subtitle: r => `${r.serial} · ${r.advocateName}`,
          note: () =>
            'Upload the opinion and enter the received date. The bill, if sent with it, follows the bill process.',
          fields: () => [
            {
              key: 'date',
              label: 'Received Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
            { key: 'file', label: 'Opinion (signed copy)', type: 'file' },
          ],
          initial: () => ({ date: todayIso() }),
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'To Forward',
              by: 'staff',
              action: 'Opinion uploaded; received date entered',
              patch: { receivedOn: v.date },
              doc: {
                name: v.file || `Opinion_${r.serial.replace('/', '_')}.pdf`,
                kind: 'Opinion',
              },
            }),
          done: r =>
            `${r.serial}: opinion uploaded. Sent to the Assistant Registrar.`,
        },
      ];

    case 'advocate':
      return [
        {
          label: 'Give Opinion',
          icon: 'comment',
          when: r => r.stage === 'With Advocate',
          subtitle: r => `${r.serial} · ${r.subject}`,
          note: r => r.details,
          fields: () => [
            {
              key: 'opinion',
              label: 'Opinion',
              type: 'textarea',
              rows: 6,
              required: true,
              full: true,
            },
            { key: 'file', label: 'Signed Opinion', type: 'file' },
            {
              key: 'billNo',
              label: 'Bill No. (if sending the bill now)',
              type: 'text',
            },
            { key: 'amount', label: 'Bill Amount (₹)', type: 'number' },
          ],
          initial: () => ({ amount: '5000' }),
          submit: (r, v) => {
            moveOpinion(r.id, {
              stage: 'Opinion Given',
              by: 'advocate',
              action: 'Opinion given',
              patch: { opinionText: v.opinion },
            });
            if (v.billNo && r.advocateId)
              addBill({
                billNo: v.billNo,
                billDate: todayIso(),
                advocateId: r.advocateId,
                kind: 'Opinion',
                opinionId: r.id,
                claimed: Number(v.amount) || 5000,
              });
          },
          done: (r, v) =>
            v.billNo
              ? `${r.serial}: opinion and bill sent to the Legal Cell.`
              : `${r.serial}: opinion sent to the Legal Cell.`,
        },
      ];

    case 'department':
      return [
        {
          label: 'Record Action Taken',
          icon: 'check-circle',
          variant: 'success',
          when: r => r.stage === 'With Department',
          title: 'Act on the Opinion',
          subtitle: r => `${r.serial} · ${r.subject}`,
          note: r => r.opinionText ?? '',
          fields: () => [
            {
              key: 'action',
              label: 'Action Taken',
              type: 'textarea',
              required: true,
              full: true,
            },
          ],
          submitLabel: 'Save and Close File',
          submit: (r, v) =>
            moveOpinion(r.id, {
              stage: 'Closed',
              by: 'department',
              action: 'Action taken',
              remarks: v.action,
              patch: { actionTaken: v.action },
            }),
          done: r => `${r.serial}: action recorded. File closed.`,
        },
      ];

    default:
      return [];
  }
}

// ============================================================
//  Bills (Phase 2)
// ============================================================

export function useBillActions(role: Role): WorkAction<BillRow>[] {
  const moveBill = useLegalStore(s => s.moveBill);
  const bills = useLegalStore(s => s.bills);
  const cases = useLegalStore(s => s.cases);
  const rates = useLegalStore(s => s.rates);

  /** Same advocate already billed another case of the same group. */
  const similarTo = (r: BillRow) =>
    r.groupId
      ? bills
          .filter(b => b.id !== r.id && b.advocateId === r.advocateId)
          .map(b => cases.find(c => c.id === b.caseId))
          .find(c => c?.groupId === r.groupId)
      : undefined;

  switch (role) {
    case 'department':
      return [
        {
          label: 'Verify Bill',
          icon: 'verified',
          when: r => r.stage === 'With OIC',
          title: 'Verify the Bill',
          subtitle: r => `${r.billNo} · ${r.reference} · ${r.advocateName}`,
          note: () =>
            'Confirm that the case is over, then sign and seal the bill. It goes to the Legal Cell for the rate check.',
          fields: () => [
            { key: 'file', label: 'Signed and Sealed Bill', type: 'file' },
            { key: 'remarks', label: 'Remarks', type: 'text' },
          ],
          submitLabel: 'Case Over — Bill Verified',
          submit: (r, v) =>
            moveBill(r.id, {
              stage: 'With Legal Cell',
              by: 'department',
              action: 'Case confirmed as over; bill signed and sealed',
              remarks: v.remarks || undefined,
            }),
          done: r => `Bill ${r.billNo} verified. Sent to Legal Cell Staff.`,
        },
      ];

    case 'staff':
      return [
        {
          label: 'Check Rate',
          icon: 'calculator',
          when: r => r.stage === 'With Legal Cell',
          title: 'Check Rate and Prepare Bill Summary',
          subtitle: r => `${r.billNo} · ${r.reference} · ${r.advocateName}`,
          note: r => {
            if (r.objection) return `Audit objection: ${r.objection}`;
            const first = similarTo(r);
            return first
              ? `Similar-case rule: ${r.advocateName} has already billed ${caseNo(first)} of the same group, so this case gets 20% of the fee. Expenses are paid in full.`
              : 'Pick the rate from the DAVV rate list. TDS of 10% is deducted from the whole bill.';
          },
          tone: 'warning',
          fields: () => [
            {
              key: 'rateId',
              label: 'Rate (DAVV rate list)',
              type: 'select',
              required: true,
              options: rates.map(x => ({
                id: x.id,
                text: `${x.work} — ${inr(x.fee)} + ${inr(x.expenses)}`,
              })),
            },
            {
              key: 'similar',
              label: 'Similar-case Rule (20% of fee)',
              type: 'select',
              required: true,
              options: opt(['No', 'Yes']),
            },
          ],
          initial: r => ({
            rateId: r.rateId ?? (r.kind === 'Opinion' ? 'RT08' : ''),
            similar: similarTo(r) ? 'Yes' : 'No',
          }),
          preview: (r, v) => {
            const rate = rates.find(x => x.id === v.rateId);
            if (!rate) return null;
            const a = billAmounts(rate.fee, rate.expenses, v.similar === 'Yes');
            return (
              <PreviewSection title="Bill Summary">
                <PreviewField
                  label="Claimed by Advocate"
                  value={inr(r.claimed)}
                />
                <PreviewField
                  label={v.similar === 'Yes' ? 'Fee (20% of rate)' : 'Fee'}
                  value={inr(a.fee)}
                />
                <PreviewField label="Expenses" value={inr(a.expenses)} />
                <PreviewField label="Bill Amount" value={inr(a.gross)} />
                <PreviewField label="TDS (10%)" value={inr(a.tds)} />
                <PreviewField label="Net Payable" value={<b>{inr(a.net)}</b>} />
                {a.gross !== r.claimed && (
                  <div className="col-span-full">
                    <StageNote tone="warning">
                      {`The advocate claimed ${inr(r.claimed)}, but ${inr(a.gross)} is admissible as per the rate list.`}
                    </StageNote>
                  </div>
                )}
              </PreviewSection>
            );
          },
          submitLabel: 'Rate Checked — Send to Assistant Registrar',
          submit: (r, v) => {
            if (!r.pan)
              return `PAN of ${r.advocateName} is not on record. Add it in the Advocate Panel first — without a PAN the payment gets stuck.`;
            const rate = rates.find(x => x.id === v.rateId)!;
            moveBill(r.id, {
              stage: 'With AR',
              by: 'staff',
              action: 'Rate checked; TDS applied',
              patch: {
                rateId: rate.id,
                similar: v.similar === 'Yes',
                objection: undefined,
                ...billAmounts(rate.fee, rate.expenses, v.similar === 'Yes'),
              },
            });
          },
          done: r =>
            `Bill ${r.billNo} checked. Sent to the Assistant Registrar.`,
        },
      ];

    case 'ar':
      return [
        {
          label: 'Send to Audit',
          icon: 'send',
          when: r => r.stage === 'With AR',
          title: 'Send Notesheet and Bill Summary to Audit',
          subtitle: r => `${r.billNo} · ${r.advocateName}`,
          note: r =>
            `Bill amount ${inr(r.gross)}, TDS ${inr(r.tds)}, net payable ${inr(r.net)}.`,
          fields: () => [
            {
              key: 'remarks',
              label: 'Notesheet',
              type: 'textarea',
              required: true,
              full: true,
            },
          ],
          initial: r => ({
            remarks: `Bill of ${r.advocateName} for ${r.reference} checked as per the DAVV rate list. Net payable ${inr(r.net)} after TDS. Submitted for audit.`,
          }),
          submit: (r, v) =>
            moveBill(r.id, {
              stage: 'With Audit',
              by: 'ar',
              action: 'Notesheet and bill summary sent to Audit',
              remarks: v.remarks,
            }),
          done: r => `Bill ${r.billNo} sent to Audit.`,
        },
        {
          label: 'Sign Voucher',
          icon: 'pencil',
          when: r => r.stage === 'Voucher With AR',
          subtitle: r => `${r.billNo} · Voucher ${r.voucherNo ?? ''}`,
          note: r =>
            `Audited. Net payable ${inr(r.net)} to ${r.advocateName}. The Legal Cell's work ends when the voucher goes to Accounts.`,
          submitLabel: 'Signed — Send to Accounts',
          submit: r =>
            moveBill(r.id, {
              stage: 'With Accounts',
              by: 'ar',
              action: 'Voucher signed',
            }),
          done: r => `Voucher for bill ${r.billNo} sent to Accounts.`,
        },
      ];

    case 'accounts':
      return [
        {
          label: 'Audit Bill',
          icon: 'search',
          when: r => r.stage === 'With Audit',
          subtitle: r => `${r.billNo} · ${r.reference} · ${r.advocateName}`,
          note: r =>
            `Bill amount ${inr(r.gross)} (fee ${inr(r.fee)} + expenses ${inr(r.expenses)}), TDS ${inr(r.tds)}, net payable ${inr(r.net)}. PAN: ${r.pan || 'not available'}.`,
          fields: () => [
            {
              key: 'voucherNo',
              label: 'Voucher No.',
              type: 'text',
              required: true,
            },
            {
              key: 'remarks',
              label: 'Audit Remarks',
              type: 'textarea',
              full: true,
            },
          ],
          initial: r => ({
            voucherNo: `LV/${new Date().getFullYear()}/${300 + Number(r.id.replace(/\D/g, ''))}`,
          }),
          submitLabel: 'Audit Passed',
          submit: (r, v) =>
            moveBill(r.id, {
              stage: 'Voucher With AR',
              by: 'accounts',
              action: 'Bill audited',
              remarks: v.remarks || undefined,
              patch: { voucherNo: v.voucherNo },
            }),
          done: r =>
            `Bill ${r.billNo} audited. Voucher sent to the Assistant Registrar.`,
          alternate: {
            label: 'Raise Objection',
            require: ['remarks'],
            submit: (r, v) =>
              moveBill(r.id, {
                stage: 'With Legal Cell',
                by: 'accounts',
                action: 'Returned with audit objection',
                remarks: v.remarks,
                patch: { objection: v.remarks },
              }),
            done: 'Bill returned to the Legal Cell with the objection.',
          },
        },
        {
          label: 'Make Payment',
          icon: 'credit-card',
          variant: 'success',
          when: r => r.stage === 'With Accounts',
          subtitle: r => `${r.billNo} · Voucher ${r.voucherNo ?? ''}`,
          note: r =>
            `Pay ${inr(r.net)} to ${r.advocateName}. TDS of ${inr(r.tds)} is deposited against PAN ${r.pan}.`,
          fields: () => [
            {
              key: 'utr',
              label: 'UTR / Transaction Reference',
              type: 'text',
              required: true,
            },
            {
              key: 'date',
              label: 'Payment Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
          ],
          initial: () => ({ date: todayIso() }),
          submit: (r, v) =>
            moveBill(r.id, {
              stage: 'Paid',
              by: 'accounts',
              action: 'Payment made',
              remarks: `UTR ${v.utr}`,
              patch: { utr: v.utr, paidOn: v.date },
            }),
          done: r => `${inr(r.net)} paid to ${r.advocateName}.`,
        },
      ];

    default:
      return [];
  }
}
