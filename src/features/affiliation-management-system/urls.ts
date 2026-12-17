import { availableFacilityUrls } from 'features/master/college/college-facility/urls';
import { establishmentYearUrls } from 'features/master/other/establishment-year/urls';
import { basicRegistrationApprovalUrls } from './basic-registration-approval/urls';
import { collegeRegistrationApprovalUrls } from './college-registration-approval/urls';
import { collegeRegistrationUrls } from './college-registration/urls';
import { collegeRenewalUrls } from './college-renewal/urls';
import { collegeRenewalAdminUrls } from './college-renewal-admin/urls';
import { inspectionAssignmentUrls } from './inspection-assignment/urls';
import { finalRegistrationApprovalUrls } from './final-registration-approval/urls';
import { standingCommitteeDecisionUrls } from './standing-committee-decision/urls';
import { collegeAffiliationTrackerUrls } from './college-affiliation-tracker/urls';

const baseUrl = '/affiliation-management-system';
export const affiliationManagementSystemUrls = {
  collegeRegistration: collegeRegistrationUrls(baseUrl),
  basicRegistrationApproval: basicRegistrationApprovalUrls(baseUrl),
  collegeRegistrationApproval: collegeRegistrationApprovalUrls(baseUrl),
  collegeRenewal: collegeRenewalUrls(baseUrl),
  collegeRenewalAdmin: collegeRenewalAdminUrls(baseUrl),
  inspectionAssignment: inspectionAssignmentUrls(baseUrl),
  finalRegistrationApproval: finalRegistrationApprovalUrls(baseUrl),
  standingCommitteeDecision: standingCommitteeDecisionUrls(baseUrl),
  availableFacility: availableFacilityUrls(`${baseUrl}/affiliation-settings`),
  establishmentYear: establishmentYearUrls(`${baseUrl}/affiliation-settings`),
  collegeAffiliationTracker: collegeAffiliationTrackerUrls(baseUrl),
};
