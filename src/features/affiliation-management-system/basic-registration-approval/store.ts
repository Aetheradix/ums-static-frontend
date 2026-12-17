// Static-prototype persistence for basic registration requests. The public
// College Registration form adds a request here; the admin approves or rejects
// it. The login ID and password go to the college only on approval.
import type { SavedCollegeRegistration } from '../registrationStore';
import { BASIC_REGISTRATION_REQUESTS } from './data';

const STORAGE_KEY = 'ams-basic-registration-requests';

export type BasicRegistrationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface BasicRegistrationRequest extends SavedCollegeRegistration {
  applicationNumber: string;
  submittedOn: string;
  status: BasicRegistrationStatus;
  /** Approval / rejection time. On approval the credentials are mailed. */
  actionOn?: string;
  rejectionReason?: string;
  documents: { label: string; fileName: string }[];
}

export function getBasicRegistrationRequests(): BasicRegistrationRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : BASIC_REGISTRATION_REQUESTS;
  } catch {
    return BASIC_REGISTRATION_REQUESTS;
  }
}

function save(requests: BasicRegistrationRequest[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  } catch {
    // Storage unavailable (private mode etc.) — prototype silently falls back.
  }
}

export function addBasicRegistrationRequest(
  request: Omit<BasicRegistrationRequest, 'submittedOn' | 'status'>
) {
  save([
    { ...request, submittedOn: new Date().toISOString(), status: 'Pending' },
    ...getBasicRegistrationRequests(),
  ]);
}

/** Records the admin decision and returns the updated list. */
export function decideBasicRegistrationRequest(
  applicationNumber: string,
  status: 'Approved' | 'Rejected',
  rejectionReason?: string
): BasicRegistrationRequest[] {
  const updated = getBasicRegistrationRequests().map(item =>
    item.applicationNumber === applicationNumber
      ? { ...item, status, rejectionReason, actionOn: new Date().toISOString() }
      : item
  );
  save(updated);
  return updated;
}
