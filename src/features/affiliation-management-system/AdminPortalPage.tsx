import { PortalSelector } from 'shared/new-components';

export default function AdminPortalPage() {
  return (
    <PortalSelector
      moduleTitle="Admin Login"
      moduleDescription="Manage approvals, settings, and reports."
      backPath="/home/sub-menu/affiliation-management-system"
      portals={[
        {
          title: 'Affiliation Settings',
          description: 'Manage affiliation settings',
          icon: 'settings',
          colorScheme: 'red',
          path: '/home/sub-menu/affiliation-settings',
        },
        {
          title: 'College Affiliation Tracker',
          description: 'Track and monitor application progress step-by-step.',
          icon: 'timeline',
          colorScheme: 'teal',
          path: '/affiliation-management-system/college-affiliation-tracker',
        },
        {
          title: 'Basic Registration Approvals',
          description:
            'Approve basic registrations and send login ID and password.',
          icon: 'how_to_reg',
          colorScheme: 'blue',
          path: '/affiliation-management-system/basic-registration-approval',
        },
        {
          title: 'College Registration Approvals',
          description: 'Manage college registration Approvals.',
          icon: 'edit_location',
          colorScheme: 'green',
          path: '/affiliation-management-system/registration-approval',
        },
        {
          title: 'Inspection Assignment',
          description: 'Assign inspection teams to colleges.',
          icon: 'assignment_ind',
          colorScheme: 'orange',
          path: '/affiliation-management-system/inspection-assignment',
        },
        {
          title: 'Inspection Details',
          description: 'Fill the detailed inspection report.',
          icon: 'assignment_turned_in',
          colorScheme: 'blue',
          path: '/affiliation-management-system/inspection-report',
        },
        {
          title: 'Inspection Committee Upload',
          description: 'Upload inspection reports and details.',
          icon: 'upload_file',
          colorScheme: 'blue',
          path: '/affiliation-management-system/inspection-committee',
        },
        {
          title: 'Standing Committee Meeting',
          description:
            'Schedule, draft, and manage standing committee meetings.',
          icon: 'event',
          colorScheme: 'purple',
          path: '/affiliation-management-system/standing-committee-meeting',
        },
        {
          title: 'Standing Committee Decision',
          description:
            'Record, review, and track final affiliation decisions taken by the committee.',
          icon: 'gavel',
          colorScheme: 'indigo',
          path: '/affiliation-management-system/standing-committee-decision',
        },
        {
          title: 'Final Registration Approval',
          description: 'Review inspection reports and grant final affiliation.',
          icon: 'verified',
          colorScheme: 'purple',
          path: '/affiliation-management-system/final-registration-approval',
        },
        {
          title: 'Manage Renewals',
          description: 'Track and approve college renewals.',
          icon: 'event_repeat',
          colorScheme: 'purple',
          path: '/affiliation-management-system/college-renewal-admin/upcoming',
        },
        {
          title: 'Special Service Request Approvals',
          description:
            'Scrutinize and approve college special service applications (Location, Name, Society change, etc.).',
          icon: 'published_with_changes',
          colorScheme: 'teal',
          path: '/affiliation-management-system/special-service-request-approval',
        },
        {
          title: 'Approval Status Report',
          description: 'View approval status of affiliations.',
          icon: 'check_circle',
          colorScheme: 'green',
          path: '/affiliation-management-system/approval-status-report',
        },
        {
          title: 'Inspection Status Report',
          description: 'View the history of inspections.',
          icon: 'policy',
          colorScheme: 'blue',
          path: '/affiliation-management-system/inspection-status-report',
        },
      ]}
    />
  );
}
