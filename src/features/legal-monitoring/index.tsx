import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdvocatePanelPage, OtherMastersPage } from './components/Masters';
import CaseRegisterPage from './components/Register';
import ReportsPage from './components/Reports';
import RoleDashboard from './components/RoleDashboard';
import {
  BillPage,
  CaseWorkPage,
  OpinionPage,
  StateReplyPage,
} from './components/WorkPages';
import './legal-monitoring.css';
import CaseEntry from './staff/CaseEntry';
import {
  StaffCases,
  StaffFollowUp,
  StaffHearings,
  StaffOrders,
} from './staff/CasePages';
import { lmUrls } from './urls';

/** Fresh form whenever the query changes (new case / correction / appeal). */
function CaseEntryRoute() {
  const { search } = useLocation();
  return <CaseEntry key={search} />;
}

/**
 * Legal Monitoring Module — DAVV Indore. Six logins share one store, so a
 * file moved in one login shows up in the next login's queue.
 */
export default function LegalMonitoring() {
  return (
    <Routes>
      <Route index element={<Navigate to={lmUrls.portal} replace />} />

      {/* Legal Cell Staff */}
      <Route path="staff/dashboard" element={<RoleDashboard role="staff" />} />
      <Route path="staff/case-entry" element={<CaseEntryRoute />} />
      <Route path="staff/cases" element={<StaffCases />} />
      <Route path="staff/orders" element={<StaffOrders />} />
      <Route path="staff/follow-up" element={<StaffFollowUp />} />
      <Route path="staff/hearings" element={<StaffHearings />} />
      <Route
        path="staff/state-reply"
        element={
          <StateReplyPage
            role="staff"
            title="Reply on Behalf of the State"
            description="Enter the State's letter, the Government Advocate it is marked to, and the date the reply is filed."
            note="Often both DAVV and the State of MP are parties. The State authorises DAVV's Registrar to file its reply also. This list is updated every Friday."
          />
        }
      />
      <Route
        path="staff/opinions"
        element={
          <OpinionPage
            role="staff"
            title="Legal Opinion Register"
            description="Send the file to the advocate named by the Registrar, and upload the opinion when it comes back."
          />
        }
      />
      <Route
        path="staff/bills"
        element={
          <BillPage
            role="staff"
            title="Advocate Bills"
            description="Check each bill with the DAVV rate list. The system applies the similar-case rule and 10% TDS."
            note="Only the Legal Cell can forward an advocate's bill. A case bill comes here after the Officer-in-Charge has verified it."
          />
        }
      />
      <Route
        path="staff/advocate-panel"
        element={<AdvocatePanelPage role="staff" />}
      />
      <Route path="staff/masters" element={<OtherMastersPage />} />
      <Route path="staff/reports" element={<ReportsPage role="staff" />} />

      {/* Assistant Registrar (Legal Cell) */}
      <Route path="ar/dashboard" element={<RoleDashboard role="ar" />} />
      <Route
        path="ar/cases"
        element={
          <CaseWorkPage
            role="ar"
            title="Court Cases"
            description="Check new entries and send the notesheet, sign orders, and send the notesheet when a case is decided against DAVV."
          />
        }
      />
      <Route
        path="ar/state-reply"
        element={
          <StateReplyPage
            role="ar"
            title="Reply on Behalf of the State"
            description="Prepare the coordinator order and put up DAVV's reply to be used as the State's reply."
          />
        }
      />
      <Route
        path="ar/opinions"
        element={
          <OpinionPage
            role="ar"
            title="Legal Opinion Register"
            description="Suggest an advocate for approved requests and send the opinion received to the department."
          />
        }
      />
      <Route
        path="ar/bills"
        element={
          <BillPage
            role="ar"
            title="Advocate Bills"
            description="Send the notesheet and bill summary to Audit, and sign the voucher after audit."
          />
        }
      />
      <Route path="ar/case-register" element={<CaseRegisterPage role="ar" />} />
      <Route path="ar/reports" element={<ReportsPage role="ar" />} />

      {/* Registrar / VC */}
      <Route
        path="registrar/dashboard"
        element={<RoleDashboard role="registrar" />}
      />
      <Route
        path="registrar/cases"
        element={
          <CaseWorkPage
            role="registrar"
            title="Files for Approval"
            description="Name the advocate and OIC, sign orders, approve replies in critical cases, and decide on appeal or compliance."
            note="The Vice Chancellor takes these decisions for high-profile cases."
          />
        }
      />
      <Route
        path="registrar/state-reply"
        element={
          <StateReplyPage
            role="registrar"
            title="Reply on Behalf of the State"
            description="Sign the coordinator order and the State's reply. Only the Registrar can sign the State's reply."
          />
        }
      />
      <Route
        path="registrar/opinions"
        element={
          <OpinionPage
            role="registrar"
            title="Legal Opinion Requests"
            description="Approve requests for a legal opinion and write the advocate's name."
          />
        }
      />
      <Route
        path="registrar/case-register"
        element={<CaseRegisterPage role="registrar" />}
      />
      <Route
        path="registrar/advocate-panel"
        element={<AdvocatePanelPage role="registrar" />}
      />
      <Route
        path="registrar/reports"
        element={<ReportsPage role="registrar" />}
      />

      {/* Department / OIC */}
      <Route
        path="department/dashboard"
        element={<RoleDashboard role="department" />}
      />
      <Route
        path="department/cases"
        element={
          <CaseWorkPage
            role="department"
            title="My Cases as OIC"
            description="Cases in which you are the Officer-in-Charge. Give documents to the advocate, and comply with the order when the Registrar decides so."
            note="You see only your own cases. Change the officer at the top right to see another officer's login."
          />
        }
      />
      <Route
        path="department/state-reply"
        element={
          <StateReplyPage
            role="department"
            title="Coordinator for State Reply"
            description="Cases in which you are the Coordinator for the reply on behalf of the State."
          />
        }
      />
      <Route
        path="department/opinions"
        element={
          <OpinionPage
            role="department"
            title="Legal Opinion Requests"
            description="Ask for a legal opinion or an agreement check, and act on the opinion when it is received."
          />
        }
      />
      <Route
        path="department/bills"
        element={
          <BillPage
            role="department"
            title="Bills to Verify"
            description="Bills of advocates in your cases. Confirm that the case is over, then sign and seal the bill."
          />
        }
      />

      {/* Advocate */}
      <Route
        path="advocate/dashboard"
        element={<RoleDashboard role="advocate" />}
      />
      <Route
        path="advocate/cases"
        element={
          <CaseWorkPage
            role="advocate"
            title="My Cases"
            description="Cases given to you by DAVV, with the order and papers. File the vakalatnama and the reply here."
            note="Only your own cases are shown. The number or names of cases given to other advocates are never visible."
          />
        }
      />
      <Route
        path="advocate/opinions"
        element={
          <OpinionPage
            role="advocate"
            title="Legal Opinions"
            description="Files sent to you for a legal opinion or an agreement check."
          />
        }
      />
      <Route
        path="advocate/bills"
        element={
          <BillPage
            role="advocate"
            title="My Bills"
            description="Submit a bill after the final order, and see where each bill is."
          />
        }
      />

      {/* Audit / Accounts */}
      <Route
        path="accounts/dashboard"
        element={<RoleDashboard role="accounts" />}
      />
      <Route
        path="accounts/audit"
        element={
          <BillPage
            role="accounts"
            only={['With Audit']}
            title="Bills for Audit"
            description="Bills sent by the Assistant Registrar with the notesheet and bill summary."
          />
        }
      />
      <Route
        path="accounts/payments"
        element={
          <BillPage
            role="accounts"
            only={['With Accounts']}
            title="Payments to Make"
            description="Vouchers signed by the Assistant Registrar. Pay the net amount after TDS."
          />
        }
      />
      <Route
        path="accounts/payment-register"
        element={
          <BillPage
            role="accounts"
            only={['Paid', 'Voucher With AR']}
            title="Payment Register"
            description="Bills audited and paid, with voucher number, UTR and TDS."
          />
        }
      />

      <Route path="*" element={<Navigate to={lmUrls.portal} replace />} />
    </Routes>
  );
}
