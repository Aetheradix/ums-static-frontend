// ============================================================
//  Legal Monitoring Module (DAVV) — URL constants
// ============================================================

const root = '/legal-monitoring';

export const lmUrls = {
  portal: '/home/sub-menu/legal-monitoring',

  staff: {
    portal: '/home/sub-menu/lm-staff-login',
    dashboard: `${root}/staff/dashboard`,
    caseEntry: `${root}/staff/case-entry`,
    cases: `${root}/staff/cases`,
    orders: `${root}/staff/orders`,
    followUp: `${root}/staff/follow-up`,
    hearings: `${root}/staff/hearings`,
    stateReply: `${root}/staff/state-reply`,
    opinions: `${root}/staff/opinions`,
    bills: `${root}/staff/bills`,
    advocatePanel: `${root}/staff/advocate-panel`,
    masters: `${root}/staff/masters`,
    reports: `${root}/staff/reports`,
  },

  ar: {
    portal: '/home/sub-menu/lm-ar-login',
    dashboard: `${root}/ar/dashboard`,
    cases: `${root}/ar/cases`,
    stateReply: `${root}/ar/state-reply`,
    opinions: `${root}/ar/opinions`,
    bills: `${root}/ar/bills`,
    register: `${root}/ar/case-register`,
    reports: `${root}/ar/reports`,
  },

  registrar: {
    portal: '/home/sub-menu/lm-registrar-login',
    dashboard: `${root}/registrar/dashboard`,
    cases: `${root}/registrar/cases`,
    stateReply: `${root}/registrar/state-reply`,
    opinions: `${root}/registrar/opinions`,
    register: `${root}/registrar/case-register`,
    advocatePanel: `${root}/registrar/advocate-panel`,
    reports: `${root}/registrar/reports`,
  },

  department: {
    portal: '/home/sub-menu/lm-department-login',
    dashboard: `${root}/department/dashboard`,
    cases: `${root}/department/cases`,
    stateReply: `${root}/department/state-reply`,
    opinions: `${root}/department/opinions`,
    bills: `${root}/department/bills`,
  },

  advocate: {
    portal: '/home/sub-menu/lm-advocate-login',
    dashboard: `${root}/advocate/dashboard`,
    cases: `${root}/advocate/cases`,
    opinions: `${root}/advocate/opinions`,
    bills: `${root}/advocate/bills`,
  },

  accounts: {
    portal: '/home/sub-menu/lm-accounts-login',
    dashboard: `${root}/accounts/dashboard`,
    audit: `${root}/accounts/audit`,
    payments: `${root}/accounts/payments`,
    register: `${root}/accounts/payment-register`,
  },
};
