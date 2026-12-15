import { useEffect } from 'react';
import type {
  Control,
  FormState,
  Path,
  UseFormSetValue,
} from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import {
  DropDownList,
  FileUpload,
  TextArea,
  TextBox,
} from 'shared/components/forms';
import { FormCard, FormGrid } from 'shared/new-components';
import { getCollegeRegistration } from '../../registrationStore';
import MultiPhotoUpload from './MultiPhotoUpload';
import type { ProfileDetailsFormData } from './form.hook';
import { yesNoNaOptions } from './options';

interface ProfileLandBuildingStepProps {
  register: (name: Path<ProfileDetailsFormData>) => {
    control: Control<ProfileDetailsFormData>;
    name: Path<ProfileDetailsFormData>;
  };
  control: Control<ProfileDetailsFormData>;
  formState: FormState<ProfileDetailsFormData>;
  setValue: UseFormSetValue<ProfileDetailsFormData>;
}

// Land Type and Building Type share one option list: the Building Type is
// auto-set from the Land Type, so ownership documents are collected only once.
const ownershipTypeOptions = [
  { id: 'self-owned', name: 'Self-Owned' },
  { id: 'society-owned', name: 'Society-Owned' },
  { id: 'rented', name: 'Rented' },
  { id: 'lease', name: 'Lease' },
];

const guardArrangementOptions = [
  { id: 'self-hired', name: 'Self Hired' },
  { id: 'agency', name: 'Agency' },
];

