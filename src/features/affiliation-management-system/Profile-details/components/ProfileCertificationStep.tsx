import {
  Controller,
  useWatch,
  type Control,
  type FormState,
  type Path,
} from 'react-hook-form';
import { Checkbox as PrimeCheckbox } from 'primereact/checkbox';
import { FileUpload, TextBox } from 'shared/components/forms';
import { FormCard, FormGrid } from 'shared/new-components';
import type { ProfileDetailsFormData } from './form.hook';

interface ProfileCertificationStepProps {
  register: (name: Path<ProfileDetailsFormData>) => {
    control: Control<ProfileDetailsFormData>;
    name: Path<ProfileDetailsFormData>;
  };
  control: Control<ProfileDetailsFormData>;
  formState: FormState<ProfileDetailsFormData>;
}

export default function ProfileCertificationStep({
  control,
  formState,
}: ProfileCertificationStepProps) {
  // Both names come from the General Info step.
  const principalName = useWatch({ control, name: 'principalDirectorName' });
  const chairmanName = useWatch({ control, name: 'chairmanName' });

  return (
    <>
      <div className="mb-4 text-blue-700 font-semibold border-l-2 border-blue-500 pl-2">
        Section 14: Declaration & Signatures
      </div>

      <FormCard title="DECLARATION BY THE PRINCIPAL" icon="check-circle">
        <div className="flex flex-col gap-4">
          <FormGrid columns={2}>
            <TextBox
              label="Principal Name"
              value={principalName || ''}
              readOnly
            />
            <TextBox
              label="Chairman / Secretary Name"
              placeholder="Auto-filled from General Info"
              value={chairmanName || ''}
              readOnly
            />
          </FormGrid>
          <FileUpload
            label="Affidavit of the Principal"
            name="principalAffidavit"
            control={control}
            mode="file"
            accept=".pdf,image/*"
            uploadNote="Upload the affidavit signed by the principal"
            errorMessage={
              formState.errors.principalAffidavit?.message as string
            }
          />
          <FileUpload
            label="Affidavit of the Chairman / Secretary"
            name="chairmanAffidavit"
            control={control}
            mode="file"
            accept=".pdf,image/*"
            uploadNote="Upload the affidavit signed by the chairman / secretary"
            errorMessage={formState.errors.chairmanAffidavit?.message as string}
          />
        </div>
      </FormCard>

      <div className="mt-8 mb-4">
        <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
          <Controller
            name="isDeclared"
            control={control}
            render={({ field }) => (
              <PrimeCheckbox
                inputId="isDeclared"
                checked={field.value}
                onChange={e => field.onChange(e.checked)}
              />
            )}
          />
          <label
            htmlFor="isDeclared"
            className="text-sm font-medium text-gray-800 cursor-pointer"
          >
            I hereby declare that all the information provided in this form is
            true and correct to the best of my knowledge and belief.
          </label>
        </div>
        {formState.errors.isDeclared?.message && (
          <span className="text-red-500 text-xs mt-2 block pl-2">
            {formState.errors.isDeclared?.message as string}
          </span>
        )}
      </div>
    </>
  );
}
