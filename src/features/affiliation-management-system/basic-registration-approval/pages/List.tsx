import { useRef, useState } from 'react';
import { ToastService } from 'services';
import { Button } from 'shared/components/buttons';
import GridActionButtons from 'shared/components/grid/GridActionButtons';
import {
  ConfirmDialog,
  FormCard,
  FormGrid,
  FormPage,
  FormPopup,
  GridPanel,
  PreviewField,
  PreviewSection,
  PreviewSummary,
  StatusBadge,
} from 'shared/new-components';
import { formatDate } from 'shared/utils/dateUtils';
import { RegistrationApprovalForm } from '../../college-registration-approval/components/RegistrationApprovalForm';
import '../../college-registration-approval/pages/RegistrationApproval.css';
import { printElement } from '../../college-registration-approval/printPreview';
import {
  decideBasicRegistrationRequest,
  getBasicRegistrationRequests,
  type BasicRegistrationRequest,
  type BasicRegistrationStatus,
} from '../store';

const STATUS_VARIANT = {
  Pending: 'pending',
  Approved: 'approved',
  Rejected: 'rejected',
} as const satisfies Record<BasicRegistrationStatus, string>;

function CredentialStatus({ item }: { item: BasicRegistrationRequest }) {
  if (item.status === 'Approved') {
    return (
      <div className="flex flex-col gap-0.5 text-sm">
        <span className="font-medium text-green-700 dark:text-green-400">
          Sent on {formatDate(item.actionOn)}
        </span>
        <span className="break-all text-gray-500 dark:text-gray-400">
          {item.collegeEmail}
        </span>
      </div>
    );
  }
  return (
    <span className="text-sm text-gray-500 dark:text-gray-400">
      {item.status === 'Pending' ? 'Not sent - awaiting approval' : 'Not sent'}
    </span>
  );
}

