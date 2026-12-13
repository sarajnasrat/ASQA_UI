import { useEffect, useRef, useState } from "react";
import { useAppToast } from "../../../hooks/useToast";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { TieredMenu } from "primereact/tieredmenu";
import type { MenuItem } from "primereact/menuitem";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { DynamicTable } from "../../common/DynamicTable";
import DynamicBreadcrumb from "../../common/DynamicBreadcrumb";
import { Toast } from "primereact/toast";
import CertificationService from "../../../services/certification.service";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ExcelExport from "../../common/ExcelExport";
import { CertificationUpdate } from "./CertificationUpdate";
import { useAuth } from "../../../context/AuthContext";
import { IslamicDateFormatter } from "../../common/datepicker/IslamicDateFormatter";
import { getLocalizedCompanyName } from "../../../utils/companyName";

type CertificationStatus =
  | "UNDER_SUPERVISION"
  | "CERTIFICATION_ISSUED"
  | "SCANNED"
  | "PRINTED"
  | "DRAFT";

interface CertificationListProps {
  status?: CertificationStatus;
}

interface CertificationScopeFields {
  certificationScope?: string | null;
  requestId?: number;
  certificationRequestId?: number;
  certificationRequest?: { id?: number; certificationScope?: string | null };
  request?: { id?: number; certificationScope?: string | null };
}

const getCertificationScope = (row: CertificationScopeFields) =>
  row.certificationScope ||
  row.certificationRequest?.certificationScope ||
  row.request?.certificationScope;

