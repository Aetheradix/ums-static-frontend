import { useEffect, useState } from 'react';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import {
  DatePicker,
  DropDownList,
  FileUpload,
  NumberBox,
  TextArea,
  TextBox,
} from 'shared/components/forms';
import { FormGrid, FormPopup } from 'shared/new-components';
import { fromIso, toIso, type Option } from '../utils';
import { StageNote } from './ui';

export type Values = Record<string, string>;

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'number' | 'file' | 'select';
  required?: boolean;
  options?: Option[];
  placeholder?: string;
  subLabel?: string;
  rows?: number;
  /** Take the full width of the dialog. */
  full?: boolean;
  /** Date limits. */
  noFuture?: boolean;
  noPast?: boolean;
}

interface Alternate {
  label: string;
  icon?: string;
  /** Keys that must be filled for this button (instead of `required`). */
  require?: string[];
  onClick: (values: Values) => string | void;
}

interface ActionDialogProps {
  visible: boolean;
  onHide: () => void;
  title: string;
  subtitle?: string;
  note?: React.ReactNode;
  tone?: 'info' | 'warning' | 'success' | 'danger';
  fields: Field[];
  initial?: Values;
  submitLabel: string;
  submitIcon?: string;
  /** Return a message to stop and show it as an error. */
  onSubmit: (values: Values) => string | void;
  /** Second way out of the dialog, e.g. "Return with remarks". */
  alternate?: Alternate;
  size?: 'default' | 'lg' | 'xl';
  /** Extra content above the fields; gets the live values. */
  children?: React.ReactNode | ((values: Values) => React.ReactNode);
}

/**
 * One workflow step = one dialog. The page only describes the fields and what
 * happens on submit; the dialog owns the form state and the required checks.
 */
export default function ActionDialog({
  visible,
  onHide,
  title,
  subtitle,
  note,
  tone = 'info',
  fields,
  initial,
  submitLabel,
  submitIcon = 'check',
  onSubmit,
  alternate,
  size = 'lg',
  children,
}: ActionDialogProps) {
  const [values, setValues] = useState<Values>({});

  useEffect(() => {
    if (visible) setValues(initial ?? {});
    // Reset only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const put = (key: string, value: string) =>
    setValues(v => ({ ...v, [key]: value }));

  const run = (keys: string[], handler: (values: Values) => string | void) => {
    const missing = fields.find(
      f => keys.includes(f.key) && !(values[f.key] ?? '').trim()
    );
    if (missing) {
      ToastService.error(`Enter: ${missing.label}`);
      return;
    }
    const error = handler(values);
    if (error) ToastService.error(error);
  };

  const control = (f: Field) => {
    const value = values[f.key] ?? '';
    const base = {
      label: f.label,
      required: f.required,
      placeholder: f.placeholder,
    };
    const common = { ...base, subLabel: f.subLabel };
    switch (f.type) {
      case 'textarea':
        return (
          <TextArea
            {...common}
            rows={f.rows ?? 3}
            value={value}
            onChange={v => put(f.key, v)}
          />
        );
      case 'date':
        return (
          <DatePicker
            {...base}
            value={fromIso(value)}
            maxDate={f.noFuture ? new Date() : undefined}
            minDate={f.noPast ? new Date() : undefined}
            appendTo={document.body}
            onChange={v => put(f.key, v ? toIso(v) : '')}
          />
        );
      case 'number':
        return (
          <NumberBox
            {...common}
            min={0}
            value={value === '' ? undefined : Number(value)}
            onChange={v =>
              put(f.key, v === null || v === undefined ? '' : String(v))
            }
          />
        );
      case 'file':
        return (
          <FileUpload
            {...base}
            mode="file"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            value={value || null}
            onChange={file => put(f.key, file?.name ?? '')}
          />
        );
      case 'select':
        return (
          <DropDownList
            {...common}
            data={f.options ?? []}
            textField="text"
            valueField="id"
            appendTo={document.body}
            filter={(f.options?.length ?? 0) > 8}
            value={value}
            onChange={v => put(f.key, (v as string) ?? '')}
          />
        );
      default:
        return (
          <TextBox {...common} value={value} onChange={v => put(f.key, v)} />
        );
    }
  };

  return (
    <FormPopup
      visible={visible}
      onHide={onHide}
      title={title}
      subtitle={subtitle}
      size={size}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button label="Cancel" variant="outlined" onClick={onHide} />
          {alternate && (
            <Button
              label={alternate.label}
              icon={alternate.icon ?? 'undo'}
              variant="danger"
              onClick={() => run(alternate.require ?? [], alternate.onClick)}
            />
          )}
          <Button
            label={submitLabel}
            icon={submitIcon}
            variant="primary"
            onClick={() =>
              run(
                fields.filter(f => f.required).map(f => f.key),
                onSubmit
              )
            }
          />
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {note && <StageNote tone={tone}>{note}</StageNote>}
        {typeof children === 'function' ? children(values) : children}
        {fields.length > 0 && (
          <FormGrid columns={2}>
            {fields.map(f => (
              <div key={f.key} className={f.full ? 'col-span-full' : ''}>
                {control(f)}
              </div>
            ))}
          </FormGrid>
        )}
      </div>
    </FormPopup>
  );
}