export default function ProfileLandBuildingStep({
  register,
  control,
  formState,
  setValue,
}: ProfileLandBuildingStepProps) {
  // Regulatory body selected during college registration (e.g. UGC, AICTE, BCI)
  const regulatoryBody = getCollegeRegistration()?.approvalAuthority;

  const landType = useWatch({ control, name: 'landType' });
  const isSafetyGuardsAvailable = useWatch({
    control,
    name: 'safetyGuardsAvailable',
  });
  const guardArrangement = useWatch({ control, name: 'guardArrangement' });
  const isSharedCampus = useWatch({ control, name: 'sharedCampus' });
  const latitude = useWatch({ control, name: 'latitude' });
  const longitude = useWatch({ control, name: 'longitude' });

  // Building Type always follows the Land Type.
  useEffect(() => {
    setValue('buildingType', landType || '');
  }, [landType, setValue]);

  // Auto-capture the building's latitude/longitude for geolocation tagging.
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setValue('latitude', position.coords.latitude.toFixed(6), {
            shouldValidate: true,
          });
          setValue('longitude', position.coords.longitude.toFixed(6), {
            shouldValidate: true,
          });
        },
        error => {
          console.error(error);
        }
      );
    }
  }, [setValue]);

  return (
    <>
      <FormCard title="LAND DETAILS" icon="map">
        <FormGrid columns={2}>
          <DropDownList
            label={
              regulatoryBody
                ? `As per ${regulatoryBody} land requirement norms fulfilled?`
                : 'As per regulatory body land requirement norms fulfilled?'
            }
            subLabel={
              regulatoryBody ? `Regulatory body: ${regulatoryBody}` : undefined
            }
            name="landNormsFulfilled"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={
              formState.errors.landNormsFulfilled?.message as string
            }
          />
          <DropDownList
            label="Land Type"
            name="landType"
            control={control}
            placeholder="Select Land Type"
            data={ownershipTypeOptions}
            textField="name"
            valueField="id"
            errorMessage={formState.errors.landType?.message as string}
          />
          <TextBox
            label="Total Land Area"
            placeholder="e.g. 5.2 Acres"
            {...register('landTotalArea')}
            errorMessage={formState.errors.landTotalArea?.message as string}
          />
        </FormGrid>

        {(landType === 'self-owned' || landType === 'society-owned') && (
          <div className="mt-4 flex flex-col gap-4">
            <FileUpload
              label="Registry Document"
              name="landRegistryDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              uploadNote="Upload the registry document of the land and building"
              errorMessage={
                formState.errors.landRegistryDocument?.message as string
              }
            />
            <FileUpload
              label="TNCP / Diversion Document"
              name="landDiversionDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              uploadNote="Upload the TNCP approval / land diversion document"
              errorMessage={
                formState.errors.landDiversionDocument?.message as string
              }
            />
            <FileUpload
              label="Local Body Permission Document"
              name="landLocalBodyPermission"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              uploadNote="Upload the permission issued by the local body"
              errorMessage={
                formState.errors.landLocalBodyPermission?.message as string
              }
            />
          </div>
        )}
        {landType === 'rented' && (
          <div className="mt-4">
            <FileUpload
              label="Land & Building Rent Agreement"
              name="landRentAgreement"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              uploadNote="Upload the registered rent agreement"
              errorMessage={
                formState.errors.landRentAgreement?.message as string
              }
            />
          </div>
        )}
        {landType === 'lease' && (
          <div className="mt-4">
            <FileUpload
              label="Land & Building Lease Deed / Document"
              name="landLeaseDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              uploadNote="Upload the lease deed or related documents"
              errorMessage={
                formState.errors.landLeaseDocument?.message as string
              }
            />
          </div>
        )}
        <div className="mt-4">
          <FileUpload
            label="Upload Khasra Document"
            name="landDocumentsDocument"
            control={control}
            mode="file"
            accept=".pdf,image/*"
            uploadNote="Upload the Khasra / land record document"
            errorMessage={
              formState.errors.landDocumentsDocument?.message as string
            }
          />
        </div>
      </FormCard>

      <FormCard title="BUILDING DETAILS" icon="building">
        <FormGrid columns={3}>
          <DropDownList
            label="Building Type"
            name="buildingType"
            control={control}
            placeholder="Select Land Type first"
            data={ownershipTypeOptions}
            disabled
            subLabel="Auto-set as per Land Type"
            textField="name"
            valueField="id"
            errorMessage={formState.errors.buildingType?.message as string}
          />
          <TextBox
            label="Total Area"
            placeholder="e.g. 80,000 Sq. Ft."
            {...register('totalArea')}
            errorMessage={formState.errors.totalArea?.message as string}
          />
          <TextBox
            label="Built-up Area"
            placeholder="e.g. 45,000 Sq. Ft."
            {...register('builtUpArea')}
            errorMessage={formState.errors.builtUpArea?.message as string}
          />
        </FormGrid>

        <div className="mt-4">
          <TextArea
            label="Description of Building & Surroundings"
            placeholder="Describe construction quality, open space, gardens, light & air, overall ambiance"
            rows={3}
            {...register('qualityOfBuilding')}
            errorMessage={formState.errors.qualityOfBuilding?.message as string}
          />
        </div>
        <div className="mt-4">
          <TextArea
            label="Built-up Accommodation Details (Rooms, Verandah, etc.)"
            placeholder="Describe rooms, verandahs, office space, laboratories, galleries etc."
            rows={3}
            {...register('accommodationDetails')}
            errorMessage={
              formState.errors.accommodationDetails?.message as string
            }
          />
        </div>
        <div className="mt-6 border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2 mb-4">
            Building Documents
          </h3>
          <FormGrid columns={2}>
            <FileUpload
              label="Building Map"
              name="buildingMap"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              errorMessage={formState.errors.buildingMap?.message as string}
            />
            <FileUpload
              label="Building Plan & Safety Certificate"
              name="buildingPlanAndSafetyDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              errorMessage={
                formState.errors.buildingPlanAndSafetyDocument
                  ?.message as string
              }
            />
            <FileUpload
              label="Amenities Proof"
              name="amenitiesProofDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              errorMessage={
                formState.errors.amenitiesProofDocument?.message as string
              }
            />
            <FileUpload
              label="Council Approval Document"
              name="councilApprovalsDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              errorMessage={
                formState.errors.councilApprovalsDocument?.message as string
              }
            />
          </FormGrid>
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2 mb-4">
            Building Photos & Geolocation
          </h3>
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
            <i className="pi pi-map-marker text-blue-500 mt-0.5" />
            <p className="text-sm text-blue-800">
              Upload the building photos from the college building location —
              the latitude and longitude of the building are captured
              automatically for geolocation verification.
            </p>
          </div>
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-2">
            <i className="pi pi-info-circle text-emerald-600 mt-0.5" />
            <p className="text-sm text-emerald-900 leading-relaxed">
              Upload clear photographs of the college building, taken at the
              college location — the main entrance with the college name board,
              the front view, the side and rear views, the campus and open area,
              and an inside view of a corridor and a classroom.
            </p>
          </div>
          <MultiPhotoUpload
            control={control}
            name="buildingPhotos"
            label="Building Photos"
            subLabel="Upload one or more photos of the college building"
          />
          <div className="mt-4">
            <FormGrid columns={2}>
              <TextBox
                label="Latitude (auto-captured)"
                placeholder="Capturing current location…"
                value={latitude || ''}
                readOnly
              />
              <TextBox
                label="Longitude (auto-captured)"
                placeholder="Capturing current location…"
                value={longitude || ''}
                readOnly
              />
            </FormGrid>
          </div>
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4">
          <FormGrid columns={isSharedCampus === 'yes' ? 2 : 1}>
            <DropDownList
              label="Is Campus shared with another college?"
              name="sharedCampus"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={formState.errors.sharedCampus?.message as string}
            />
            {isSharedCampus === 'yes' && (
              <TextBox
                label="Shared Area"
                placeholder="Enter approximate area shared with the other college"
                {...register('sharedCampusArea')}
                errorMessage={
                  formState.errors.sharedCampusArea?.message as string
                }
              />
            )}
          </FormGrid>
        </div>
      </FormCard>

      <FormCard title="SAFETY & SECURITY" icon="shield">
        <FormGrid columns={1}>
          <DropDownList
            label="Safety Guards Available?"
            name="safetyGuardsAvailable"
            control={control}
            placeholder="Select"
            data={yesNoNaOptions}
            textField="name"
            valueField="id"
            errorMessage={
              formState.errors.safetyGuardsAvailable?.message as string
            }
          />
        </FormGrid>

        {isSafetyGuardsAvailable === 'yes' && (
          <div className="mt-4">
            <FormGrid columns={1}>
              <DropDownList
                label="Safety Guards Hired Through"
                name="guardArrangement"
                control={control}
                placeholder="Select"
                data={guardArrangementOptions}
                textField="name"
                valueField="id"
                errorMessage={
                  formState.errors.guardArrangement?.message as string
                }
              />
            </FormGrid>

            {guardArrangement === 'self-hired' && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 border-b pb-2 mb-4">
                  Self Hired Guard Details
                </h3>
                <FormGrid columns={3}>
                  <TextBox
                    label="Number of Guards"
                    placeholder="e.g. 6"
                    {...register('selfGuardsCount')}
                    errorMessage={
                      formState.errors.selfGuardsCount?.message as string
                    }
                  />
                  <TextBox
                    label="Security Supervisor / Head Guard Name"
                    placeholder="Enter Name"
                    {...register('selfGuardSupervisorName')}
                    errorMessage={
                      formState.errors.selfGuardSupervisorName
                        ?.message as string
                    }
                  />
                  <TextBox
                    label="Supervisor Contact Number"
                    placeholder="e.g. 9876543210"
                    maxLength={10}
                    {...register('selfGuardContactNumber')}
                    errorMessage={
                      formState.errors.selfGuardContactNumber?.message as string
                    }
                  />
                </FormGrid>
                <div className="mt-4">
                  <TextBox
                    label="Shift / Deployment Details"
                    placeholder="e.g. 3 shifts, 2 guards per shift at the main gate"
                    {...register('selfGuardShiftDetails')}
                    errorMessage={
                      formState.errors.selfGuardShiftDetails?.message as string
                    }
                  />
                </div>
              </div>
            )}

            {guardArrangement === 'agency' && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 border-b pb-2 mb-4">
                  Security Agency Details
                </h3>
                <FormGrid columns={3}>
                  <TextBox
                    label="Agency Name"
                    placeholder="Enter Agency Name"
                    {...register('agencyName')}
                    errorMessage={
                      formState.errors.agencyName?.message as string
                    }
                  />
                  <TextBox
                    label="Agency License / Registration No."
                    placeholder="e.g. PSARA licence number"
                    {...register('agencyLicenseNo')}
                    errorMessage={
                      formState.errors.agencyLicenseNo?.message as string
                    }
                  />
                  <TextBox
                    label="Number of Guards Deployed"
                    placeholder="e.g. 6"
                    {...register('agencyGuardsCount')}
                    errorMessage={
                      formState.errors.agencyGuardsCount?.message as string
                    }
                  />
                  <TextBox
                    label="Agency Contact Person"
                    placeholder="Enter Name"
                    {...register('agencyContactPerson')}
                    errorMessage={
                      formState.errors.agencyContactPerson?.message as string
                    }
                  />
                  <TextBox
                    label="Agency Contact Number"
                    placeholder="e.g. 9876543210"
                    maxLength={10}
                    {...register('agencyContactNumber')}
                    errorMessage={
                      formState.errors.agencyContactNumber?.message as string
                    }
                  />
                  <TextBox
                    label="Agency Address"
                    placeholder="Enter Address"
                    {...register('agencyAddress')}
                    errorMessage={
                      formState.errors.agencyAddress?.message as string
                    }
                  />
                </FormGrid>
                <div className="mt-4">
                  <FileUpload
                    label="Agency Agreement / Contract"
                    name="agencyAgreementDocument"
                    control={control}
                    mode="file"
                    accept=".pdf,image/*"
                    uploadNote="Upload the agreement signed with the security agency"
                    errorMessage={
                      formState.errors.agencyAgreementDocument
                        ?.message as string
                    }
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2 mb-4">
            Fire Safety
          </h3>
          <FormGrid columns={3}>
            <DropDownList
              label="Fire Fighting Facility?"
              name="fireFightingFacility"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.fireFightingFacility?.message as string
              }
            />
            <DropDownList
              label="Fire Extinguishers?"
              name="fireExtinguishers"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.fireExtinguishers?.message as string
              }
            />
            <DropDownList
              label="Fire Alarm System?"
              name="fireAlarmSystem"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={formState.errors.fireAlarmSystem?.message as string}
            />
          </FormGrid>
          <div className="mt-4">
            <FileUpload
              label="Fire NOC Document"
              name="fireNocDocument"
              control={control}
              mode="file"
              accept=".pdf,image/*"
              uploadNote="Upload the Fire NOC issued by the fire department"
              errorMessage={formState.errors.fireNocDocument?.message as string}
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2 mb-4">
            Medical Safety
          </h3>
          <FormGrid columns={3}>
            <DropDownList
              label="Medical Attendant Available?"
              name="medicalAttendantAvailable"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.medicalAttendantAvailable?.message as string
              }
            />
            <DropDownList
              label="Emergency Medicine Stock?"
              name="emergencyMedicineStock"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.emergencyMedicineStock?.message as string
              }
            />
            <DropDownList
              label="First Aid Facility?"
              name="firstAidFacility"
              control={control}
              placeholder="Select"
              data={yesNoNaOptions}
              textField="name"
              valueField="id"
              errorMessage={
                formState.errors.firstAidFacility?.message as string
              }
            />
          </FormGrid>
        </div>
      </FormCard>
    </>
  );
}
