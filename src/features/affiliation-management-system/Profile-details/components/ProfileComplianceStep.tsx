import { useWatch } from 'react-hook-form';
import type { Control, FormState, Path } from 'react-hook-form';
import {
  DropDownList,
  FileUpload,
  TextArea,
  TextBox,
} from 'shared/components/forms';
import { FormCard, FormGrid } from 'shared/new-components';
import type { ProfileDetailsFormData } from './form.hook';
import { yesNoNaOptions } from './options';

interface ProfileComplianceStepProps {
  register: (name: Path<ProfileDetailsFormData>) => {
    control: Control<ProfileDetailsFormData>;
    name: Path<ProfileDetailsFormData>;
  };
  control: Control<ProfileDetailsFormData>;
  formState: FormState<ProfileDetailsFormData>;
}

const CURRENT_YEAR = new Date().getFullYear();

const toYearOption = (year: number) => ({
  id: String(year),
  name: String(year),
});

// Year of NAAC accreditation: current year back to 25 years ago.
const naacYearOptions = Array.from({ length: 26 }, (_, i) =>
  toYearOption(CURRENT_YEAR - i)
);

// Year up to which the NAAC accreditation is valid: 5 years back to 10 years ahead.
const naacValidityOptions = Array.from({ length: 16 }, (_, i) =>
  toYearOption(CURRENT_YEAR - 5 + i)
);

const naacCycleOptions = [
  '1 year',
  '1–2 year',
  '2–3 year',
  '4–5 year',
  '5–6 year',
].map(name => ({ id: name, name }));

