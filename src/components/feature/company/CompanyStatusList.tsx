import React, { useEffect, useRef, useState } from "react";
import { toApiUrl } from "../../../config/api";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { TieredMenu } from "primereact/tieredmenu";
import type { MenuItem } from "primereact/menuitem";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { InputTextarea } from "primereact/inputtextarea";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DynamicBreadcrumb from "../../common/DynamicBreadcrumb";
import { DynamicTable } from "../../common/DynamicTable";
import CompanyService from "../../../services/company.service";
import ExcelExport from "../../common/ExcelExport";
import i18n from "../../../i18n/i18n";
import { useAuth } from "../../../context/AuthContext";
import BlacklistedCompanyDialog from "./BlacklistedCompanyDialog";

interface CompanyStatusListProps {
  classificationType?: "UNREVIEWED" | "WHITELISTED" | "BLACKLISTED" | "SUSPENDED";
  status?:
    | "DRAFT"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "STANDARDS_PROVIDED"
    | "DEADLINE_REQUIRED"
    | "DEADLINE_ASSIGNED"
    | "INSPECTION_IN_PROGRESS"
    | "REPORTED_TO_COMMITTEE"
    | "REPORT_APPROVED"
    | "PAYMENT_PENDING"
    | "PAYMENT_COMPLETED"
    | "CERTIFICATION_ISSUED"
    | "UNDER_SUPERVISION"
    | "REJECTED"
    | "CANCELLED"
    | "COMMITTEE_APPROVED"
    | "APPROVAL_IN_PROGRESS";
  statuses?: Array<
    | "DRAFT"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "STANDARDS_PROVIDED"
    | "DEADLINE_REQUIRED"
    | "DEADLINE_ASSIGNED"
    | "INSPECTION_IN_PROGRESS"
    | "REPORTED_TO_COMMITTEE"
    | "REPORT_APPROVED"
    | "PAYMENT_PENDING"
    | "PAYMENT_COMPLETED"
    | "CERTIFICATION_ISSUED"
    | "UNDER_SUPERVISION"
    | "REJECTED"
    | "CANCELLED"
    | "COMMITTEE_APPROVED"
    | "APPROVAL_IN_PROGRESS"
  >;
  title?: string;
  descriptionKey?: string;
}

type CompanyRequestStatus =
  | "CERTIFICATION_ISSUED"
  | "REJECTED"
  | "UNDER_REVIEW"
  | "INSPECTION_IN_PROGRESS"
  | "PAYMENT_PENDING";

const STATUS_LABELS: Record<CompanyRequestStatus, string> = {
  CERTIFICATION_ISSUED: "Certification Issued",
  REJECTED: "Rejected",
  UNDER_REVIEW: "Under Review",
  INSPECTION_IN_PROGRESS: "Inspection In Progress",
  PAYMENT_PENDING: "Payment Pending",
};

const STATUS_ROUTES: Record<CompanyRequestStatus, string> = {
  CERTIFICATION_ISSUED: "/company/certificate-issued",
  REJECTED: "/company/rejected",
  UNDER_REVIEW: "/company/under-review",
  INSPECTION_IN_PROGRESS: "/company/inspection-in-progress",
  PAYMENT_PENDING: "/company/payment-pending",
};

const isMappedStatus = (
  value?: CompanyStatusListProps["status"],
): value is CompanyRequestStatus =>
  Boolean(
    value &&
      Object.prototype.hasOwnProperty.call(STATUS_LABELS, value),
  );

function CompanyActionMenu({ items, label }: { items: MenuItem[]; label: string }) {
  const menu = useRef<TieredMenu>(null);

  return (
    <div className="flex justify-center">
      <TieredMenu model={items} popup ref={menu} />
      <Button
        icon="pi pi-ellipsis-v"
        aria-label={label}
        className="p-button-text p-button-sm"
        onClick={(event) => menu.current?.toggle(event)}
      />
    </div>
  );
}

