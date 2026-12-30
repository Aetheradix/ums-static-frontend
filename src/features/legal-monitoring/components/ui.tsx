import { useNavigate } from 'react-router-dom';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import { DropDownList, MultiSelectList } from 'shared/components/forms';
import { StatusBadge, Stepper } from 'shared/new-components';
import { useLegalStore } from '../store';
import type { CaseDoc, HistoryEntry, Role } from '../types';
import { lmUrls } from '../urls';
import { formatDate, type Option } from '../utils';
import { ROLE_LABEL, stageVariant } from '../workflow';

export function StageNote({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'warning' | 'success' | 'danger';
  children: React.ReactNode;
}) {
  const tones = {
    info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200',
    warning:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
    success:
      'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200',
    danger:
      'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200',
  };
  return (
    <div
      className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}
    >
      <i className="pi pi-info-circle mt-0.5" />
      <div>{children}</div>
    </div>
  );
}

export function StageBadge({
  stage,
  owner,
}: {
  stage: string;
  owner: Role | null;
}) {
  return <StatusBadge label={stage} variant={stageVariant(stage, owner)} />;
}

/** Small coloured tag: contempt, critical, formal party, etc. */
export function Chip({
  label,
  tone = 'slate',
}: {
  label: string;
  tone?: 'red' | 'amber' | 'blue' | 'slate' | 'green' | 'purple';
}) {
  const tones = {
    red: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300',
    amber:
      'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    green:
      'bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300',
    purple:
      'bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300',
  };
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {label}
    </span>
  );
}

/** Where the file is in its process, and whose login it is lying with. */
export function FlowTracker({
  steps,
  active,
  owner,
  pending,
}: {
  steps: string[];
  active: number;
  owner: Role | null;
  pending: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto pb-1">
        <Stepper steps={steps.map(label => ({ label }))} activeStep={active} />
      </div>
      <StageNote tone={owner ? 'warning' : 'success'}>
        {owner ? `Now with ${ROLE_LABEL[owner]}: ${pending}.` : `${pending}.`}
      </StageNote>
    </div>
  );
}

export function HistoryList({ history }: { history: HistoryEntry[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {[...history].reverse().map((h, i) => (
        <li key={i} className="flex gap-3 text-sm">
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <div>
            <div className="font-medium text-slate-800 dark:text-slate-100">
              {h.action}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {formatDate(h.on)} · {ROLE_LABEL[h.by]}
            </div>
            {h.remarks && (
              <div className="mt-1 rounded bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {h.remarks}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function DocList({ docs }: { docs: CaseDoc[] }) {
  if (!docs.length)
    return (
      <span className="text-sm text-slate-500 dark:text-slate-400">
        No documents yet.
      </span>
    );
  return (
    <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
      {docs.map((d, i) => (
        <li
          key={i}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
        >
          <i className="pi pi-file-pdf text-red-500" />
          <div className="min-w-0 flex-1">
            <button
              type="button"
              className="block max-w-full cursor-pointer truncate text-left font-medium text-blue-600 hover:underline dark:text-blue-400"
              onClick={() => ToastService.success(`Opening ${d.name}`)}
            >
              {d.name}
            </button>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {d.kind} · {formatDate(d.on)} · {ROLE_LABEL[d.by]}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Multi-select over `{ id, text }` options that reads and writes `string[]`. */
export function MultiPick({
  label,
  options,
  value,
  onChange,
  required,
}: {
  label: string;
  options: Option[];
  value: string[];
  onChange: (v: string[]) => void;
  required?: boolean;
}) {
  return (
    <MultiSelectList
      label={label}
      required={required}
      placeholder="— Select —"
      data={options}
      textField="text"
      valueField="id"
      value={value as unknown as Option[]}
      onChange={v => onChange((v as unknown as string[]) ?? [])}
    />
  );
}

const DASHBOARD: Record<Role, string> = {
  staff: lmUrls.staff.dashboard,
  ar: lmUrls.ar.dashboard,
  registrar: lmUrls.registrar.dashboard,
  department: lmUrls.department.dashboard,
  advocate: lmUrls.advocate.dashboard,
  accounts: lmUrls.accounts.dashboard,
};

/**
 * Page-header strip for every login. Auth is mocked, so the Department and
 * Advocate logins pick who they are signed in as, and any login can jump to
 * the next one in the flow.
 */
export function LoginBar({ role }: { role: Role }) {
  const navigate = useNavigate();
  const officers = useLegalStore(s => s.officers);
  const advocates = useLegalStore(s => s.advocates);
  const officerId = useLegalStore(s => s.currentOfficerId);
  const advocateId = useLegalStore(s => s.currentAdvocateId);
  const setOfficer = useLegalStore(s => s.setCurrentOfficer);
  const setAdvocate = useLegalStore(s => s.setCurrentAdvocate);

  return (
    <div className="flex flex-wrap items-end justify-end gap-3">
      {role === 'department' && (
        <div className="w-72 max-w-full">
          <DropDownList
            label="Signed in as officer"
            data={officers.map(o => ({
              id: o.id,
              text: `${o.name} — ${o.department}`,
            }))}
            textField="text"
            valueField="id"
            value={officerId}
            onChange={v => v && setOfficer(v as string)}
          />
        </div>
      )}
      {role === 'advocate' && (
        <div className="w-72 max-w-full">
          <DropDownList
            label="Signed in as advocate"
            data={advocates
              .filter(a => a.active)
              .map(a => ({ id: a.id, text: a.name }))}
            textField="text"
            valueField="id"
            value={advocateId}
            onChange={v => v && setAdvocate(v as string)}
          />
        </div>
      )}
      <div className="w-64 max-w-full">
        <DropDownList
          label="Switch login"
          data={(Object.keys(ROLE_LABEL) as Role[]).map(r => ({
            id: r,
            text: ROLE_LABEL[r],
          }))}
          textField="text"
          valueField="id"
          value={role}
          onChange={v => v && v !== role && navigate(DASHBOARD[v as Role])}
        />
      </div>
    </div>
  );
}

/** Row action button used in every work queue. */
export function RowAction({
  label,
  icon,
  onClick,
  variant = 'primary',
}: {
  label: string;
  icon: string;
  onClick: () => void;
  variant?: 'primary' | 'outlined' | 'success' | 'danger' | 'warning';
}) {
  return (
    <Button
      label={label}
      icon={icon}
      size="small"
      variant={variant}
      onClick={onClick}
    />
  );
}