export default function ProfileComplianceStep({
  register,
  control,
  formState,
}: ProfileComplianceStepProps) {
  const isStatutoryNormsAdhered = useWatch({
    control,
    name: 'statutoryNormsAdhered',
  });

  const isAisheRegistered = useWatch({ control, name: 'aisheRegistered' });
  const isNaacAccredited = useWatch({ control, name: 'naacAccredited' });

  const isMpGovtPermission = useWatch({
    control,
    name: 'mpGovtPermission',
  });

  return (
    <>
      <FormCard title="BUDGET & BOOKS OF ACCOUNT" icon="money-bill">
        <div className="flex flex-col gap-4">
          <TextBox
            label="Source of funding of the society"
            placeholder="Enter Details"
            {...register('sourceOfFunding')}
            errorMessage={formState.errors.sourceOfFunding?.message as string}
          />
          <TextBox
            label="Annual projected income & expenditure for the course"
            placeholder="Enter Details"
            {...register('annualProjectedIncome')}
            errorMessage={
              formState.errors.annualProjectedIncome?.message as string
            }
          />
          <FormGrid columns={2}>
            <DropDownList
              label="Regular books of accounts maintained?"
              name="regularBooksMaintained"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.regularBooksMaintained?.message as string
              }
            />
            <DropDownList
              label="Accounts audited regularly by CA?"
              name="accountsAudited"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={formState.errors.accountsAudited?.message as string}
            />
          </FormGrid>
          <FileUpload
            label="Latest Audit Report"
            name="latestAuditReport"
            control={control}
            mode="file"
            accept=".pdf,image/*"
            uploadNote="Upload the latest audit report certified by the CA"
            errorMessage={formState.errors.latestAuditReport?.message as string}
          />
        </div>
      </FormCard>

      <FormCard title="STATUTORY COMPLIANCE" icon="check-circle">
        <div className="flex flex-col gap-4">
          <TextBox
            label="Conditions laid down by statutory body & compliance status (AICTE/NCTE/BCI/MCI etc.)"
            placeholder="Enter Details"
            {...register('statutoryConditions')}
            errorMessage={
              formState.errors.statutoryConditions?.message as string
            }
          />
          <FormGrid columns={2}>
            <TextBox
              label="Session / year up to which permission granted"
              placeholder="Enter Year/Session"
              {...register('sessionPermissionGranted')}
              errorMessage={
                formState.errors.sessionPermissionGranted?.message as string
              }
            />
            <DropDownList
              label="MP Govt. Permission Issued? (Dept. Higher/Technical/Medical Education)"
              name="mpGovtPermission"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.mpGovtPermission?.message as string
              }
            />
          </FormGrid>
          {isMpGovtPermission === 'yes' && (
            <TextArea
              label="Conditions imposed by MP Govt. & compliance status"
              placeholder="Enter Details"
              rows={3}
              {...register('mpGovtConditions')}
              errorMessage={
                formState.errors.mpGovtConditions?.message as string
              }
            />
          )}
        </div>
      </FormCard>

      <FormCard title="UNIVERSITY REQUIREMENTS & COMPLIANCE" icon="building">
        <div className="flex flex-col gap-4">
          <FormGrid columns={1}>
            <DropDownList
              label="Statute 28 fulfilled?"
              name="statute28Fulfilled"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.statute28Fulfilled?.message as string
              }
            />
          </FormGrid>
          <TextBox
            label="Fee Deposits to University (Affiliation, Renewal, Sports, Cultural, Exam & Other Fees)"
            placeholder="Enter Details"
            {...register('endowmentFundDetails')}
            errorMessage={
              formState.errors.endowmentFundDetails?.message as string
            }
          />
          <TextBox
            label="Deposit in the Endowment Found?"
            placeholder="Enter Details"
            {...register('endowmentFundDeposit')}
            errorMessage={
              formState.errors.endowmentFundDeposit?.message as string
            }
          />
          <FormGrid columns={1}>
            <DropDownList
              label="Statutory norms adhered?"
              name="statutoryNormsAdhered"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.statutoryNormsAdhered?.message as string
              }
            />
          </FormGrid>
          {isStatutoryNormsAdhered === 'yes' && (
            <TextBox
              label="Statutory Norms Remarks"
              placeholder="Enter Details"
              {...register('statutoryNormsRemarks')}
              errorMessage={
                formState.errors.statutoryNormsRemarks?.message as string
              }
            />
          )}

          <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
            <FormGrid columns={isAisheRegistered === 'yes' ? 2 : 1}>
              <DropDownList
                label="AISHE?"
                name="aisheRegistered"
                control={control}
                placeholder="Select"
                data={yesNoNaOptions}
                textField="name"
                valueField="id"
                errorMessage={
                  formState.errors.aisheRegistered?.message as string
                }
              />
              {isAisheRegistered === 'yes' && (
                <TextBox
                  label="AISHE Number"
                  placeholder="e.g. C-12345"
                  {...register('aisheNumber')}
                  errorMessage={formState.errors.aisheNumber?.message as string}
                />
              )}
            </FormGrid>
            {isAisheRegistered === 'yes' && (
              <div className="mt-4">
                <FileUpload
                  label="AISHE Certificate"
                  name="aisheCertificate"
                  control={control}
                  mode="file"
                  accept=".pdf,image/*"
                  uploadNote="Upload the AISHE certificate"
                  errorMessage={
                    formState.errors.aisheCertificate?.message as string
                  }
                />
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
            <FormGrid columns={isNaacAccredited === 'yes' ? 4 : 1}>
              <DropDownList
                label="NAAC?"
                name="naacAccredited"
                control={control}
                placeholder="Select"
                data={yesNoNaOptions}
                textField="name"
                valueField="id"
                errorMessage={
                  formState.errors.naacAccredited?.message as string
                }
              />
              {isNaacAccredited === 'yes' && (
                <>
                  <DropDownList
                    label="NAAC Year"
                    name="naacYear"
                    control={control}
                    placeholder="Select"
                    data={naacYearOptions}
                    textField="name"
                    valueField="id"
                    errorMessage={formState.errors.naacYear?.message as string}
                  />
                  <DropDownList
                    label="NAAC Validity"
                    name="naacValidity"
                    control={control}
                    placeholder="Select"
                    data={naacValidityOptions}
                    textField="name"
                    valueField="id"
                    errorMessage={
                      formState.errors.naacValidity?.message as string
                    }
                  />
                  <DropDownList
                    label="NAAC Cycle"
                    name="naacCycle"
                    control={control}
                    placeholder="Select"
                    data={naacCycleOptions}
                    textField="name"
                    valueField="id"
                    errorMessage={formState.errors.naacCycle?.message as string}
                  />
                </>
              )}
            </FormGrid>
          </div>
        </div>
      </FormCard>
    </>
  );
}
