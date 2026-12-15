import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "./sidebar/Sidebar";
import { useColorMode } from "../../context/ColorModeContext";
import { APPEARANCE_PALETTES } from "../../config/appearancePalettes";
import { Dashboard } from "../feature/Dashboard";
import { UserList } from "../feature/user/UserList";
import { Menu } from "../feature/menu/Menu";
import { UserRegistration } from "../feature/user/UserRegistration";
import { ViewUserDetails } from "../feature/user/ViewUserDetails";
import { EditUser } from "../feature/user/EditUser";
import ViewDetails from "../feature/role/ViewDetails";
import { RoleList } from "../feature/role/RoleList";
import { PermissionList } from "../feature/permission/PermissionList";
import { Navbar } from "./navbar/Navebar";
import { CountryList } from "../feature/location/country/CountryList";
import { DistrictList } from "../feature/location/district/DistrictList";
import { ProvinceList } from "../feature/location/province/ProvinceList";
import { CategoryList } from "../feature/category/CategoryList";
import CompanyList from "../feature/company/CompanyList";
import CompanyStatusList from "../feature/company/CompanyStatusList";
import CompanyContactPersonManagement from "../feature/company/CompanyContactPersonManagement";
import BlacklistedCompanyList from "../feature/company/BlacklistedCompanyList";
import { CompanyCreate } from "../feature/company/CompanyCreate";
import CompanyUpdate from "../feature/company/CompanyUpdate";
import { CertificationRequestList } from "../feature/certification-request/CertificationRequestList";
import { CertificationRequestUpdate } from "../feature/certification-request/CertificationRequestUpdate";
import { AttachmentList } from "../feature/attachement/AttachementList";
import { AttachmentCreate } from "../feature/attachement/AttachmentCreate";
import { CertificationList } from "../feature/certification/CertificationList";
import { CertificationDetails } from "../feature/certification/CertificationDetails";

import { PrintCertificationPage } from "../feature/certification/PrintCertificationPage";
import ZoneList from "../feature/zone/ZoneList";
import { CommiteeList } from "../feature/commitee/CommiteeList";
import CommiteeMemberList from "../feature/commiteemember/CommiteeMemberList";
import { CommiteeAssignmentDetails } from "../feature/commiteeassignment/CommiteeAssignmentDetails.tsx";
import CertificationRequestView from "../feature/certification-request/CertificationRequestView";
import { CertificationRequestListDeadLine } from "../feature/setting-deadline/CertificationRequestListDeadLine";
import { CertificationRequestListStandardManagement } from "../feature/standardmanagement/CertificationRequestListStandardManagement";
import { ProtectedRoute } from "../../routes/ProtectedRoute";
import { UnauthorizedDialog } from "../common/UnauthorizedPage";
import { CertificationRequestPayment } from "../feature/certificationpayment/CertificationRequestPayment";
import { CertificationRequestReport } from "../feature/report/CertificationRequestReport";
import { CommiteeDetails } from "../feature/commitee/CommiteeDetails";
import AboutUsList from "../feature/aboutus/AboutUsList";
import AboutUsDetails from "../feature/aboutus/AboutUsDetails";
import OrganizationInfoList from "../feature/organizationinfo/OrganizationInfoList";
import OrganizationInfoDetails from "../feature/organizationinfo/OrganizationInfoDetails";
import ContactUsList from "../feature/contactus/ContactUsList";
import ContactUsDetails from "../feature/contactus/ContactUsDetails";
import CommentList from "../feature/comment/CommentList";
import CommentDetails from "../feature/comment/CommentDetails";
import { InspectionCommitteApprovedRequest } from "../feature/inspection-committee-approved-request/InspectionCommitteApprovedRequest.tsx";
import { RejectedRequest } from "../feature/rejected-request/RejectedRequest.tsx";
import { AcceptedRequest } from "../feature/accepted-request/AcceptedRequest.tsx";
import OrganizationServicesList from "../feature/organizationservices/OrganizationServicesList.tsx";
import InternationalPartyList from "../feature/internationalparty/InternationalPartyList.tsx";
import OrganizationServicesDetails from "../feature/organizationservices/OrganizationServicesDetails.tsx";
import InternationalPartyDetails from "../feature/internationalparty/InternationalPartyDetails.tsx";
import NotificationList from "../feature/notification/NotificationList.tsx";
import CompanyDetails from "../feature/company/CompanyDetails.tsx";
import { CertificationVerification } from "../feature/certification/CertificationVerification.tsx";
import { ApprovalCommiteeList } from "../feature/commitee/ApprovalCommiteeList.tsx";
import { InspectionCommiteeList } from "../feature/commitee/InspectionCommiteeList.tsx";
import { InspectionAssignmentList } from "../feature/commiteeassignment/InspectionAssignmentList.tsx";
import { ApprovalAssignmentList } from "../feature/commiteeassignment/ApprovalAssignmentList.tsx";
import AuditLogList from "../feature/auditlog/AuditLogList.tsx";
import UserProfilePage from "../feature/user/profile/UserProfilePage";
import PaymentPriceList from "../feature/paymentprice/PaymentPriceList";
import PaymentList from "../feature/payment/PaymentList";
import UserSettingsPage from "../feature/user/profile/UserSettingsPage";
import BackupPage from "../feature/backup/BackupPage";
import CertificationRequestTracking from "../feature/certification-request/CertificationRequestTracking.tsx";
import ManageCertificationRequest from "../feature/certification-request/ManageCertificationRequest";
import Registration from "../feature/website/pages/Registration";
import { INTERNATIONAL_REQUEST_MANAGEMENT_VIEW, NATIONAL_REQUEST_MANAGEMENT_VIEW, STAFF_REGISTRATION_PATH } from "../../routes/staffRegistration";
import ManageCertificationRequestView from "../feature/certification-request/ManageCertificationRequestView";
import InspectionUserList from "../feature/inspectionuser/InspectionUserList";
import InspectionUserRegistration from "../feature/inspectionuser/InspectionUserRegistration";
import InspectionUserEdit from "../feature/inspectionuser/InspectionUserEdit";
import InspectionUserDetails from "../feature/inspectionuser/InspectionUserDetails";
import InternationalRequestList from "../feature/internationrequest/InternationalRequestList";
import InternationalRequestDetails from "../feature/internationrequest/InternationalRequestDetails";
import InternationalApprovedRequest from "../feature/internationrequest/InternationalApprovedRequest";
import {
  InternationalInspectionAssignmentList,
  InternationalApprovalAssignmentList,
} from "../feature/internationrequest/InternationalCommitteeAssignmentLists";

