import { useState } from 'react';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import { ConfirmDialog, GridPanel } from 'shared/new-components';
import ActionDialog, { type Field, type Values } from './ActionDialog';

interface MasterGridProps<T extends { id: string }> {
  rows: T[];
  columns: Controls.ColumnProps<T>[];
  searchFields: (keyof T)[];
  /** Singular name used on buttons and messages, e.g. "Advocate". */
  noun: string;
  note?: string;
  fields: Field[];
  blank: Values;
  toValues: (row: T) => Values;
  /** Return a message to stop with an error. `id` is empty for a new row. */
  save: (values: Values, id: string) => string | null | void;
  remove?: (row: T) => string | null | void;
  label: (row: T) => string;
  readOnly?: boolean;
}

/** List + add / edit dialog + delete, shared by every master. */
export default function MasterGrid<T extends { id: string }>({
  rows,
  columns,
  searchFields,
  noun,
  note,
  fields,
  blank,
  toValues,
  save,
  remove,
  label,
  readOnly = false,
}: MasterGridProps<T>) {
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [removing, setRemoving] = useState<T | null>(null);
  const row = editing && editing !== 'new' ? editing : undefined;

  return (
    <>
      <GridPanel
        data={rows}
        columns={columns}
        searchBox
        searchPlaceholder={`Search ${noun.toLowerCase()}...`}
        searchFields={searchFields}
        pagination={{ rows: 10 }}
        dataKey="id"
        onEdit={readOnly ? undefined : r => setEditing(r)}
        onRemove={readOnly || !remove ? undefined : r => setRemoving(r)}
        toolbar={
          readOnly ? undefined : (
            <Button
              label={`Add ${noun}`}
              icon="plus"
              variant="primary"
              onClick={() => setEditing('new')}
            />
          )
        }
      />

      <ActionDialog
        visible={!!editing}
        onHide={() => setEditing(null)}
        title={row ? `Edit ${noun}` : `Add ${noun}`}
        subtitle={row ? label(row) : undefined}
        note={note}
        fields={fields}
        initial={row ? toValues(row) : blank}
        submitLabel={row ? 'Update' : 'Save'}
        submitIcon="save"
        onSubmit={values => {
          const error = save(values, row?.id ?? '');
          if (error) return error;
          ToastService.success(`${noun} ${row ? 'updated' : 'added'}.`);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        visible={!!removing}
        onHide={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing || !remove) return;
          const error = remove(removing);
          if (error) ToastService.error(error);
          else ToastService.success(`${noun} deleted.`);
          setRemoving(null);
        }}
        title={`Delete ${noun.toLowerCase()}?`}
        message={removing ? `${label(removing)} will be removed.` : ''}
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
}
