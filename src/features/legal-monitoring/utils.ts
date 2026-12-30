import type { LegalCase, Party } from './types';

export type Option = { id: string; text: string };

export const inr = (n: number) =>
  `₹${Math.round(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

/** Local `YYYY-MM-DD` — `toISOString()` would shift IST dates back a day. */
export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayIso = () => toIso(new Date());

export const fromIso = (iso?: string) => {
  if (!iso) return undefined;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** ISO date `n` days from today (negative = past). */
export const dayOffset = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toIso(d);
};

export const daysBetween = (fromIsoDate: string, toIsoDate: string) => {
  const a = fromIso(fromIsoDate);
  const b = fromIso(toIsoDate);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
};

export const formatDate = (iso?: string) => {
  const d = fromIso(iso);
  return d
    ? d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';
};

const BENCH_CODE: Record<string, string> = {
  Jabalpur: ' (JBP)',
  Gwalior: ' (GWL)',
};

/** Court's own number. Indore shows no bench; Jabalpur / Gwalior show a code. */
export const caseNo = (
  c: Pick<LegalCase, 'caseType' | 'number' | 'year' | 'bench' | 'court'>
) =>
  `${c.caseType} ${c.number}/${c.year}${c.court === 'High Court' ? (BENCH_CODE[c.bench] ?? (c.bench !== 'Indore' ? ` (${c.bench})` : '')) : ''}`;

const side = (ids: string[], parties: Party[]) => {
  const first = parties.find(p => p.id === ids[0])?.name ?? '—';
  return ids.length > 1 ? `${first} & ${ids.length - 1} other(s)` : first;
};

export const caseTitle = (
  c: Pick<LegalCase, 'petitioners' | 'respondents'>,
  parties: Party[]
) => `${side(c.petitioners, parties)} vs ${side(c.respondents, parties)}`;

export const opt = (values: readonly string[]): Option[] =>
  values.map(v => ({ id: v, text: v }));

/** Similar case with the same advocate: 20% of the fee, expenses in full. */
export function billAmounts(fee: number, expenses: number, similar: boolean) {
  const appliedFee = similar ? Math.round(fee * 0.2) : fee;
  const gross = appliedFee + expenses;
  const tds = Math.round(gross * 0.1);
  return { fee: appliedFee, expenses, gross, tds, net: gross - tds };
}