export const MainLayout = () => {
  const { mode, primaryColor } = useColorMode();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.colorMode = mode;
    root.dataset.primaryColor = primaryColor;
    root.dataset.appTheme = primaryColor;
    const palette = APPEARANCE_PALETTES.find((item) => item.id === (primaryColor === "default" ? "blue" : primaryColor))!;
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].forEach((shade, index) => {
      root.style.setProperty(`--primary-${shade}`, palette.scale[index]);
    });
    root.style.setProperty("--app-theme-primary", "var(--primary-600)");
    root.style.setProperty("--app-theme-dark", "var(--primary-700)");
    root.style.setProperty("--app-theme-foreground", "#ffffff");
    root.style.colorScheme = mode;
    return () => {
      delete root.dataset.colorMode;
      delete root.dataset.primaryColor;
      delete root.dataset.appTheme;
      root.style.removeProperty("color-scheme");
    };
  }, [mode, primaryColor]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [dismissedUnauthorizedKey, setDismissedUnauthorizedKey] = useState<string>();

  const location = useLocation();
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  console.log("location.pathname", location.pathname);

  const showUnauthorized =
    location.pathname === "/unauthorized" && location.key !== dismissedUnauthorizedKey;

  const handleCloseUnauthorized = () => {
    setDismissedUnauthorizedKey(location.key);
    if (location.state?.from && window.history.state?.idx > 0) {
      navigate(-1);
    }
  };

  return (
    <div className="asqa-internal flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar with props */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onMobileOpenChange={setMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Navbar with menu click handler */}
        <Navbar collapsed={sidebarCollapsed} onMenuClick={() => setMobileSidebarOpen((open) => !open)} />

        {/* Page Content - Scrollable */}
        <main className="flex-1 overflow-y-auto p-1 sm:p-4 lg:p-1 bg-gray-50">
          <div className="max-w-full mx-auto">
            <Routes key={i18n.language}>
              <Route path="dashboard" element={<Dashboard key="NATIONAL" scope="NATIONAL" />} />
              <Route path="international-dashboard" element={<Dashboard key="INTERNATIONAL" scope="INTERNATIONAL" />} />
              <Route
                path="users"
                element={
                  <ProtectedRoute permission="VIEW_USER">
                    <UserList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="users/new"
                element={
                  <ProtectedRoute permission="ADD_USER">
                    <UserRegistration />
                  </ProtectedRoute>
                }
              />
              <Route path="menu" element={<Menu />} />
              {/* <Route path="users/new" element={<UserRegistration />} /> */}
              <Route
                path="users/view/:id"
                element={<ProtectedRoute permission="VIEW_USER"><ViewUserDetails /></ProtectedRoute>}
              />
              <Route
                path="users/edit/:id"
                element={<ProtectedRoute permission="UPDATE_USER"><EditUser /></ProtectedRoute>}
              />
              <Route
                path="users/role/:id"
                element={<ProtectedRoute permission="VIEW_ROLE"><ViewDetails /></ProtectedRoute>}
              />
              <Route path="/roles" element={<RoleList />} />
              <Route path="/permissions" element={<PermissionList />} />
              <Route path="inspection-users" element={<InspectionUserList />} />
              <Route path="inspection-users/new" element={<InspectionUserRegistration />} />
              <Route path="inspection-users/edit/:id" element={<InspectionUserEdit />} />
              <Route path="inspection-users/view/:id" element={<InspectionUserDetails />} />

              {/* Protected Routes */}
              <Route
                path="country"
                element={
                  <ProtectedRoute permission="VIEW_COUNTRY">
                    <CountryList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="district"
                element={
                  <ProtectedRoute permission="VIEW_DISTRICT">
                    <DistrictList />
                  </ProtectedRoute>
                }
              />
              <Route path="reports" element={<CertificationRequestReport />} />

              <Route
                path="province"
                element={
                  <ProtectedRoute permission="VIEW_PROVINCE">
                    <ProvinceList />
                  </ProtectedRoute>
                }
              />
              <Route path="general-info" element={<OrganizationInfoList />} />
              <Route path="category" element={<CategoryList />} />
              <Route
                path="commitee-assignment-list"
                element={<InspectionAssignmentList />}
              />
              <Route
                path="request-tracking"
                element={<CertificationRequestTracking />}
              />
              <Route path="manage-certification-request" element={<ManageCertificationRequest />} />
              <Route path={STAFF_REGISTRATION_PATH.slice(1)} element={<Registration />} />
              <Route path={`${NATIONAL_REQUEST_MANAGEMENT_VIEW.slice(1)}/:id`} element={<ManageCertificationRequestView />} />
              <Route
                path={`${INTERNATIONAL_REQUEST_MANAGEMENT_VIEW.slice(1)}/:id`}
                element={<ProtectedRoute permission="UPDATE_CERTIFICATIONREQUEST"><ManageCertificationRequestView /></ProtectedRoute>}
              />
              <Route
                path="approval-commitee-assignment"
                element={<ApprovalAssignmentList />}
              />
              <Route
                path="commitee-assignment/view/:id"
                element={
                  <ProtectedRoute permission="VIEW_COMMITEEASSIGNMENT">
                    <CommiteeAssignmentDetails />
                  </ProtectedRoute>
                }
              />
              <Route path="commitee-list" element={<CommiteeList />} />
              <Route
                path="approva-commitee"
                element={<ApprovalCommiteeList />}
              />
              <Route
                path="inspection-commitee"
                element={<InspectionCommiteeList />}
              />
              <Route
                path="commitee-members-list"
                element={<CommiteeMemberList />}
              />
              <Route
                path="certification-request"
                element={<CertificationRequestList />}
              />
              <Route
                path="international-certification-request"
                element={<InternationalRequestList title="internationalRequest.titles.submitted" menuPath="/international-certification-request" statuses={[
                  { value: "SUBMITTED", label: "Submitted", icon: "pi pi-send" },
                ]} />}
              />
              <Route
                path="international-requst-management"
                element={<InternationalRequestList title="internationalRequest.titles.submitted" menuPath="/international-requst-management" statuses={[
                  { value: "SUBMITTED", label: "Submitted", icon: "pi pi-send" },
                ]} />}
              />
              <Route
                path="international-under-review-request"
                element={<InternationalRequestList title="internationalRequest.titles.underReview" menuPath="/international-under-review-request" statuses={[
                  { value: "UNDER_REVIEW", label: "Under Review", icon: "pi pi-search" },
                ]} />}
              />
              <Route
                path="international-contract-management"
                element={<InternationalRequestList title="internationalRequest.titles.contracts" menuPath="/international-contract-management" statuses={[
                  { value: "CONTRACT_PENDING", label: "Contract Pending", icon: "pi pi-file-edit" },
                ]} />}
              />
              <Route
                path="international-inspection-payment"
                element={<InternationalRequestList title="internationalRequest.titles.inspectionPayments" menuPath="/international-inspection-payment" statuses={[
                  { value: "INSPECTION_PAYMENT_PENDING", label: "Inspection Payment Pending", icon: "pi pi-credit-card" },
                ]} />}
              />
              <Route
                path="international-certification-request-deadline"
                element={<InternationalRequestList title="internationalRequest.titles.deadlines" menuPath="/international-certification-request-deadline" statuses={[
                  { value: "DEADLINE_REQUIRED", label: "Deadline Required", icon: "pi pi-calendar-plus" },
                  { value: "DEADLINE_ASSIGNED", label: "Deadline Assigned", icon: "pi pi-calendar" },
                  // { value: "INSPECTION_IN_PROGRESS", label: "Inspection In Progress", icon: "pi pi-search" },
                ]} />}
              />
              <Route
                path="international-commitee-assignment-list"
                element={<InternationalInspectionAssignmentList />}
              />
              <Route
                path="international-approval-commitee-assignment"
                element={<InternationalApprovalAssignmentList />}
              />
              <Route
                path="international-payment-management"
                element={<InternationalRequestList title="internationalRequest.titles.certificationPayments" menuPath="/international-payment-management" statuses={[
                  { value: "PAYMENT_PENDING", label: "Payment Pending", icon: "pi pi-wallet" },
                  { value: "PAYMENT_COMPLETED", label: "Payment Completed", icon: "pi pi-check-circle" },
                ]} />}
              />
              <Route
                path="international-approved-request"
                element={<InternationalApprovedRequest />}
              />
              <Route
                path="international-rejected-request"
                element={<InternationalRequestList title="internationalRequest.titles.rejectedRequests" menuPath="/international-rejected-request" statuses={[
                  { value: "REJECTED", label: "Rejected", icon: "pi pi-times-circle" },
                  { value: "CANCELLED", label: "Cancelled", icon: "pi pi-ban" },
                ]} />}
              />
              <Route path="international-certification-request/view/:id" element={<InternationalRequestDetails />} />

              <Route
                path="certification-verification"
                element={<CertificationVerification />}
              />
              <Route
                path="partner-organization"
                element={<InternationalPartyList />}
              />
              <Route
                path="certification-request-deadline"
                element={<CertificationRequestListDeadLine />}
              />
              <Route
                path="standard-management"
                element={<CertificationRequestListStandardManagement />}
              />

              <Route
                path="approved-request"
                element={<InspectionCommitteApprovedRequest />}
              />

              <Route path="rejected-request" element={<RejectedRequest />} />

              <Route path="accepted-request" element={<AcceptedRequest />} />
              <Route
                path="payment-management"
                element={<CertificationRequestPayment />}
              />
              <Route path="zone" element={<ZoneList />} />
              <Route
                path="certifications/print/:id"
                element={<PrintCertificationPage />}
              />
              <Route
                path="certification-details/:requestId"
                element={<CertificationDetails />}
              />
              <Route path="certifications" element={<CertificationList status="DRAFT" />} />
              <Route path="under-supervision-certification" element={<CertificationList status="UNDER_SUPERVISION" />} />
              <Route path="issued-certification" element={<CertificationList status="CERTIFICATION_ISSUED" />} />
              <Route path="scanned-certification" element={<CertificationList status="SCANNED" />} />
              <Route path="printed-certification" element={<CertificationList status="PRINTED" />} />
              <Route path="initial-certification" element={<CertificationList status="DRAFT" />} />
              <Route
                path="certification-request/edit/:id"
                element={
                  <CertificationRequestUpdate
                    requestId={null}
                    currentStatus={""}
                    visible={false}
                    onHide={() => {}}
                    onSuccess={() => {}}
                  />
                }
              />
              <Route
                path="certification-request/view/:id"
                element={<CertificationRequestView />}
              />

              <Route path="commitee/view/:id" element={<CommiteeDetails />} />
              <Route path="inspection-commitee/view/:id" element={<CommiteeDetails />} />
              <Route path="approva-commitee/view/:id" element={<CommiteeDetails />} />
              <Route path="company" element={<ProtectedRoute permission="VIEW_COMPANY"><CompanyList /></ProtectedRoute>} />
              <Route
                path="company/certificate-issued"
                element={<ProtectedRoute permission="VIEW_COMPANY"><CompanyStatusList classificationType="WHITELISTED" status="CERTIFICATION_ISSUED" title="company.positiveTitle" descriptionKey="company.listDescriptions.positive" /></ProtectedRoute>}
              />
              <Route
                path="company/certification-issued"
                element={<ProtectedRoute permission="VIEW_COMPANY"><CompanyStatusList classificationType="WHITELISTED" status="CERTIFICATION_ISSUED" title="company.positiveTitle" descriptionKey="company.listDescriptions.positive" /></ProtectedRoute>}
              />
              <Route
                path="company/rejected"
                element={
                  <CompanyStatusList
                    key="company-rejected"
                    status="REJECTED"
                    title="company.rejectedTitle"
                    descriptionKey="company.listDescriptions.negative"
                  />
                }
              />
              <Route path="company/blacklisted" element={<BlacklistedCompanyList />} />
              <Route
                path="company/suspended"
                element={
                  <CompanyStatusList
                    classificationType="SUSPENDED"
                    title="company.classification.statusOptions.SUSPENDED"
                    descriptionKey="company.listDescriptions.suspended"
                  />
                }
              />
              <Route
                path="company/under-review"
                element={
                  <CompanyStatusList
                    classificationType="UNREVIEWED"
                    manageContactPersons
                    title="company.classification.statusOptions.UNREVIEWED"
                    descriptionKey="company.listDescriptions.unreviewed"
                  />
                }
              />

              {/* <Route
                path="company/inspection-in-progress"
                element={<CompanyStatusList status="INSPECTION_IN_PROGRESS" statuses={["INSPECTION_IN_PROGRESS", "PAYMENT_PENDING", "CERTIFICATION_ISSUED"]} />}
              /> */}
              <Route
                path="company/payment-pending"
                element={<CompanyStatusList status="PAYMENT_PENDING" />}
              />
              <Route path="admin-attachments" element={<AttachmentList />} />
              <Route
                path="all-attachment"
                element={<AttachmentList all />}
              />
              <Route
                path="standard-attachment"
                element={<AttachmentList referenceType="STANDARD" />}
              />
              <Route
                path="attachments/create"
                element={
                  <AttachmentCreate
                    referenceId={0}
                    referenceType="COMPANY"
                    onSuccess={() => {}}
                  />
                }
              />
              <Route path="company/create" element={<ProtectedRoute permission="ADD_COMPANY"><CompanyCreate /></ProtectedRoute>} />
              <Route path="company/under-review/:companyId/contact-persons"
                element={<ProtectedRoute permission="VIEW_COMPANY"><CompanyContactPersonManagement /></ProtectedRoute>}
              />
              <Route path="company/view/:id" element={<CompanyDetails />} />
              <Route path="company/edit/:id" element={<ProtectedRoute permission="UPDATE_COMPANY"><CompanyUpdate /></ProtectedRoute>} />
              <Route path="about-us" element={<AboutUsList />} />
              <Route path="payments" element={<ProtectedRoute permission="VIEW_PAYMENT"><PaymentList /></ProtectedRoute>} />
              <Route path="payment-prices" element={<PaymentPriceList />} />
              <Route
                path="about-us/view/:id"
                element={
                  <AboutUsDetails
                    aboutUsId={null}
                    visible={false}
                    onHide={() => {}}
                  />
                }
              />
              <Route
                path="organization-info"
                element={<OrganizationInfoList />}
              />

              <Route
                path="organization-activity"
                element={<OrganizationServicesList />}
              />
              <Route
                path="organization-services"
                element={<OrganizationServicesList />}
              />
              <Route
                path="organization-services/view/:id"
                element={<OrganizationServicesDetails />}
              />
              <Route
                path="international-party"
                element={<InternationalPartyList />}
              />
              <Route
                path="international-party/view/:id"
                element={<InternationalPartyDetails />}
              />
              <Route
                path="organization-info/view/:id"
                element={<OrganizationInfoDetails />}
              />
              <Route path="contact-us-messages" element={<ContactUsList />} />
              <Route
                path="contact-us/view/:id"
                element={<ContactUsDetails />}
              />
              <Route path="comment" element={<CommentList />} />
              <Route path="comment/view/:id" element={<CommentDetails />} />
              <Route path="notification" element={<NotificationList />} />
              <Route path="audit-log" element={<AuditLogList />} />
              <Route path="backup" element={<BackupPage />} />
              <Route path="profile" element={<UserProfilePage />} />
              <Route path="settings" element={<UserSettingsPage />} />

              <Route path="unauthorized" element={<div />} />
              <Route path="*" element={<div>404 Not Found</div>} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Unauthorized Dialog - Rendered outside Routes so it overlays everything */}
      <UnauthorizedDialog
        isOpen={showUnauthorized}
        onClose={handleCloseUnauthorized}
      />
    </div>
  );
};