export const CompanyStatusList: React.FC<CompanyStatusListProps> = ({
  status,
  statuses,
  classificationType,
  title,
  descriptionKey,
}) => {
  const { t } = useTranslation();
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { hasPermission, withPermission } = useAuth();
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [classificationDialog, setClassificationDialog] = useState<{ company: any; type: "BLACKLISTED" | "SUSPENDED" } | null>(null);
  const [whitelistDialog, setWhitelistDialog] = useState<any | null>(null);
  const [classificationReason, setClassificationReason] = useState("");
  const dialogDirection = ["dr", "ps", "fa", "ar"].includes(i18n.language.split("-")[0]) ? "rtl" : "ltr";
  const [classificationSaving, setClassificationSaving] = useState(false);
  const [showBlacklistRegistration, setShowBlacklistRegistration] = useState(false);

  const activeStatuses = statuses?.length
    ? statuses
    : status
      ? [status]
      : [];
  const primaryStatus = activeStatuses[0];
  const mappedStatuses = activeStatuses.filter(isMappedStatus);
  const resolvedClassification = classificationType;
  const isBlacklistedList = resolvedClassification === "BLACKLISTED";
  const classificationRoutes: Partial<Record<NonNullable<typeof resolvedClassification>, string>> = {
    UNREVIEWED: "/company/under-review",
    SUSPENDED: "/company/suspended",
    BLACKLISTED: "/company/blacklisted",
  };
  const activeSidebarPath =
    (resolvedClassification && classificationRoutes[resolvedClassification]) ||
    (mappedStatuses[0] ? STATUS_ROUTES[mappedStatuses[0]] : "/company");
  const pageTitle =
    title ? t(title) :
    `${t("company.list")}`;

  const getCompanyDisplayName = (company: any) => {
    const language = i18n.language.split("-")[0];
    if (language === "dr" && company?.companyNameDR) return company.companyNameDR;
    if (language === "ps" && company?.companyNamePS) return company.companyNamePS;
    return company?.companyNameEN || company?.companyNameDR || company?.companyNamePS || company?.companyName || t("common.notSpecified");
  };

  const getCompanies = async () => {
    setLoading(true);
    try {
      const requestParams = {
        page: first / rows,
        size: rows,
        sort: "id,desc",
      };
      const res = isBlacklistedList
        ? await CompanyService.getBlacklistedCompanies(requestParams)
        : resolvedClassification
        ? await CompanyService.getPaginatedCompaniesByClassification(resolvedClassification, requestParams)
        : activeStatuses.length > 1
          ? await CompanyService.getPaginatedCompaniesByRequestStatuses(activeStatuses, requestParams)
          : await CompanyService.getPaginatedCompaniesByRequestStatus(primaryStatus!, requestParams);
      const total = res.data.totalElements ?? 0;
      if (isBlacklistedList && first > 0 && first >= total) {
        setFirst(Math.floor(Math.max(total - 1, 0) / rows) * rows);
      }
      setCompanies(res.data.data || []);
      setTotalRecords(total);
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: t("common.error"),
        detail: t("company.loadFailed"),
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const changeClassification = (company: any, type: "WHITELISTED" | "BLACKLISTED" | "SUSPENDED") => {
    if (type === "BLACKLISTED" || type === "SUSPENDED") {
      setClassificationReason("");
      setClassificationDialog({ company, type });
      return;
    }
    setWhitelistDialog(company);
  };

  const submitWhitelist = async () => {
    if (!whitelistDialog || classificationSaving) return;
    setClassificationSaving(true);
    try {
      await CompanyService.changeClassification(
        whitelistDialog.id,
        "WHITELISTED",
        t("company.classification.manualWhitelist"),
      );
      setWhitelistDialog(null);
      toast.current?.show({ severity: "success", summary: t("common.success"), detail: t("company.classification.updated"), life: 3000 });
      getCompanies();
    } catch {
      toast.current?.show({ severity: "error", summary: t("common.error"), detail: t("company.loadFailed"), life: 3000 });
    } finally {
      setClassificationSaving(false);
    }
  };

  const submitClassification = async () => {
    if (!classificationDialog || !classificationReason.trim() || classificationSaving) return;
    setClassificationSaving(true);
    try {
      await CompanyService.changeClassification(classificationDialog.company.id, classificationDialog.type,
        classificationReason.trim());
      setClassificationDialog(null);
      toast.current?.show({ severity: "success", summary: t("common.success"), detail: t("company.classification.updated"), life: 3000 });
      getCompanies();
    } catch {
      toast.current?.show({ severity: "error", summary: t("common.error"), detail: t("company.loadFailed"), life: 3000 });
    } finally {
      setClassificationSaving(false);
    }
  };

  useEffect(() => {
    if (!activeStatuses.length && !resolvedClassification) return;
    getCompanies();
  }, [first, rows, activeStatuses.join(","), resolvedClassification]);

  const handleDelete = async (id: number) => {
    try {
      await CompanyService.deleteCompany(id);
      toast.current?.show({
        severity: "success",
        summary: t("common.success"),
        detail: t("company.deleted"),
        life: 3000,
      });
      getCompanies();
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: t("common.error"),
        detail: t("company.deleteFailed"),
        life: 4000,
      });
    }
  };

  const confirmDelete = (company: any) => {
    confirmDialog({
      message: t("company.deleteConfirm", {
        name: company.companyNameEN || t("common.notSpecified"),
      }),
      header: t("company.delete"),
      icon: "pi pi-exclamation-triangle",
      acceptLabel: t("common.delete"),
      rejectLabel: t("common.cancel"),
      accept: () => handleDelete(company.id),
    });
  };

  const actionTemplate = (rowData: any) => {
    const rowClassification = isBlacklistedList ? "BLACKLISTED" : rowData.classificationType;
    const items: MenuItem[] = [
      ...(rowClassification !== "BLACKLISTED" ? [{ label: t("company.classification.blacklistButton"), icon: "pi pi-ban", command: () => changeClassification(rowData, "BLACKLISTED") }] : []),
      ...(rowClassification !== "WHITELISTED" ? [{ label: t("company.classification.whitelistButton"), icon: "pi pi-check", command: () => changeClassification(rowData, "WHITELISTED") }] : []),
      ...(["WHITELISTED", "UNREVIEWED"].includes(rowClassification) ? [{ label: t("company.classification.suspendButton"), icon: "pi pi-pause", command: () => changeClassification(rowData, "SUSPENDED") }] : []),
      ...withPermission("UPDATE_COMPANY", {
        label: t("common.edit"),
        icon: "pi pi-pencil",
        command: () => navigate(`/company/edit/${rowData.id}`, {
          state: {
            originPath: window.location.pathname,
            activeSidebarPath: window.location.pathname,
          },
        }),
      }),
      {
        label: t("common.delete"),
        icon: "pi pi-trash",
        command: () => confirmDelete(rowData),
      },
      ...withPermission("VIEW_COMPANY", {
        label: t("common.view"),
        icon: "pi pi-eye",
        command: () =>
          navigate(`/company/view/${rowData.id}`, {
            state: {
              originPath: activeSidebarPath,
              activeSidebarPath,
            },
          }),
      }),
    ];
    return <CompanyActionMenu items={items} label={t("common.action")} />;
  };

  const header = () => (
    <div className="mb-4 flex flex-col items-center justify-between gap-4 px-2 md:flex-row">
      <div className="text-start">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">{pageTitle}</h2>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 shadow-sm">
            {totalRecords} {t("common.total")}
          </span>
        </div>
        {descriptionKey && (
          <p className="mt-1 text-sm font-normal text-slate-600">{t(descriptionKey)}</p>
        )}
      </div>
      <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
        {isBlacklistedList && (
          <Button
            icon="pi pi-ban"
            label={t("company.classificationCreateBlacklist")}
            text
            raised
            severity="danger"
            onClick={() => setShowBlacklistRegistration(true)}
          />
        )}
        {!isBlacklistedList && hasPermission("ADD_COMPANY") && (
          <Button
            icon="pi pi-plus"
            label={t("company.create")}
            text
            raised
            severity="info"
            onClick={() => navigate("/company/create", {
              state: { activeSidebarPath: pathname, companyListTitle: title },
            })}
          />
        )}
        <Button
          icon="pi pi-sync"
          label={t("common.refresh")}
          text
          raised
          severity="info"
          onClick={getCompanies}
        />
        {!isBlacklistedList && <ExcelExport
          data={companies}
          totalElements={totalRecords}
          fileName={`companies-${(resolvedClassification || activeStatuses.join("-")).toLowerCase()}`}
          sheetName={
            title ||
            (mappedStatuses.length
              ? mappedStatuses
                  .map((item) => t(`certificationRequest.statusOptions.${item}`))
                  .join(", ")
            : resolvedClassification
              ? t(`company.classification.statusOptions.${resolvedClassification}`)
              : t("company.list"))
          }
          fetchAllData={async () => {
            if (resolvedClassification) {
              const res = await CompanyService.getPaginatedCompaniesByClassification(
                resolvedClassification,
                { page: 0, size: 100000, sort: "id,desc" },
              );
              return res.data.data;
            }
            const res =
              activeStatuses.length > 1
                ? await CompanyService.getAllCompaniesByRequestStatuses(
                activeStatuses,
                  )
                : await CompanyService.getAllCompaniesByRequestStatus(
                  primaryStatus!,
                  );
            return activeStatuses.length > 1 ? res.data.data : res.data;
          }}
        />}
      </div>
    </div>
  );

  const columns = [
    {
      field: "id",
      header: t("common.id"),
      style: { width: "80px" },
      body: (row: any) => <span>{row.id}</span>,
    },
    {
      field: "logoUrl",
      header: t("company.labels.logoUrl") || "Logo",
      style: { width: "100px" },
      body: (row: any) =>
        row.logoUrl ? (
          <img
            src={toApiUrl(row.logoUrl)}
            alt={t("company.labels.companyLogo")}
            className="h-12 w-12 rounded-full border object-cover shadow-sm"
          />
        ) : (
          <span>{t("common.notSpecified")}</span>
        ),
    },
    {
      field: "companyName",
      header: t("company.labels.companyName") || "Company Name",
      style: { minWidth: "240px" },
      body: (row: any) => {
        if (isBlacklistedList) {
          return <span className="font-semibold">{getCompanyDisplayName(row)}</span>;
        }
        const currentLanguage = i18n.language;
        const companyName =
          currentLanguage === "dr"
            ? row.companyNameDR
            : currentLanguage === "ps"
              ? row.companyNamePS
              : row.companyNameEN;

        return <span>{companyName || t("common.notSpecified")}</span>;
      },
    },
    {
      field: "email",
      header: t("company.labels.email"),
      style: { minWidth: "220px" },
      body: (row: any) => <span>{row.email || t("common.notSpecified")}</span>,
    },
    {
      field: "phoneNumber",
      header: t("company.labels.phoneNumber"),
      style: { minWidth: "160px" },
      body: (row: any) => (
        <span>{row.phoneNumber || t("common.notSpecified")}</span>
      ),
    },
    {
      field: "jawazNumber",
      header: t("company.labels.jawazNumber") || "Jawaz Number",
      style: { minWidth: "160px" },
      body: (row: any) => (
        <span>{row.jawazNumber || t("common.notSpecified")}</span>
      ),
    },
    {
      field: "companyType",
      header: t("company.labels.companyType") || "Company Type",
      style: { minWidth: "160px" },
      body: (row: any) => (
        <span>
          {row.companyType
            ? t(`company.typeOptions.${row.companyType}`, { defaultValue: row.companyType.replace(/_/g, " ") })
            : t("common.notSpecified")}
        </span>
      ),
    },
    {
      field: "active",
      header: t("company.status.title") || "Status",
      style: { minWidth: "130px" },
      body: (row: any) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            resolvedClassification === "WHITELISTED" || (!resolvedClassification && row.active)
              ? "bg-green-100 text-green-700"
              : resolvedClassification === "SUSPENDED"
                ? "bg-amber-100 text-amber-700"
                : resolvedClassification === "UNREVIEWED"
                  ? "bg-gray-100 text-gray-700"
                  : "bg-red-100 text-red-700"
          }`}
        >
          {resolvedClassification
            ? t(`company.classification.statusOptions.${row.classificationType || resolvedClassification}`)
            : row.active
              ? t("common.active") || "Active"
              : t("common.inactive") || "Inactive"}
        </span>
      ),
    },
    ...(isBlacklistedList ? [{
      field: "address",
      header: t("company.labels.address"),
      style: { minWidth: "220px" },
      body: (row: any) => <span>{row.address || t("common.notSpecified")}</span>,
    }] : []),
    ...(["BLACKLISTED", "SUSPENDED"].includes(resolvedClassification || "") ? [{
      field: "classificationReason",
      header: t("company.classification.reasonLabel"),
      style: { minWidth: "240px" },
      body: (row: any) => <span className="whitespace-pre-wrap break-words">{row.classificationReason || t("common.notSpecified")}</span>,
    }] : []),
    {
      header: t("common.action"),
      body: actionTemplate,
      style: { width: "140px" },
    },
  ].filter((column) => !isBlacklistedList || !["logoUrl", "jawazNumber", "active"].includes(column.field ?? ""));

  const breadcrumbItems = [{ label: pageTitle, url: "" }];

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />
      <Dialog
        visible={!!whitelistDialog}
        onHide={() => { if (!classificationSaving) setWhitelistDialog(null); }}
        modal
        draggable={false}
        closable={!classificationSaving}
        closeOnEscape={!classificationSaving}
        pt={{ root: { dir: dialogDirection } }}
        className="w-[calc(100vw-2rem)] max-w-lg overflow-hidden rounded-2xl"
        contentClassName="!px-6 !pb-6"
        header={<div className="flex items-center gap-3 text-start"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><i className="pi pi-check text-lg" /></span><span className="text-lg font-semibold text-slate-900">{t("company.classification.confirmWhitelistTitle", { name: getCompanyDisplayName(whitelistDialog) })}</span></div>}
      >
        <div className="space-y-5 text-start" dir={dialogDirection}>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <p className="mb-1 text-xs font-medium text-emerald-700">{t("company.labels.companyName")}</p>
            <p className="break-words font-semibold text-slate-900">{getCompanyDisplayName(whitelistDialog)}</p>
          </div>
          <p className="text-sm leading-6 text-slate-600">{t("company.classification.confirmWhitelist", { name: getCompanyDisplayName(whitelistDialog) })}</p>
          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <Button label={t("common.cancel")} outlined severity="secondary" disabled={classificationSaving} onClick={() => setWhitelistDialog(null)} className="rounded-lg" />
            <Button label={t("common.yes")} icon="pi pi-check" severity="success" loading={classificationSaving} onClick={() => void submitWhitelist()} className="rounded-lg" />
          </div>
        </div>
      </Dialog>
      <Dialog
        visible={!!classificationDialog}
        onHide={() => { if (!classificationSaving) setClassificationDialog(null); }}
        modal
        draggable={false}
        closable={!classificationSaving}
        closeOnEscape={!classificationSaving}
        pt={{ root: { dir: dialogDirection } }}
        className="company-classification-dialog w-[calc(100vw-2rem)] max-w-lg overflow-hidden rounded-2xl"
        contentClassName="!px-6 !pb-6"
        header={
          <div className="flex items-center gap-3 text-start">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${classificationDialog?.type === "SUSPENDED" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
              <i className={`pi ${classificationDialog?.type === "SUSPENDED" ? "pi-pause" : "pi-ban"} text-lg`} aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold text-slate-900">
              {t(classificationDialog?.type === "SUSPENDED" ? "company.classification.suspendTitle" : "company.classification.blacklistTitle")}
            </span>
          </div>
        }
      >
        <form onSubmit={(event) => { event.preventDefault(); void submitClassification(); }} className="space-y-5 text-start" dir={dialogDirection}>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="mb-1 text-xs font-medium text-slate-500">{t("company.labels.companyName")}</p>
            <p className="break-words font-semibold text-slate-900">
              {(i18n.language === "dr" ? classificationDialog?.company?.companyNameDR : i18n.language === "ps" ? classificationDialog?.company?.companyNamePS : classificationDialog?.company?.companyNameEN)
                || classificationDialog?.company?.companyNameEN || classificationDialog?.company?.companyNameDR || classificationDialog?.company?.companyNamePS || t("common.notSpecified")}
            </p>
          </div>
          <p className="text-sm leading-6 text-slate-600">{t("company.classification.restrictionExplanation")}</p>
          <div>
            <label htmlFor="classification-reason" className="mb-2 block text-sm font-semibold text-slate-800">
              {t("company.classification.reasonLabel")} <span className="text-red-600">*</span>
            </label>
            <InputTextarea
              id="classification-reason"
              value={classificationReason}
              onChange={(event) => setClassificationReason(event.target.value)}
              rows={4}
              required
              autoFocus
              disabled={classificationSaving}
              aria-describedby="classification-reason-help"
              placeholder={t("company.classification.reasonPlaceholder")}
              dir={dialogDirection}
              className="w-full rounded-xl !p-3 text-start text-sm leading-6"
              autoResize
            />
            <p id="classification-reason-help" className="mt-2 text-xs leading-5 text-slate-500">{t("company.classification.reasonHelp")}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" label={t("common.cancel")} outlined severity="secondary" disabled={classificationSaving} onClick={() => setClassificationDialog(null)} className="rounded-lg" />
            <Button type="submit" label={t(classificationDialog?.type === "SUSPENDED" ? "company.classification.suspendButton" : "company.classification.blacklistButton")} icon={classificationDialog?.type === "SUSPENDED" ? "pi-pause" : "pi-ban"} severity={classificationDialog?.type === "SUSPENDED" ? "warning" : "danger"} loading={classificationSaving} disabled={!classificationReason.trim() || classificationSaving} className="rounded-lg" />
          </div>
        </form>
      </Dialog>
      <BlacklistedCompanyDialog visible={showBlacklistRegistration} onHide={() => setShowBlacklistRegistration(false)} onSuccess={() => { setShowBlacklistRegistration(false); getCompanies(); }} />
      <DynamicBreadcrumb
        items={breadcrumbItems}
        size="pl-5 pr-5 max-w-8xl mx-auto mt-3"
      />
      <DynamicTable
        title={pageTitle}
        value={companies}
        columns={columns}
        header={header()}
        loading={loading}
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        onPage={(e) => {
          setFirst(e.first);
          setRows(e.rows);
        }}
      />
    </>
  );
};

export default CompanyStatusList;
