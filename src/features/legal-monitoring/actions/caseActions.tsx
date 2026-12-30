import { useNavigate } from 'react-router-dom';
import { ToastService } from 'services';
import type { CaseRow } from '../components/hooks';
import { StageNote } from '../components/ui';
import type { WorkAction } from '../components/work';
import { useLegalStore } from '../store';
import { buildAppointmentOrder } from '../templates';
import type { CaseStage, Role } from '../types';
import { lmUrls } from '../urls';
import { opt, todayIso } from '../utils';

const at =
  (...stages: CaseStage[]) =>
  (row: CaseRow) =>
    stages.includes(row.stage);

const tag = (r: CaseRow) => `${r.caseType}_${r.number}_${r.year}`;

/** Every step of the court-case flow, grouped by the login that takes it. */
export function useCaseActions(role: Role): WorkAction<CaseRow>[] {
  const navigate = useNavigate();
  const moveCase = useLegalStore(s => s.moveCase);
  const addHearing = useLegalStore(s => s.addHearing);
  const advocates = useLegalStore(s => s.advocates);
  const officers = useLegalStore(s => s.officers);

  const orderText = (r: CaseRow) =>
    r.orderText ??
    buildAppointmentOrder(
      r,
      advocates.find(a => a.id === r.advocateId),
      officers.find(o => o.id === r.oicId)
    );

  const orderPreview = (r: CaseRow) => (
    <div className="lm-order-paper rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      {orderText(r)}
    </div>
  );

  const vakalatnama = (by: Role): WorkAction<CaseRow> => ({
    label: by === 'staff' ? 'Mark Vakalatnama Filed' : 'Vakalatnama Filed',
    icon: 'check',
    when: at('Vakalatnama Pending'),
    subtitle: r => r.caseNo,
    note: r =>
      by === 'staff'
        ? 'Checked on the court website. Enter the date on which the advocate filed the vakalatnama.'
        : r.filedByDavv
          ? 'This case is filed by DAVV. After the vakalatnama the case goes straight to hearings.'
          : 'After this the Officer-in-Charge gives you the case documents for the reply.',
    fields: () => [
      {
        key: 'date',
        label: 'Vakalatnama Filed On',
        type: 'date',
        required: true,
        noFuture: true,
      },
      { key: 'file', label: 'Filed Copy', type: 'file' },
    ],
    initial: () => ({ date: todayIso() }),
    submit: (r, v) =>
      moveCase(r.id, {
        stage: r.filedByDavv ? 'Hearing' : 'Documents From OIC',
        by,
        action: 'Vakalatnama filed',
        patch: { vakalatnamaFiledOn: v.date },
        doc: {
          name: v.file || `Vakalatnama_${tag(r)}.pdf`,
          kind: 'Vakalatnama',
        },
      }),
    done: r =>
      r.filedByDavv
        ? `${r.caseNo}: vakalatnama filed. Case moved to hearings.`
        : `${r.caseNo}: vakalatnama filed. Sent to the OIC for documents.`,
  });

  const fileReply = (label: string, ...stages: CaseStage[]) =>
    ({
      label,
      icon: 'send',
      when: r => stages.includes(r.stage),
      subtitle: r => r.caseNo,
      note: () =>
        'Enter the date on which the reply was filed with affidavit. The Legal Cell will confirm the filing.',
      fields: () => [
        {
          key: 'date',
          label: 'Reply Filed On',
          type: 'date',
          required: true,
          noFuture: true,
        },
        { key: 'file', label: 'Reply with Affidavit', type: 'file' },
      ],
      initial: () => ({ date: todayIso() }),
      submit: (r, v) =>
        moveCase(r.id, {
          stage: 'Reply Filed',
          by: 'advocate',
          action: 'Reply filed with affidavit',
          patch: { replyFiledOn: v.date },
          doc: { name: v.file || `Reply_${tag(r)}.pdf`, kind: 'Reply' },
        }),
      done: r =>
        `${r.caseNo}: reply filed. Sent to Legal Cell Staff to confirm.`,
    }) satisfies WorkAction<CaseRow>;

  switch (role) {
    // -------------------------------------------------- Legal Cell Staff
    case 'staff':
      return [
        {
          label: 'Correct Entry',
          icon: 'pencil',
          when: at('Returned to Staff'),
          direct: r => navigate(`${lmUrls.staff.caseEntry}?id=${r.id}`),
        },
        {
          label: 'Register Appeal',
          icon: 'reply',
          when: at('Appeal To Register'),
          direct: r => navigate(`${lmUrls.staff.caseEntry}?appealOf=${r.id}`),
        },
        {
          label: 'Prepare Order',
          icon: 'file-edit',
          when: at('Order To Prepare'),
          title: 'Prepare Appointment Order',
          subtitle: r => `${r.caseNo} · ${r.advocateName} · OIC: ${r.oicName}`,
          note: () =>
            'The order is made from the fixed Hindi format with the case details filled in. Edit the text only if this case needs it. It is then printed and signed by hand.',
          fields: () => [
            {
              key: 'orderText',
              label: 'Order Text (Hindi)',
              type: 'textarea',
              rows: 16,
              required: true,
              full: true,
            },
          ],
          initial: r => ({ orderText: orderText(r) }),
          submitLabel: 'Send to Assistant Registrar for Signature',
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Order With AR',
              by: 'staff',
              action: 'Order prepared and sent for signature',
              patch: { orderText: v.orderText },
            }),
          done: r =>
            `${r.caseNo}: order sent to the Assistant Registrar for signature.`,
        },
        {
          label: 'Send to Advocate',
          icon: 'send',
          when: at('Order To Dispatch'),
          title: 'Add Outward No. and Send to Advocate',
          subtitle: r => `${r.caseNo} · ${r.advocateName}`,
          note: () =>
            'The advocate gets three papers together: the signed order, the vakalatnama and a copy of the petition. The OIC also starts seeing the case.',
          fields: () => [
            {
              key: 'outwardNo',
              label: 'Outward (Jaavak) No.',
              type: 'text',
              required: true,
              placeholder: 'e.g. DAVV/Legal/2026/1450',
            },
            {
              key: 'orderDate',
              label: 'Order Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
            {
              key: 'sentOn',
              label: 'Date Sent to Advocate',
              type: 'date',
              required: true,
              noFuture: true,
            },
            { key: 'file', label: 'Signed Order (scanned copy)', type: 'file' },
          ],
          initial: () => ({ orderDate: todayIso(), sentOn: todayIso() }),
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Vakalatnama Pending',
              by: 'staff',
              action: 'Order, vakalatnama and petition copy sent',
              remarks: `Outward No. ${v.outwardNo}`,
              patch: {
                outwardNo: v.outwardNo,
                orderDate: v.orderDate,
                sentToAdvocateOn: v.sentOn,
              },
              doc: {
                name: v.file || `Signed_Order_${tag(r)}.pdf`,
                kind: 'Appointment Order',
              },
            }),
          done: r =>
            `${r.caseNo}: order sent to ${r.advocateName}. Vakalatnama check is due in one week.`,
        },
        vakalatnama('staff'),
        {
          label: 'Remind Advocate',
          icon: 'bell',
          variant: 'outlined',
          when: r =>
            at('Vakalatnama Pending')(r) && (r.vakalatnamaDays ?? 0) > 7,
          direct: r =>
            ToastService.success(
              `Private reminder sent only to ${r.advocateName} for ${r.caseNo}.`
            ),
        },
        {
          label: 'Confirm Reply Filing',
          icon: 'check-square',
          when: at('Reply Filed'),
          subtitle: r => r.caseNo,
          note: () =>
            'Checked on the court website that the reply is on record. Enter the next hearing date if it is known.',
          fields: () => [
            {
              key: 'next',
              label: 'Next Hearing Date',
              type: 'date',
              noPast: true,
            },
          ],
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Hearing',
              by: 'staff',
              action: 'Reply filing confirmed',
              patch: { nextHearing: v.next || undefined },
            }),
          done: r => `${r.caseNo}: reply confirmed. Case is now in hearings.`,
        },
        {
          label: 'Update Next Date',
          icon: 'calendar',
          when: at('Hearing'),
          title: 'Record Hearing and Next Date',
          subtitle: r => `${r.caseNo} · ${r.title}`,
          fields: () => [
            {
              key: 'date',
              label: 'Hearing Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
            {
              key: 'next',
              label: 'Next Hearing Date',
              type: 'date',
              noPast: true,
            },
            {
              key: 'remarks',
              label: 'What Happened in the Hearing',
              type: 'textarea',
              required: true,
              full: true,
            },
          ],
          initial: r => ({
            date:
              r.nextHearing && r.nextHearing <= todayIso()
                ? r.nextHearing
                : todayIso(),
          }),
          submit: (r, v) =>
            addHearing(r.id, {
              date: v.date,
              remarks: v.remarks,
              nextDate: v.next || undefined,
            }),
          done: r => `${r.caseNo}: hearing recorded and next date updated.`,
        },
        {
          label: 'Final Order',
          icon: 'flag',
          variant: 'success',
          when: at('Hearing'),
          title: 'Upload Final Order',
          subtitle: r => `${r.caseNo} · ${r.title}`,
          note: () =>
            'In favour of DAVV: the case is closed. Against DAVV: it goes to the Assistant Registrar for a notesheet on appeal or compliance.',
          tone: 'warning',
          fields: () => [
            {
              key: 'date',
              label: 'Final Order Date',
              type: 'date',
              required: true,
              noFuture: true,
            },
            {
              key: 'result',
              label: 'Result',
              type: 'select',
              required: true,
              options: [
                { id: 'In Favour', text: 'In favour of DAVV' },
                { id: 'Against', text: 'Against DAVV' },
              ],
            },
            { key: 'file', label: 'Final Order / Judgment', type: 'file' },
            {
              key: 'remarks',
              label: 'Gist of the Order',
              type: 'textarea',
              required: true,
              full: true,
            },
          ],
          initial: () => ({ date: todayIso() }),
          submit: (r, v) =>
            moveCase(r.id, {
              stage: v.result === 'In Favour' ? 'Closed' : 'Decision Notesheet',
              by: 'staff',
              action: `Final order uploaded: ${v.result}`,
              remarks: v.remarks,
              patch: {
                finalOrderDate: v.date,
                result: v.result as 'In Favour' | 'Against',
                nextHearing: undefined,
              },
              doc: {
                name: v.file || `Final_Order_${tag(r)}.pdf`,
                kind: 'Final Order',
              },
            }),
          done: (r, v) =>
            v.result === 'In Favour'
              ? `${r.caseNo}: disposed in favour of DAVV. Case closed.`
              : `${r.caseNo}: disposed against DAVV. Sent to the Assistant Registrar.`,
        },
      ];

    // -------------------------------------------------- Assistant Registrar
    case 'ar':
      return [
        {
          label: 'Check & Send Notesheet',
          icon: 'verified',
          when: at('Entered'),
          title: 'Check Entry and Send Notesheet',
          subtitle: r => `${r.caseNo} · ${r.title}`,
          note: () =>
            'Check the entry against the petition (use the eye button for full details). The notesheet goes to the Registrar / VC for naming the advocate and OIC.',
          fields: () => [
            {
              key: 'remarks',
              label: 'Notesheet / Remarks',
              type: 'textarea',
              rows: 4,
              required: true,
              full: true,
            },
          ],
          initial: r => ({
            remarks: `Petition received in ${r.caseNo} (${r.title}) on the subject ${r.subjectText}. Submitted for nominating an advocate and an Officer-in-Charge.`,
          }),
          submitLabel: 'Send to Registrar / VC',
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Nomination Pending',
              by: 'ar',
              action: 'Entry checked; notesheet sent for advocate and OIC',
              remarks: v.remarks,
            }),
          done: r => `${r.caseNo}: notesheet sent to the Registrar / VC.`,
          alternate: {
            label: 'Return to Staff',
            require: ['remarks'],
            submit: (r, v) =>
              moveCase(r.id, {
                stage: 'Returned to Staff',
                by: 'ar',
                action: 'Entry returned to Legal Cell Staff',
                remarks: v.remarks,
                patch: { returnRemarks: v.remarks },
              }),
            done: 'Entry returned to Legal Cell Staff for correction.',
          },
        },
        {
          label: 'Sign Order',
          icon: 'pencil',
          when: at('Order With AR'),
          title: 'Sign Appointment Order',
          subtitle: r => `${r.caseNo} · ${r.advocateName} · OIC: ${r.oicName}`,
          note: () =>
            'Courts do not accept digital signatures. Print the order, sign by hand and forward it to the Registrar.',
          preview: orderPreview,
          submitLabel: 'Signed — Forward to Registrar',
          submit: r =>
            moveCase(r.id, {
              stage: 'Order With Registrar',
              by: 'ar',
              action: 'Order signed',
            }),
          done: r => `${r.caseNo}: order signed and sent to the Registrar.`,
        },
        {
          label: 'Send Notesheet',
          icon: 'file-export',
          when: at('Decision Notesheet'),
          title: 'Notesheet on Final Order',
          subtitle: r => `${r.caseNo} · decided against DAVV`,
          note: () =>
            'The Registrar decides whether DAVV appeals or complies with the order.',
          tone: 'warning',
          fields: () => [
            {
              key: 'recommendation',
              label: 'Recommendation',
              type: 'select',
              required: true,
              options: opt(['Appeal', 'Comply']),
            },
            {
              key: 'remarks',
              label: 'Notesheet',
              type: 'textarea',
              rows: 4,
              required: true,
              full: true,
            },
          ],
          submitLabel: 'Send to Registrar',
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Decision With Registrar',
              by: 'ar',
              action: 'Notesheet sent for decision',
              remarks: `Recommendation: ${v.recommendation}. ${v.remarks}`,
            }),
          done: r => `${r.caseNo}: notesheet sent to the Registrar.`,
        },
      ];

    // -------------------------------------------------- Registrar / VC
    case 'registrar':
      return [
        {
          label: 'Name Advocate & OIC',
          icon: 'user-plus',
          when: at('Nomination Pending'),
          title: 'Name the Advocate and Officer-in-Charge',
          subtitle: r => `${r.caseNo} · ${r.court} · ${r.subjectText}`,
          note: r => r.brief,
          fields: () => [
            {
              key: 'advocateId',
              label: 'Advocate',
              type: 'select',
              required: true,
              options: advocates
                .filter(a => a.active)
                .map(a => ({
                  id: a.id,
                  text: `${a.name} — ${a.area}, ${a.practiceYears} yrs`,
                })),
            },
            {
              key: 'oicId',
              label: 'Officer-in-Charge (OIC)',
              type: 'select',
              required: true,
              options: officers.map(o => ({
                id: o.id,
                text: `${o.name}, ${o.designation} (${o.department})`,
              })),
            },
            {
              key: 'decidedBy',
              label: 'Decided By',
              type: 'select',
              required: true,
              options: opt(['Registrar', 'Vice Chancellor']),
              subLabel: 'The VC decides high-profile cases',
            },
            { key: 'remarks', label: 'Remarks', type: 'text' },
          ],
          initial: () => ({ decidedBy: 'Registrar' }),
          preview: (r, v) => {
            const a = advocates.find(x => x.id === v.advocateId);
            if (!a) return null;
            const senior = ['High Court', 'Supreme Court'].includes(r.court);
            return (
              <div className="flex flex-col gap-2">
                {senior && a.practiceYears < 10 && (
                  <StageNote tone="warning">
                    {`${a.name} has ${a.practiceYears} years of practice. Advocates with less than 10 years are generally not given ${r.court} cases. The final choice is yours.`}
                  </StageNote>
                )}
                {!a.pan && (
                  <StageNote tone="warning">
                    {`PAN of ${a.name} is not on record. The bill payment will get stuck until it is added to the panel.`}
                  </StageNote>
                )}
              </div>
            );
          },
          submitLabel: 'Save Names',
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Order To Prepare',
              by: 'registrar',
              action: `Advocate and OIC named by the ${v.decidedBy}`,
              remarks: v.remarks || undefined,
              patch: {
                advocateId: v.advocateId,
                oicId: v.oicId,
                orderText: undefined,
              },
            }),
          done: r =>
            `${r.caseNo}: names sent to Legal Cell Staff to prepare the order.`,
        },
        {
          label: 'Sign Order',
          icon: 'pencil',
          when: at('Order With Registrar'),
          title: 'Sign Appointment Order',
          subtitle: r => `${r.caseNo} · ${r.advocateName} · OIC: ${r.oicName}`,
          note: () =>
            'Already signed by the Assistant Registrar. After your signature the Legal Cell adds the outward number and sends it to the advocate.',
          preview: orderPreview,
          submitLabel: 'Signed — Send to Legal Cell',
          submit: r =>
            moveCase(r.id, {
              stage: 'Order To Dispatch',
              by: 'registrar',
              action: 'Order signed',
            }),
          done: r => `${r.caseNo}: order signed. Sent to Legal Cell Staff.`,
        },
        {
          label: 'Approve Reply',
          icon: 'check',
          when: at('Reply With Registrar'),
          title: 'Approve Reply (Critical Case)',
          subtitle: r => `${r.caseNo} · ${r.advocateName}`,
          note: () =>
            'What DAVV says in this case also affects its later cases. Open the draft reply from the documents (eye button) before approving.',
          tone: 'warning',
          fields: () => [
            {
              key: 'remarks',
              label: 'Remarks',
              type: 'textarea',
              full: true,
            },
          ],
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Reply To File',
              by: 'registrar',
              action: 'Reply approved',
              remarks: v.remarks || undefined,
            }),
          done: r => `${r.caseNo}: reply approved. Advocate can now file it.`,
          alternate: {
            label: 'Return to Advocate',
            require: ['remarks'],
            submit: (r, v) =>
              moveCase(r.id, {
                stage: 'Reply Under Preparation',
                by: 'registrar',
                action: 'Reply returned to the advocate for changes',
                remarks: v.remarks,
              }),
            done: 'Reply returned to the advocate for changes.',
          },
        },
        {
          label: 'Appeal or Comply',
          icon: 'directions',
          when: at('Decision With Registrar'),
          title: 'Decide: Appeal or Comply',
          subtitle: r => `${r.caseNo} · decided against DAVV`,
          note: r =>
            r.history[r.history.length - 1]?.remarks ??
            'Notesheet from the Assistant Registrar.',
          tone: 'warning',
          fields: () => [
            {
              key: 'decision',
              label: 'Decision',
              type: 'select',
              required: true,
              options: [
                { id: 'Appeal', text: 'Appeal — file a new linked case' },
                { id: 'Comply', text: 'Comply — department acts on the order' },
              ],
            },
            {
              key: 'remarks',
              label: 'Remarks',
              type: 'textarea',
              required: true,
              full: true,
            },
          ],
          submitLabel: 'Record Decision',
          submit: (r, v) =>
            moveCase(r.id, {
              stage:
                v.decision === 'Appeal'
                  ? 'Appeal To Register'
                  : 'Compliance Pending',
              by: 'registrar',
              action: `Decision: ${v.decision}`,
              remarks: v.remarks,
              patch: { decision: v.decision as 'Appeal' | 'Comply' },
            }),
          done: (r, v) =>
            v.decision === 'Appeal'
              ? `${r.caseNo}: appeal decided. Legal Cell Staff will register the new case.`
              : `${r.caseNo}: sent to the department for compliance.`,
        },
      ];

    // -------------------------------------------------- Department / OIC
    case 'department':
      return [
        {
          label: 'Give Documents',
          icon: 'folder-open',
          when: at('Documents From OIC'),
          title: 'Give Documents to the Advocate',
          subtitle: r => `${r.caseNo} · ${r.advocateName}`,
          note: () =>
            'Discuss the case with the advocate and give the records needed for the reply. The papers go through the Legal Cell.',
          fields: () => [
            {
              key: 'file',
              label: 'Case Records / Para-wise Comments',
              type: 'file',
            },
            {
              key: 'remarks',
              label: 'Note for the Advocate',
              type: 'textarea',
              required: true,
              full: true,
            },
          ],
          submitLabel: 'Send Documents',
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Reply Under Preparation',
              by: 'department',
              action: 'Documents given to the advocate',
              remarks: v.remarks,
              doc: {
                name: v.file || `Parawise_Comments_${tag(r)}.pdf`,
                kind: 'Department Records',
              },
            }),
          done: r =>
            `${r.caseNo}: documents sent. The advocate will now prepare the reply.`,
        },
        {
          label: 'Record Compliance',
          icon: 'check-circle',
          variant: 'success',
          when: at('Compliance Pending'),
          title: 'Comply with the Order',
          subtitle: r => `${r.caseNo} · ${r.title}`,
          note: r => `Order of the court: ${r.brief}`,
          tone: 'warning',
          fields: () => [
            {
              key: 'date',
              label: 'Complied On',
              type: 'date',
              required: true,
              noFuture: true,
            },
            { key: 'file', label: 'Compliance Order / Report', type: 'file' },
            {
              key: 'remarks',
              label: 'Action Taken',
              type: 'textarea',
              required: true,
              full: true,
              placeholder: 'e.g. Employee allowed to join on 02 Jan 2027.',
            },
          ],
          initial: () => ({ date: todayIso() }),
          submitLabel: 'Complied — Close Case',
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Closed',
              by: 'department',
              action: 'Order complied with; case closed',
              remarks: v.remarks,
              patch: { complianceNote: v.remarks },
              doc: {
                name: v.file || `Compliance_${tag(r)}.pdf`,
                kind: 'Compliance Report',
              },
            }),
          done: r => `${r.caseNo}: compliance recorded. Case closed.`,
        },
      ];

    // -------------------------------------------------- Advocate
    case 'advocate':
      return [
        vakalatnama('advocate'),
        {
          label: 'Send Reply for Approval',
          icon: 'file-export',
          when: r => at('Reply Under Preparation')(r) && r.critical,
          title: 'Send Draft Reply for Approval',
          subtitle: r => r.caseNo,
          note: () =>
            'This is a critical case. The Registrar / VC approves the reply before it is filed.',
          tone: 'warning',
          fields: () => [
            { key: 'file', label: 'Draft Reply', type: 'file' },
            { key: 'remarks', label: 'Note', type: 'textarea', full: true },
          ],
          submit: (r, v) =>
            moveCase(r.id, {
              stage: 'Reply With Registrar',
              by: 'advocate',
              action: 'Reply sent for approval',
              remarks: v.remarks || undefined,
              doc: {
                name: v.file || `Draft_Reply_${tag(r)}.pdf`,
                kind: 'Draft Reply',
              },
            }),
          done: r => `${r.caseNo}: draft reply sent to the Registrar / VC.`,
        },
        {
          ...fileReply('File Reply', 'Reply Under Preparation'),
          when: r => at('Reply Under Preparation')(r) && !r.critical,
        },
        fileReply('File Approved Reply', 'Reply To File'),
      ];

    default:
      return [];
  }
}
