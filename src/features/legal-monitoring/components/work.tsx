import { useState } from 'react';
import { ToastService } from 'services';
import { Tabs } from 'shared/new-components';
import type { Role } from '../types';
import ActionDialog, { type Field, type Values } from './ActionDialog';
import { RowAction } from './ui';

/**
 * One workflow step a login can take on a row. Pages only list these; the
 * engine below draws the row buttons, opens the dialog and shows the toast.
 */
export interface WorkAction<R> {
  label: string;
  icon: string;
  variant?: 'primary' | 'outlined' | 'success' | 'danger' | 'warning';
  /** Row is at the stage where this step applies. */
  when: (row: R) => boolean;
  /** No dialog: run straight away (navigate, reminder, ...). */
  direct?: (row: R) => void;
  title?: string;
  subtitle?: (row: R) => string;
  note?: (row: R) => React.ReactNode;
  tone?: 'info' | 'warning' | 'success' | 'danger';
  fields?: (row: R) => Field[];
  initial?: (row: R) => Values;
  preview?: (row: R, values: Values) => React.ReactNode;
  submitLabel?: string;
  /** Do the step. Return a message to stop with an error. */
  submit?: (row: R, values: Values) => string | void;
  /** Success toast. */
  done?: string | ((row: R, values: Values) => string);
  alternate?: {
    label: string;
    icon?: string;
    require?: string[];
    submit: (row: R, values: Values) => string | void;
    done: string;
  };
}

export function useWork<R extends { id: string }>(actions: WorkAction<R>[]) {
  const [open, setOpen] = useState<{ action: WorkAction<R>; row: R } | null>(
    null
  );
  const close = () => setOpen(null);

  const buttons = (row: R) =>
    actions
      .filter(a => a.when(row))
      .map(a => (
        <RowAction
          key={a.label}
          label={a.label}
          icon={a.icon}
          variant={a.variant}
          onClick={() =>
            a.direct ? a.direct(row) : setOpen({ action: a, row })
          }
        />
      ));

  const a = open?.action;
  const row = open?.row;
  const dialog = (
    <ActionDialog
      visible={!!open}
      onHide={close}
      title={a?.title ?? a?.label ?? ''}
      subtitle={a && row ? a.subtitle?.(row) : undefined}
      note={a && row ? a.note?.(row) : undefined}
      tone={a?.tone}
      fields={a && row ? (a.fields?.(row) ?? []) : []}
      initial={a && row ? a.initial?.(row) : undefined}
      submitLabel={a?.submitLabel ?? a?.label ?? 'Save'}
      submitIcon={a?.icon}
      onSubmit={values => {
        if (!a || !row) return;
        const error = a.submit?.(row, values);
        if (error) return error;
        const done =
          typeof a.done === 'function' ? a.done(row, values) : a.done;
        if (done) ToastService.success(done);
        close();
      }}
      alternate={
        a?.alternate && row
          ? {
              label: a.alternate.label,
              icon: a.alternate.icon,
              require: a.alternate.require,
              onClick: values => {
                const error = a.alternate!.submit(row, values);
                if (error) return error;
                ToastService.success(a.alternate!.done);
                close();
              },
            }
          : undefined
      }
    >
      {a?.preview && row ? values => a.preview!(row, values) : undefined}
    </ActionDialog>
  );

  return { buttons, dialog };
}

/**
 * Two views of the same register: what is lying in this login, and
 * everything the login is allowed to see.
 */
export function QueueTabs<R extends { owner: Role | null }>({
  rows,
  role,
  allLabel = 'All',
  children,
}: {
  rows: R[];
  role: Role;
  allLabel?: string;
  children: (rows: R[], mine: boolean) => React.ReactNode;
}) {
  const mine = rows.filter(r => r.owner === role);
  return (
    <Tabs
      tabs={[
        {
          title: `Waiting in This Login (${mine.length})`,
          content: children(mine, true),
        },
        {
          title: `${allLabel} (${rows.length})`,
          content: children(rows, false),
        },
      ]}
    />
  );
}
