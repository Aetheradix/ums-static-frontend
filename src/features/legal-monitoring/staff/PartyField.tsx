import { useState } from 'react';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import ActionDialog from '../components/ActionDialog';
import { MultiPick } from '../components/ui';
import { PARTY_CATEGORIES } from '../data';
import { useLegalStore } from '../store';
import { opt } from '../utils';

type Side = 'Petitioner' | 'Respondent';

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Petitioners or respondents of the case being entered. A name used in an
 * earlier case can be picked again; a new name is added right here.
 */
export function PartyField({
  side,
  value,
  onChange,
}: {
  side: Side;
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const parties = useLegalStore(s => s.parties);
  const saveParty = useLegalStore(s => s.saveParty);
  const [adding, setAdding] = useState(false);

  const options = parties
    .filter(
      p =>
        value.includes(p.id) ||
        (p.active && (p.partyType === side || p.partyType === 'Both'))
    )
    .map(p => ({ id: p.id, text: `${p.name} (${p.category})` }));

  const add = (v: Record<string, string>) => {
    const name = v.name.trim();
    const known = parties.find(p => same(p.name, name));
    if (known) {
      if (value.includes(known.id))
        return `${known.name} is already added as ${side.toLowerCase()} in this case.`;
      // Same name was on the other side in an earlier case: allow both sides.
      if (known.partyType !== side && known.partyType !== 'Both')
        saveParty({ ...known, partyType: 'Both' });
      onChange([...value, known.id]);
      ToastService.success(`${known.name} added as ${side.toLowerCase()}.`);
      setAdding(false);
      return;
    }
    const error = saveParty({
      id: '',
      name,
      partyType: side,
      category: v.category,
      contact: v.contact?.trim() ?? '',
      address: v.address?.trim() ?? '',
      active: true,
    });
    if (error) return error;
    const created = useLegalStore
      .getState()
      .parties.find(p => same(p.name, name));
    if (created) onChange([...value, created.id]);
    ToastService.success(`${name} added as ${side.toLowerCase()}.`);
    setAdding(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <MultiPick
            label={`${side}(s) — ${value.length} added`}
            required
            options={options}
            value={value}
            onChange={onChange}
          />
        </div>
        <Button
          label={`Add New ${side}`}
          icon="plus"
          variant="outlined"
          onClick={() => setAdding(true)}
        />
      </div>

      {value.length > 0 && (
        <ol className="flex flex-col gap-1">
          {value.map((id, i) => {
            const p = parties.find(x => x.id === id);
            return (
              <li
                key={id}
                className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800/60"
              >
                <span className="min-w-0 text-slate-800 dark:text-slate-100">
                  <span className="mr-2 font-semibold text-slate-500 dark:text-slate-400">
                    {side === 'Petitioner' ? 'P' : 'R'}
                    {i + 1}.
                  </span>
                  {p?.name ?? id}
                  {p && (
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                      {p.category}
                    </span>
                  )}
                </span>
                <Button
                  icon="times"
                  variant="outlined"
                  size="small"
                  onClick={() => onChange(value.filter(x => x !== id))}
                />
              </li>
            );
          })}
        </ol>
      )}

      <ActionDialog
        visible={adding}
        onHide={() => setAdding(false)}
        title={`Add New ${side}`}
        subtitle="Write the name exactly as it is in the petition."
        fields={[
          {
            key: 'name',
            label: `${side} Name`,
            type: 'text',
            required: true,
            full: true,
          },
          {
            key: 'category',
            label: 'Category',
            type: 'select',
            required: true,
            options: opt(PARTY_CATEGORIES),
          },
          { key: 'contact', label: 'Contact No.', type: 'text' },
          {
            key: 'address',
            label: 'Address',
            type: 'textarea',
            rows: 2,
            full: true,
          },
        ]}
        submitLabel={`Add ${side}`}
        submitIcon="plus"
        onSubmit={add}
      />
    </div>
  );
}