export default function List() {
  const [requests, setRequests] = useState(getBasicRegistrationRequests);
  const [preview, setPreview] = useState<BasicRegistrationRequest | null>(null);
  const [approving, setApproving] = useState<BasicRegistrationRequest | null>(
    null
  );
  const [rejecting, setRejecting] = useState<BasicRegistrationRequest | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState('');
  const previewContentRef = useRef<HTMLDivElement>(null);

  const openApprove = (item: BasicRegistrationRequest) => {
    setPreview(null);
    setApproving(item);
  };

  const openReject = (item: BasicRegistrationRequest) => {
    setPreview(null);
    setRejectionReason('');
    setRejecting(item);
  };

  const handleApprove = () => {
    if (!approving) return;
    setRequests(
      decideBasicRegistrationRequest(approving.applicationNumber, 'Approved')
    );
    ToastService.success(
      `Registration approved. Login ID and password sent to ${approving.collegeEmail}.`
    );
    setApproving(null);
  };

  const handleReject = () => {
    if (!rejecting) return;
    const reason = rejectionReason.trim();
    if (!reason) {
      ToastService.error('Please enter a rejection reason.');
      return;
    }
    setRequests(
      decideBasicRegistrationRequest(
        rejecting.applicationNumber,
        'Rejected',
        reason
      )
    );
    ToastService.success(
      'Registration rejected. Login ID and password not sent.'
    );
    setRejecting(null);
  };

  return (
    <FormPage
      title="Basic Registration Approvals"
      description="Review basic registration forms submitted by colleges. The login ID and password are emailed to the college only after approval."
    >
      <FormCard>
        <GridPanel
          data={requests}
          searchBox
          searchPlaceholder="Search colleges..."
          searchFields={['collegeName', 'applicationNumber', 'collegeEmail']}
          emptyMessage="No basic registration requests found."
          className="registration-approval-grid"
          columns={[
            {
              cell: (_, option) => <span>{option.rowIndex + 1}</span>,
              width: '60px',
              sortable: false,
            },
            { field: 'collegeName', header: 'College Name' },
            { field: 'collegeType', header: 'College Type' },
            { field: 'applicationNumber', header: 'Application Number' },
            {
              field: 'submittedOn',
              header: 'Submitted On',
              cell: item => <span>{formatDate(item.submittedOn)}</span>,
            },
            {
              field: 'status',
              header: 'Approval Status',
              cell: item => (
                <div className="registration-status-cell">
                  <StatusBadge
                    label={item.status}
                    variant={STATUS_VARIANT[item.status]}
                  />
                  {item.rejectionReason && (
                    <span className="registration-rejection-reason">
                      {item.rejectionReason}
                    </span>
                  )}
                </div>
              ),
            },
            {
              header: 'Login ID & Password',
              sortable: false,
              cell: item => <CredentialStatus item={item} />,
            },
            {
              header: 'Actions',
              sortable: false,
              width: '140px',
              cell: item => (
                <GridActionButtons
                  onView={() => setPreview(item)}
                  viewTooltip="Preview"
                  onApprove={
                    item.status === 'Pending'
                      ? () => openApprove(item)
                      : undefined
                  }
                  onReject={
                    item.status === 'Pending'
                      ? () => openReject(item)
                      : undefined
                  }
                />
              ),
            },
          ]}
        />
      </FormCard>

      <FormPopup
        visible={preview !== null}
        onHide={() => setPreview(null)}
        title="Basic Registration Preview"
        subtitle="Details submitted by the college in the basic registration form."
        size="xl"
        className="registration-preview-popup"
        bodyClassName="registration-preview-body"
        footer={
          preview && (
            <>
              <Button
                label="Close"
                variant="outlined"
                onClick={() => setPreview(null)}
              />
              <Button
                label="Print"
                icon="print"
                variant="outlined"
                onClick={() => {
                  if (previewContentRef.current)
                    printElement(
                      previewContentRef.current,
                      `Basic Registration - ${preview.applicationNumber}`
                    );
                }}
              />
              {preview.status === 'Pending' && (
                <>
                  <Button
                    label="Reject"
                    icon="times"
                    variant="danger"
                    onClick={() => openReject(preview)}
                  />
                  <Button
                    label="Approve"
                    icon="check"
                    variant="primary"
                    onClick={() => openApprove(preview)}
                  />
                </>
              )}
            </>
          )
        }
      >
        {preview && (
          <div className="registration-preview-content" ref={previewContentRef}>
            <PreviewSummary
              items={[
                {
                  label: 'College Name',
                  value: preview.collegeName,
                  icon: 'building',
                },
                {
                  label: 'Application Number',
                  value: preview.applicationNumber,
                  icon: 'file',
                },
                {
                  label: 'Submitted On',
                  value: formatDate(preview.submittedOn),
                  icon: 'calendar',
                },
                {
                  label: 'Approval Status',
                  value: (
                    <StatusBadge
                      label={preview.status}
                      variant={STATUS_VARIANT[preview.status]}
                    />
                  ),
                  icon: 'check-circle',
                },
              ]}
            />

            <PreviewSection step={1} title="College Details">
              <FormGrid columns={3}>
                <PreviewField
                  label="College Type"
                  value={preview.collegeType}
                />
                {preview.aidedType && (
                  <PreviewField label="Aided By" value={preview.aidedType} />
                )}
                {preview.autonomousValidUpTo && (
                  <PreviewField
                    label="Valid Up To"
                    value={preview.autonomousValidUpTo}
                  />
                )}
                <PreviewField
                  label="College Official Email"
                  value={preview.collegeEmail}
                  breakWord
                />
                <PreviewField label="State" value={preview.stateName} />
                <PreviewField label="District" value={preview.districtName} />
                <PreviewField
                  label="Block / Tehsil"
                  value={preview.blockTehsil}
                />
                <PreviewField label="PIN Code" value={preview.pinCode} />
                <PreviewField
                  label="College Address"
                  value={preview.collegeAddress}
                  fullWidth
                />
              </FormGrid>
            </PreviewSection>

            <PreviewSection step={2} title="Society & Principal Details">
              <FormGrid columns={3}>
                <PreviewField
                  label="Society Name"
                  value={preview.societyName}
                />
                <PreviewField
                  label="Secretary Name"
                  value={preview.secretaryName}
                />
                <PreviewField
                  label="Secretary Mobile Number"
                  value={preview.secretaryMobileNo}
                />
                <PreviewField
                  label="Secretary Email ID"
                  value={preview.secretaryEmail}
                  breakWord
                />
                <PreviewField
                  label="Principal Name"
                  value={preview.principalDirectorName}
                />
                <PreviewField
                  label="Principal Mobile Number"
                  value={preview.principalMobileNo}
                />
                <PreviewField
                  label="Principal Email ID"
                  value={preview.principalEmail}
                  breakWord
                />
              </FormGrid>
            </PreviewSection>

            <PreviewSection step={3} title="Documents & Application Fees">
              <FormGrid columns={3}>
                {preview.documents.map(doc => (
                  <PreviewField
                    key={`${doc.label}-${doc.fileName}`}
                    label={doc.label}
                    value={doc.fileName}
                    breakWord
                  />
                ))}
                <PreviewField
                  label="Application Fees"
                  value={preview.applicationFeePaid ? 'Paid' : 'Pending'}
                />
                <PreviewField
                  label="Fee Transaction ID"
                  value={preview.feeTransactionRef}
                />
                <PreviewField label="Fee Paid On" value={preview.feePaidDate} />
              </FormGrid>
            </PreviewSection>
          </div>
        )}
      </FormPopup>

      <ConfirmDialog
        visible={approving !== null}
        onHide={() => setApproving(null)}
        onConfirm={handleApprove}
        title="Approve Registration"
        message={`Approve ${approving?.collegeName}? The login ID and password will be sent to ${approving?.collegeEmail}.`}
        confirmLabel="Approve & Send"
        variant="info"
      />

      <RegistrationApprovalForm
        visible={rejecting !== null}
        isPending={false}
        rejectionReason={rejectionReason}
        onReasonChange={setRejectionReason}
        onClose={() => setRejecting(null)}
        onSubmit={handleReject}
      />
    </FormPage>
  );
}
