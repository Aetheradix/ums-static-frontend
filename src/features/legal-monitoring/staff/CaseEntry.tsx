import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ToastService } from 'services';
import {
  DatePicker,
  DropDownList,
  FileUpload,
  Switch,
  TextArea,
  TextBox,
} from 'shared/components/forms';
import {
  FormActions,
  FormCard,
  FormGrid,
  FormPage,
} from 'shared/new-components';
import { crumbs } from '../components/hooks';
import { LoginBar, StageNote } from '../components/ui';
import { COURTS } from '../data';
import { useLegalStore } from '../store';
import type { CaseForm } from '../types';
import { lmUrls } from '../urls';
import { PartyField } from './PartyField';
import { caseNo, fromIso, opt, toIso, todayIso } from '../utils';

const blank = (): CaseForm => ({
  court: 'High Court',
  bench: 'Indore',
  caseType: '',
  number: '',
  year: new Date().getFullYear(),
  petitioners: [],
  respondents: [],
  davvRespondentNo: '',
  davvRole: 'Main Party',
  filedByDavv: false,
  critical: false,
  stateReplyNeeded: false,
  subject: '',
  subSubject: '',
  receivedOn: todayIso(),
  brief: '',
  linkedCaseId: undefined,
  groupId: undefined,
  petitionFile: '',
});

const DAVV_PARTIES = ['R01', 'R02', 'R03'];

