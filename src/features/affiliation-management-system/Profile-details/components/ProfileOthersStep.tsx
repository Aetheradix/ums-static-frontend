import type { Control, FormState, Path } from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import { DropDownList, FileUpload, TextBox } from 'shared/components/forms';
import { FormCard, FormGrid } from 'shared/new-components';
import MultiPhotoUpload from './MultiPhotoUpload';
import type { ProfileDetailsFormData } from './form.hook';
import { yesNoNaOptions } from './options';

interface ProfileOthersStepProps {
  register: (name: Path<ProfileDetailsFormData>) => {
    control: Control<ProfileDetailsFormData>;
    name: Path<ProfileDetailsFormData>;
  };
  control: Control<ProfileDetailsFormData>;
  formState: FormState<ProfileDetailsFormData>;
}

export default function ProfileOthersStep({
  register,
  control,
  formState,
}: ProfileOthersStepProps) {
  const isParkingAvailable = useWatch({ control, name: 'parkingSpace' });
  const isWaterPurifierAvailable = useWatch({
    control,
    name: 'waterPurifierAvailable',
  });
  const isTransportAvailable = useWatch({
    control,
    name: 'transportAvailable',
  });
  const transportCount = useWatch({ control, name: 'transportCount' });
  const busCount = Math.max(0, parseInt(transportCount, 10) || 0);
  const isLiftAvailable = useWatch({ control, name: 'liftAvailable' });
  const isRampAvailable = useWatch({ control, name: 'rampAvailable' });

  return (
    <>
      <FormCard title="CAMPUS AMENITIES" icon="compass">
        <FormGrid columns={2}>
          <DropDownList
            label="Parking space available?"
            name="parkingSpace"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={formState.errors.parkingSpace?.message as string}
          />
          <DropDownList
            label="Drinking Water Available?"
            name="drinkingWaterAvailable"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={
              formState.errors.drinkingWaterAvailable?.message as string
            }
          />
        </FormGrid>
        {isParkingAvailable === 'yes' && (
          <div className="mt-4">
            <FileUpload
              label="Parking Space Photo"
              name="parkingPhoto"
              control={control}
              mode="photo"
              accept="image/*"
              errorMessage={formState.errors.parkingPhoto?.message as string}
            />
          </div>
        )}
        <div className="mt-4">
          <FormGrid columns={2}>
            <DropDownList
              label="Water Purifier Available?"
              name="waterPurifierAvailable"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.waterPurifierAvailable?.message as string
              }
            />
            <DropDownList
              label="CCTV Available?"
              name="cctvAvailable"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={formState.errors.cctvAvailable?.message as string}
            />
          </FormGrid>
        </div>
        {isWaterPurifierAvailable === 'yes' && (
          <div className="mt-4">
            <FileUpload
              label="Water Purifier Photo"
              name="waterPurifierPhoto"
              control={control}
              mode="photo"
              accept="image/*"
              errorMessage={
                formState.errors.waterPurifierPhoto?.message as string
              }
            />
          </div>
        )}

        <div className="mt-6 border-t border-gray-100 pt-4">
          <FormGrid columns={isTransportAvailable === 'yes' ? 2 : 1}>
            <DropDownList
              label="Transport / Bus Services Available?"
              name="transportAvailable"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.transportAvailable?.message as string
              }
            />
            {isTransportAvailable === 'yes' && (
              <TextBox
                label="Number of Buses / Vehicles"
                placeholder="e.g. 6"
                maxLength={2}
                {...register('transportCount')}
                errorMessage={
                  formState.errors.transportCount?.message as string
                }
              />
            )}
          </FormGrid>
          {isTransportAvailable === 'yes' && busCount > 0 && (
            <div className="mt-4">
              <FormGrid columns={3}>
                {Array.from({ length: busCount }, (_, index) => (
                  <TextBox
                    key={index}
                    label={`Bus Number ${index + 1}`}
                    placeholder="e.g. MP09 AB 1234"
                    {...register(`busNumbers.${index}`)}
                  />
                ))}
              </FormGrid>
            </div>
          )}
          {isTransportAvailable === 'yes' && (
            <div className="mt-4">
              <MultiPhotoUpload
                control={control}
                name="transportPhotos"
                label="Transport / Bus Photos"
                subLabel="Upload one or more photos of the transport fleet"
              />
            </div>
          )}
        </div>
      </FormCard>

      <FormCard title="ACCESSIBILITY / DIVYANG FACILITIES" icon="users">
        <FormGrid columns={2}>
          <DropDownList
            label="Ramp Available?"
            name="rampAvailable"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={formState.errors.rampAvailable?.message as string}
          />
          <DropDownList
            label="Lift Available?"
            name="liftAvailable"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={formState.errors.liftAvailable?.message as string}
          />
          <DropDownList
            label="Accessible Toilet?"
            name="accessibleToilet"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={formState.errors.accessibleToilet?.message as string}
          />
          <DropDownList
            label="Accessible Classroom?"
            name="accessibleClassroom"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={
              formState.errors.accessibleClassroom?.message as string
            }
          />
        </FormGrid>
        {isRampAvailable === 'yes' && (
          <div className="mt-4">
            <FileUpload
              label="Ramp Photo"
              name="rampPhoto"
              control={control}
              mode="photo"
              accept="image/*"
              errorMessage={formState.errors.rampPhoto?.message as string}
            />
          </div>
        )}
        {isLiftAvailable === 'yes' && (
          <div className="mt-4">
            <FileUpload
              label="Lift Photo"
              name="liftPhoto"
              control={control}
              mode="photo"
              accept="image/*"
              errorMessage={formState.errors.liftPhoto?.message as string}
            />
          </div>
        )}
      </FormCard>
    </>
  );
}