export const CertificationList = ({
  status = "DRAFT",
}: CertificationListProps) => {
  const [certifications, setCertifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const latestLoad = useRef(0);

  const { t, i18n } = useTranslation();
  const { toast, showToast } = useAppToast();

  const [updateDialogVisible, setUpdateDialogVisible] = useState(false);
  const [selectedCertification, setSelectedCertification] = useState<any>(null);

  const selectedStatus = status;
  const certificationStatusLabel = t(
    `certification.statusOptions.${selectedStatus}`,
    { defaultValue: t("certification.management") },
  );
  const certificationDocumentLabel = `${t("certification.document")} - ${certificationStatusLabel}`;
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterScope, setFilterScope] = useState<"NATIONAL" | "INTERNATIONAL" | null>(null);
  const { hasPermission, withPermission } = useAuth();

  const getCertificates = async () => {
    const load = ++latestLoad.current;
    try {
      setLoading(true);

      const params = { page: first / rows, size: rows, sort: "id,desc" };
      const response = filterType
        ? await CertificationService.getPaginatedCertificationsByType(
            filterType,
            selectedStatus,
            params,
            filterScope || undefined,
          )
        : await CertificationService.getPaginatedCertificationsByStatus(
            selectedStatus,
            params,
            filterScope || undefined,
          );

      const records = response.data.data;
      const recordsWithScope =
        selectedStatus === "UNDER_SUPERVISION"
          ? await Promise.all(
              records.map(async (row: CertificationScopeFields) => {
                const requestId =
                  row.requestId ??
                  row.certificationRequestId ??
                  row.certificationRequest?.id ??
                  row.request?.id;

                if (getCertificationScope(row) || !requestId) return row;

                try {
                  const { data } =
                    await CertificationService.getDetailsByRequestId(requestId);
                  const certificationScope = getCertificationScope(data.data ?? data);
                  return { ...row, certificationScope };
                } catch {
                  return row;
                }
              }),
            )
          : records;

      if (load !== latestLoad.current) return;
      setCertifications(recordsWithScope);
      setTotalRecords(response.data.totalElements);
    } catch (error) {
      console.error("Failed loading certifications", error);
    } finally {
      if (load === latestLoad.current) setLoading(false);
    }
  };

  useEffect(() => {
    getCertificates();
  }, [first, rows, selectedStatus, filterType, filterScope]);

  const certificationTypeOptions = [
    "STANDARD_MARK_CERTIFICATION",
    "MANAGEMENT_SYSTEM_QUALITY",
    "SERVICE_QUALITY",
    "PRODUCT_QUALITY",
  ].map((value) => ({
    label: t("certificationRequest.certificationTypeOptions." + value),
    value,
  }));

  const clearFilters = () => {
    setFilterType(null);
    setFilterScope(null);
    setFirst(0);
  };

  const confirmDelete = (row: any) => {
    confirmDialog({
      message: (
        <div className="flex flex-col items-center gap-2 p-4">
          <i className="pi pi-trash text-3xl text-red-500" />
          <span className="font-semibold text-lg">
            {t("certification.deleteConfirm", { name: row.certificateNumber })}
          </span>
          <p>
            {t("certification.deleteConfirmDesc")}{" "}
            <b>{row.certificateNumber}</b> ?
          </p>
        </div>
      ),
      acceptLabel: t("common.delete"),
      rejectLabel: t("common.cancel"),
      accept: () => handleDelete(row.id),
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await CertificationService.deleteCertification(id);
      showToast("success", t("common.success"), t("certification.deleted"));
      getCertificates();
    } catch {
      showToast("error", t("common.error"), t("certification.deleteFailed"));
    }
  };

  const actionTemplate = (rowData: any) => {
    const menu = useRef<any>(null);

    const items: MenuItem[] = [
      ...withPermission("VIEW_CERTIFICATION", {
        label: t("common.view"),
        icon: "pi pi-eye",
        command: () =>
          navigate(
            `/certification-details/${
              rowData.requestId || rowData.certificationRequest?.id
            }`,
            { state: { returnPath: window.location.pathname } },
          ),
      }),
      // ...withPermission("DELETE_CERTIFICATION", {
      //   label: t("common.delete"),
      //   icon: "pi pi-trash",
      //   command: () => confirmDelete(rowData),
      // }),
      // ...withPermission("UPDATE_CERTIFICATION", {
      //   label: t("certification.uploadscan"),
      //   icon: "pi pi-pencil",
      //   command: () => {
      //     setSelectedCertification(rowData);
      //     setUpdateDialogVisible(true);
      //   },
      // }),
      // {
      //   label: t("certification.print"),
      //   icon: "pi pi-print",
      //   command: () => navigate(`/certifications/print/${rowData.id}`),
      // },
    ];

    return (
      <div className="flex justify-center">
        <TieredMenu model={items} popup ref={menu} />
        <Button
          icon="pi pi-ellipsis-v"
          text
          onClick={(e) => menu.current.toggle(e)}
        />
      </div>
    );
  };

  const header = () => (
    <div className="flex flex-col gap-4 mb-4 px-2">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-blue-700">
            {certificationDocumentLabel}
          </h2>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-3 py-1 rounded-full">
            {totalRecords} {t("common.total")}
          </span>
        </div>

      </div>

      <div className="flex flex-col gap-3 xl:flex-row-reverse xl:flex-wrap xl:items-end xl:justify-between rtl:xl:flex-row">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end rtl:sm:justify-start">
        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-80">
          <label htmlFor="certification-type-filter" className="text-sm font-medium text-gray-700">
            {t("certification.filterTypeLabel", "Certification type")}
          </label>
          <Dropdown
            inputId="certification-type-filter"
            value={filterType}
            options={certificationTypeOptions}
            optionLabel="label"
            onChange={(e) => {
              setFilterType(e.value);
              setFirst(0);
            }}
            placeholder={t("certification.selectType", "Select certification type")}
            className="w-full min-w-0"
            showClear
            filter
            filterPlaceholder={t("certification.searchType", "Search certification type")}
    
            emptyMessage={t("common.noResults", "No results found")}
          />
        </div>

        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-60">
          <label htmlFor="certification-scope-filter" className="text-sm font-medium text-gray-700">
            {t("certification.filterScopeLabel")}
          </label>
          <Dropdown
            inputId="certification-scope-filter"
            value={filterScope}
            options={[
              { label: t("certification.scopeOptions.NATIONAL"), value: "NATIONAL" },
              { label: t("certification.scopeOptions.INTERNATIONAL"), value: "INTERNATIONAL" },
            ]}
            onChange={(e) => { setFilterScope(e.value); setFirst(0); }}
            placeholder={t("certification.selectScope")}
            className="w-full min-w-0"
            showClear
          />
        </div>

        {(filterType || filterScope) && (
          <Button
            icon="pi pi-filter-slash"
            label={t("certification.clearFilters", "Clear filters")}
            outlined
            severity="secondary"
            onClick={clearFilters}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 rtl:justify-end">
        <Button
          icon="pi pi-sync"
          label={t("common.refresh")}
          text
          severity="info"
          raised
          onClick={getCertificates}
        />

        <ExcelExport
          data={certifications}
          totalElements={totalRecords}
          fileName="certifications"
          sheetName={t("certification.management")}
          fetchAllData={async () => {
            const res =
              filterType
                ? await CertificationService.getPaginatedCertificationsByType(
                    filterType,
                    selectedStatus,
                    { page: 0, size: totalRecords, sort: "id,desc" },
                    filterScope || undefined,
                  )
                : await CertificationService.getPaginatedCertificationsByStatus(
                    selectedStatus,
                    { page: 0, size: totalRecords, sort: "id,desc" },
                    filterScope || undefined,
                  );

            return res.data.data;
          }}
        />
      </div>
      </div>
    </div>
  );

  const issueDateBodyTemplate = (rowData: any) => {
    if (!rowData.issueDate) {
      return <span className="text-gray-400">{t("common.notSpecified")}</span>;
    }

    return (
      <div className="flex flex-col">
        <span className="text-sm text-gray-700">
          {IslamicDateFormatter.formatQamari(rowData.issueDate)}
        </span>
        <span className="text-xs text-gray-400">
          {IslamicDateFormatter.getTime(rowData.issueDate) || "-"}
        </span>
      </div>
    );
  };

  const expireDateBodyTemplate = (rowData: any) => {
    if (!rowData.expiryDate) {
      return <span className="text-gray-400">{t("common.notSpecified")}</span>;
    }

    return (
      <div className="flex flex-col">
        <span className="text-sm text-gray-700">
          {IslamicDateFormatter.formatQamari(rowData.expiryDate)}
        </span>
        <span className="text-xs text-gray-400">
          {IslamicDateFormatter.getTime(rowData.expiryDate) || "-"}
        </span>
      </div>
    );
  };

  const columns = [
    {
      field: "id",
      header: t("certification.id"),
      style: { width: "80px" },
    },
    {
      field: "certificateNumber",
      header: t("certification.number"),
      sortable: true,
    },
    {
      field: "company",
      header: t("company.labels.companyName"),
      body: (rowData: any) =>
        getLocalizedCompanyName(
          rowData.company ||
            rowData.certificationRequest?.company ||
            rowData.request?.company,
          i18n.resolvedLanguage || i18n.language,
        ) || t("common.notSpecified"),
    },
    {
      field: "certificationType",
      header: t("certification.type"),
      sortable: true,
      body: (rowData: any) =>
        t(
          `certificationRequest.certificationTypeOptions.${rowData.certificationType}`,
        ),
    },
    {
      field: "certificationStatus",
      header: t("certification.status"),
      sortable: true,
      body: (rowData: any) =>
        t(`certification.statusOptions.${rowData.certificationStatus}`),
    },
    {
      field: "certificationScope",
      header: t("certification.scope"),
      sortable: true,
      body: (row: CertificationScopeFields) => {
        const scope = getCertificationScope(row);
        return scope
          ? t(`certification.scopeOptions.${scope}`)
          : t("common.notSpecified");
      },
    },
    {
      field: "needSuperVision",
      header: t("certification.supervision.requirement"),
      body: (rowData: any) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            rowData.needSuperVision
              ? "bg-amber-100 text-amber-800"
              : "bg-purple-100 text-purple-800"
          }`}
        >
          {rowData.needSuperVision
            ? t("certification.supervision.required")
            : t("certification.supervision.underSupervision")}
        </span>
      ),
    },
    {
      field: "issueDate",
      header: t("certification.issueDate"),
      body: issueDateBodyTemplate,
      sortable: true,
    },
    {
      field: "expiryDate",
      header: t("certification.expiryDate"),
      body: expireDateBodyTemplate,
      sortable: true,
    },
    {
      header: t("common.action"),
      body: actionTemplate,
      style: { width: "120px" },
    },
  ];

  const breadcrumbItems = [
    { label: certificationStatusLabel, url: "/certifications" },
  ];

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />

      <DynamicBreadcrumb
        items={breadcrumbItems}
        size="pl-5 pr-5 max-w-8xl mx-auto mt-3"
      />

      <CertificationUpdate
        showToast={showToast}
        visible={updateDialogVisible}
        certification={selectedCertification}
        onHide={() => setUpdateDialogVisible(false)}
        onUpdated={async () => {
          setUpdateDialogVisible(false);
          await getCertificates();
        }}
      />

      <DynamicTable
        title={certificationDocumentLabel}
        value={certifications}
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