/** Step C1: only the Legal Cell enters a case. It then goes to the AR. */
export default function CaseEntry() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editId = params.get('id') ?? undefined;
  const appealOf = params.get('appealOf') ?? undefined;

  const cases = useLegalStore(s => s.cases);
  const subjects = useLegalStore(s => s.subjects);
  const caseTypes = useLegalStore(s => s.caseTypes);
  const saveCase = useLegalStore(s => s.saveCase);

  const editing = cases.find(c => c.id === editId);
  const source = cases.find(c => c.id === appealOf);

  const start = (): CaseForm => {
    if (editing) return { ...blank(), ...editing, petitionFile: '' };
    if (source)
      // On appeal the parties change places: "X vs DAVV" becomes "DAVV vs X".
      return {
        ...blank(),
        court:
          source.court === 'Supreme Court' ? 'Supreme Court' : 'High Court',
        bench: source.court === 'High Court' ? source.bench : 'Indore',
        caseType: 'WA',
        petitioners: source.respondents.filter(r => DAVV_PARTIES.includes(r)),
        respondents: source.petitioners,
        davvRespondentNo: '—',
        filedByDavv: true,
        critical: source.critical,
        subject: source.subject,
        subSubject: source.subSubject,
        brief: `Appeal by DAVV against the order in ${caseNo(source)}.`,
        linkedCaseId: source.id,
        groupId: source.groupId,
      };
    return blank();
  };

  const [form, setForm] = useState<CaseForm>(start);
  const set = <K extends keyof CaseForm>(key: K, value: CaseForm[K]) =>
    setForm(f => ({ ...f, [key]: value }));

  const typeOptions = caseTypes
    .filter(t => t.court === form.court)
    .map(t => ({ id: t.code, text: `${t.code} — ${t.name}` }));
  const mainSubjects = [...new Set(subjects.map(s => s.main))];
  const subOptions = subjects
    .filter(s => s.main === form.subject)
    .map(s => s.sub);
  const groups = [...new Set(cases.map(c => c.groupId).filter(Boolean))];

  // Court + bench + type + number + year together identify a case.
  const duplicate = useMemo(
    () =>
      form.caseType && form.number.trim()
        ? cases.find(
            c =>
              c.id !== editId &&
              c.court === form.court &&
              c.bench === form.bench &&
              c.caseType === form.caseType &&
              c.number.trim() === form.number.trim() &&
              c.year === form.year
          )
        : undefined,
    [cases, form, editId]
  );
  const ready = form.caseType && form.number.trim();

  const save = () => {
    const missing = !form.caseType
      ? 'Case Type'
      : !form.number.trim()
        ? 'Case Number'
        : !form.year
          ? 'Year'
          : !form.petitioners.length
            ? 'Petitioner(s)'
            : !form.respondents.length
              ? 'Respondent(s)'
              : !form.subject
                ? 'Main Subject'
                : !form.subSubject
                  ? 'Sub-subject'
                  : !form.receivedOn
                    ? 'Received On'
                    : !form.brief.trim()
                      ? 'Brief of the Case'
                      : '';
    if (missing) {
      ToastService.error(`Enter: ${missing}`);
      return;
    }
    const result = saveCase(
      { ...form, number: form.number.trim(), brief: form.brief.trim() },
      editId
    );
    if (typeof result === 'string') {
      ToastService.error(result);
      return;
    }
    ToastService.success(
      `${caseNo(result)} ${editId ? 'corrected' : 'entered'}. Sent to the Assistant Registrar for checking.`
    );
    navigate(lmUrls.staff.cases);
  };

  const title = editing
    ? `Correct Entry — ${caseNo(editing)}`
    : source
      ? `Register Appeal against ${caseNo(source)}`
      : 'Enter New Case';

  return (
    <FormPage
      title={title}
      description="Select the court, bench and case type, then enter the number and year exactly as the court gives it, e.g. WP 8313/2024."
      breadcrumbs={crumbs('staff', 'Enter New Case')}
      headerAction={<LoginBar role="staff" />}
    >
      {editing?.returnRemarks && (
        <StageNote tone="danger">
          {`Returned by the Assistant Registrar: ${editing.returnRemarks}`}
        </StageNote>
      )}
      {source && (
        <StageNote tone="warning">
          {`The Registrar decided to appeal against ${caseNo(source)}. This is a new case linked to the old one; the parties have changed places and DAVV is now the petitioner. On saving, the old case is closed.`}
        </StageNote>
      )}

      <FormCard title="Case Identity" icon="hashtag">
        <FormGrid columns={4}>
          <DropDownList
            label="Court"
            required
            data={opt(Object.keys(COURTS))}
            textField="text"
            valueField="id"
            value={form.court}
            onChange={v => {
              const court = (v as string) ?? 'High Court';
              setForm(f => ({
                ...f,
                court,
                bench: COURTS[court][0],
                caseType: '',
              }));
            }}
          />
          <DropDownList
            label="Bench / Place"
            required
            data={opt(COURTS[form.court] ?? [])}
            textField="text"
            valueField="id"
            value={form.bench}
            onChange={v => set('bench', (v as string) ?? '')}
          />
          <DropDownList
            label="Case Type"
            required
            data={typeOptions}
            textField="text"
            valueField="id"
            value={form.caseType}
            onChange={v => set('caseType', (v as string) ?? '')}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextBox
              label="Number"
              required
              placeholder="8313"
              value={form.number}
              onChange={v => set('number', v.replace(/[^0-9A-Za-z-]/g, ''))}
            />
            <TextBox
              label="Year"
              required
              maxLength={4}
              value={String(form.year || '')}
              onChange={v => set('year', Number(v.replace(/\D/g, '')) || 0)}
            />
          </div>
        </FormGrid>
        {ready && (
          <div className="mt-4">
            <StageNote tone={duplicate ? 'danger' : 'success'}>
              {duplicate
                ? `${caseNo(duplicate)} is already in the register for ${duplicate.court}, ${duplicate.bench}. The same case cannot be entered twice.`
                : `Case number will show as ${caseNo(form)}. No such case is in the register for ${form.court}, ${form.bench}.`}
            </StageNote>
          </div>
        )}
      </FormCard>

      <FormCard
        title="Parties"
        subtitle="Add them in the order given in the petition. Pick an earlier name or add a new one."
        icon="users"
      >
        <FormGrid columns={2}>
          <PartyField
            side="Petitioner"
            value={form.petitioners}
            onChange={v => set('petitioners', v)}
          />
          <PartyField
            side="Respondent"
            value={form.respondents}
            onChange={v => set('respondents', v)}
          />
          <TextBox
            label="DAVV's Respondent No(s)."
            placeholder="e.g. 3 or 2, 3"
            value={form.davvRespondentNo}
            onChange={v => set('davvRespondentNo', v)}
          />
          <DropDownList
            label="DAVV's Role"
            required
            subLabel="Formal party: dispute is between a college and someone else"
            data={opt(['Main Party', 'Formal Party'])}
            textField="text"
            valueField="id"
            value={form.davvRole}
            onChange={v =>
              set('davvRole', (v as CaseForm['davvRole']) ?? 'Main Party')
            }
          />
        </FormGrid>
      </FormCard>

      <FormCard title="Subject and Details" icon="book">
        <FormGrid columns={3}>
          <DropDownList
            label="Main Subject"
            required
            data={opt(mainSubjects)}
            textField="text"
            valueField="id"
            value={form.subject}
            onChange={v =>
              setForm(f => ({
                ...f,
                subject: (v as string) ?? '',
                subSubject: '',
              }))
            }
          />
          <DropDownList
            label="Sub-subject"
            required
            data={opt(subOptions)}
            textField="text"
            valueField="id"
            value={form.subSubject}
            onChange={v => set('subSubject', (v as string) ?? '')}
          />
          <DatePicker
            label="Petition Received On"
            required
            maxDate={new Date()}
            value={fromIso(form.receivedOn)}
            onChange={v => set('receivedOn', v ? toIso(v) : '')}
          />
          <div className="col-span-full">
            <TextArea
              label="Brief of the Case"
              required
              rows={3}
              value={form.brief}
              onChange={v => set('brief', v)}
            />
          </div>
          <Switch
            label="Critical case (reply needs Registrar / VC approval)"
            checked={form.critical}
            onChange={v => set('critical', v)}
          />
          <Switch
            label="Filed by DAVV (the other side files the reply)"
            checked={form.filedByDavv}
            onChange={v => set('filedByDavv', v)}
          />
          <Switch
            label="State is also a party (State reply may be needed)"
            checked={form.stateReplyNeeded}
            onChange={v => set('stateReplyNeeded', v)}
          />
        </FormGrid>
      </FormCard>

      <FormCard
        title="Links and Petition"
        subtitle="Link an appeal to its earlier case, and similar cases to one group."
        icon="link"
      >
        <FormGrid columns={3}>
          <DropDownList
            label="Earlier Case (appeal / contempt arises from)"
            filter
            data={[
              { id: '', text: 'None' },
              ...cases
                .filter(c => c.id !== editId)
                .map(c => ({ id: c.id, text: caseNo(c) })),
            ]}
            textField="text"
            valueField="id"
            value={form.linkedCaseId ?? ''}
            onChange={v => set('linkedCaseId', (v as string) || undefined)}
          />
          <DropDownList
            label="Similar-case Group"
            subLabel="Many petitions on the same issue"
            data={[{ id: '', text: 'None' }, ...opt(groups as string[])]}
            textField="text"
            valueField="id"
            value={form.groupId ?? ''}
            onChange={v => set('groupId', (v as string) || undefined)}
          />
          <FileUpload
            label="Petition Copy"
            mode="file"
            accept=".pdf,.jpg,.jpeg,.png"
            value={form.petitionFile || null}
            onChange={file => set('petitionFile', file?.name ?? '')}
          />
        </FormGrid>
      </FormCard>

      <FormActions
        onSave={save}
        onReset={() => setForm(start())}
        saveLabel="Save and Send to Assistant Registrar"
      />
    </FormPage>
  );
}
