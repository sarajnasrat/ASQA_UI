import { useEffect, useState, type FormEvent } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { useTranslation } from "react-i18next";
import { toApiUrl } from "../../../config/api";
import { handleApi } from "../../../hooks/handleApi";
import { useToast } from "../../../hooks/ToastContext";
import {
  PaymentService,
  paymentPurposes,
  paymentStatuses,
  type PaymentRecord,
  type PaymentFilters,
  type PaymentStatistics,
  type PaymentPurpose,
  type PaymentStatus,
} from "../../../services/payment.service";
import DynamicBreadcrumb from "../../common/DynamicBreadcrumb";
import { DynamicTable } from "../../common/DynamicTable";

const statusStyle = {
  COMPLETED: { icon: "pi-check-circle", accent: "bg-emerald-100 text-emerald-800" },
  PENDING: { icon: "pi-clock", accent: "bg-amber-100 text-amber-800" },
  CANCELLED: { icon: "pi-times-circle", accent: "bg-rose-100 text-rose-800" },
} as const;

const statusSeverity = { PENDING: "warning", COMPLETED: "success", CANCELLED: "danger" } as const;

export default function PaymentList() {
  const { t, i18n } = useTranslation();
  const { showError } = useToast();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [listFailed, setListFailed] = useState(false);
  const [page, setPage] = useState({ first: 0, rows: 10 });
  const [total, setTotal] = useState(0);
  const [draftFilters, setDraftFilters] = useState<PaymentFilters>({});
  const [filters, setFilters] = useState<PaymentFilters>({});
  const [statistics, setStatistics] = useState<PaymentStatistics | null>(null);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [revision, setRevision] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PaymentRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setListFailed(false);

    void handleApi(
      () => PaymentService.list({ page: page.first / page.rows, size: page.rows, ...filters }),
      () => {},
      (summary, message) => { if (current) showError(summary, message); },
      t,
    ).then((response) => {
      if (!current) return;
      setPayments(response?.data.data ?? []);
      setTotal(response?.data.totalElements ?? 0);
      setListFailed(!response);
      setLoading(false);
    });

    return () => { current = false; };
  }, [page, filters, revision, showError, t]);

  useEffect(() => {
    let current = true;
    setStatisticsLoading(true);
    void handleApi(
      () => PaymentService.statistics(filters),
      () => {},
      () => {},
      t,
    ).then((response) => {
      if (!current) return;
      setStatistics(response?.data.data ?? null);
      setStatisticsLoading(false);
    });
    return () => { current = false; };
  }, [filters, revision, t]);

  useEffect(() => {
    if (selectedId === null) return;
    let current = true;
    setDetailLoading(true);

    void handleApi(
      () => PaymentService.detail(selectedId),
      () => {},
      (summary, message) => { if (current) showError(summary, message); },
      t,
    ).then((response) => {
      if (!current) return;
      setDetail(response?.data.data ?? null);
      setDetailLoading(false);
    });

    return () => { current = false; };
  }, [selectedId, showError, t]);

  const firstPage = () => setPage((previous) => ({ ...previous, first: 0 }));
  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatisticsLoading(true);
    setFilters({ ...draftFilters, query: draftFilters.query?.trim() });
    firstPage();
  };

  const clearFilters = () => {
    setDraftFilters({});
    setStatisticsLoading(true);
    setFilters({});
    firstPage();
  };

  const downloadStatistics = async () => {
    if (!statistics || statisticsLoading || exporting) return;
    setExporting(true);
    try {
      const { exportPaymentStatistics } = await import("./exportPaymentStatistics");
      await exportPaymentStatistics(statistics, filters, t, i18n.language);
    } catch {
      showError(t("common.error"), t("payments.exportFailed"));
    } finally {
      setExporting(false);
    }
  };

  const openDetails = (id: number) => {
    setDetail(null);
    setDetailLoading(true);
    setSelectedId(id);
  };

  const missing = t("common.notSpecified");
  const language = i18n.language.split("-")[0];
  const locale = language === "dr" ? "fa-AF" : language === "ps" ? "ps-AF" : i18n.language;
  const formatDate = (value?: string) => {
    if (!value) return missing;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? missing : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
  };
  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: "currency", currency: "AFN", currencyDisplay: "code",
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const amountFormatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const currencyLabel = t("payments.currencyAfghani");
  const formatAmount = (value: PaymentRecord["paymentAmount"]) =>
    value == null ? missing : language === "dr" || language === "ps"
      ? <span dir="rtl"><bdi>{amountFormatter.format(Number(value))}</bdi>{" "}{currencyLabel}</span>
      : currencyFormatter.formatToParts(Number(value))
        .map((part) => part.type === "currency" ? currencyLabel : part.value).join("");
  const companyName = (record: PaymentRecord) =>
    (language === "dr" ? record.companyNameDr : language === "ps" ? record.companyNamePs : record.companyNameEn)
    || record.companyNameEn || record.companyNameDr || record.companyNamePs || missing;
  const purposeLabel = (value?: PaymentPurpose) => value ? t(`payments.purposes.${value}`) : missing;
  const statusLabel = (value?: PaymentStatus) => value ? t(`payments.statuses.${value}`) : missing;
  const paymentStatus = (record: PaymentRecord) => record.paymentStatus
    ? <Tag value={statusLabel(record.paymentStatus)} severity={statusSeverity[record.paymentStatus]} />
    : missing;

  const columns = [
    { field: "transactionId", header: t("payments.transactionId"), body: (record: PaymentRecord) => <bdi>{record.transactionId || missing}</bdi> },
    { field: "requestTrackingNumber", header: t("certificationRequest.labels.trackingNumber"), body: (record: PaymentRecord) => <bdi>{record.requestTrackingNumber || missing}</bdi> },
    { header: t("company.labels.companyName"), body: companyName },
    { field: "paymentPurpose", header: t("payments.purpose"), body: (record: PaymentRecord) => purposeLabel(record.paymentPurpose) },
    { field: "paymentStatus", header: t("payments.status"), body: paymentStatus },
    { field: "paymentAmount", header: t("payments.amount"), body: (record: PaymentRecord) => formatAmount(record.paymentAmount) },
    { field: "paymentDate", header: t("payments.date"), body: (record: PaymentRecord) => formatDate(record.paymentDate) },
    {
      header: t("common.action"),
      body: (record: PaymentRecord) => (
        <Button icon="pi pi-eye" label={t("payments.viewMore")} text onClick={() => openDetails(record.id)} />
      ),
    },
  ];

  const count = new Intl.NumberFormat(locale);
  const missingAmountCount = statistics?.statuses.reduce((sum, item) => sum + item.missingAmountCount, 0) ?? 0;
  const cards = statistics ? [
    {
      label: t("payments.totalRecords"), value: count.format(statistics.paymentCount),
      icon: "pi-list", accent: "bg-blue-100 text-blue-800", caption: t("payments.matchingFilters"),
    },
    ...(["COMPLETED", "PENDING", "CANCELLED"] as const).map((value) => {
      const item = statistics.statuses.find((entry) => entry.status === value);
      const completed = value === "COMPLETED";
      return {
        label: t(completed ? "payments.amountPaid" : value === "PENDING" ? "payments.pendingAmount" : "payments.cancelledAmount"),
        value: formatAmount(completed ? statistics.paidAmount : item?.amount ?? 0),
        caption: t("payments.statusRecordCount", { status: statusLabel(value), count: item?.count ?? 0, formattedCount: count.format(item?.count ?? 0) }),
        ...statusStyle[value],
      };
    }),
  ] : [];
  const hasFilters = Boolean(draftFilters.query || draftFilters.purpose || draftFilters.status || filters.query || filters.purpose || filters.status);

  const header = (
    <div className="mx-auto mb-4 max-w-8xl space-y-4 px-5 text-start">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t("payments.title")}</h2>
            <p className="mt-1 text-sm text-slate-600">{t("payments.description")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon="pi pi-refresh" label={t("common.refresh")} outlined severity="secondary"
              disabled={loading || statisticsLoading} onClick={() => { setStatisticsLoading(true); setRevision((value) => value + 1); }} />
            <Button icon="pi pi-file-excel" label={t("payments.downloadStatistics")} severity="success"
              loading={exporting} disabled={!statistics || statisticsLoading} onClick={downloadStatistics} />
          </div>
        </div>
        <form onSubmit={applyFilters} className="mt-5 grid min-w-0 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto] xl:items-end">
          <div className="min-w-0 sm:col-span-2 xl:col-span-1">
            <label htmlFor="payment-reference" className="mb-1.5 block text-sm font-semibold text-slate-700">{t("payments.reference")}</label>
            <InputText id="payment-reference" value={draftFilters.query ?? ""} className="w-full"
              placeholder={t("payments.searchHint")} onChange={(event) => setDraftFilters((previous) => ({ ...previous, query: event.target.value }))} />
          </div>
          <div className="min-w-0">
            <label htmlFor="payment-purpose" className="mb-1.5 block text-sm font-semibold text-slate-700">{t("payments.purpose")}</label>
            <Dropdown inputId="payment-purpose" className="w-full" value={draftFilters.purpose} placeholder={t("payments.allPurposes")} showClear
              options={paymentPurposes.map((value) => ({ value, label: purposeLabel(value) }))}
              onChange={(event) => setDraftFilters((previous) => ({ ...previous, purpose: event.value ?? undefined }))} />
          </div>
          <div className="min-w-0">
            <label htmlFor="payment-status" className="mb-1.5 block text-sm font-semibold text-slate-700">{t("payments.status")}</label>
            <Dropdown inputId="payment-status" className="w-full" value={draftFilters.status} placeholder={t("payments.allStatuses")} showClear
              options={paymentStatuses.map((value) => ({ value, label: statusLabel(value) }))}
              onChange={(event) => setDraftFilters((previous) => ({ ...previous, status: event.value ?? undefined }))} />
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-1">
            <Button type="submit" icon="pi pi-filter" label={t("payments.applyFilters")} className="grow xl:grow-0" />
            <Button type="button" label={t("payments.resetFilters")} text severity="secondary" disabled={!hasFilters} onClick={clearFilters} />
          </div>
        </form>
      </section>
      <section aria-label={t("payments.statistics")} aria-busy={statisticsLoading} aria-live="polite">
        {statisticsLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" role="status">
            <span className="sr-only">{t("common.loading")}</span>
            {[0, 1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100 motion-reduce:animate-none" />)}
          </div>
        ) : statistics ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
                <div key={card.label} className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className={"flex size-10 shrink-0 items-center justify-center rounded-lg " + card.accent}>
                    <i className={"pi " + card.icon} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-600">{card.label}</p>
                    <p className="mt-1 break-words text-2xl font-bold tabular-nums text-slate-900"><span dir={language === "dr" || language === "ps" ? "rtl" : "ltr"}>{card.value}</span></p>
                    <p className="mt-1 text-xs text-slate-600">{card.caption}</p>
                  </div>
                </div>
              ))}
            </div>
            {missingAmountCount > 0 && (
              <p className="mt-2 px-1 text-sm text-slate-600">{t("payments.missingAmountNote", { formattedCount: count.format(missingAmountCount) })}</p>
            )}
          </>
        ) : <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{t("payments.statisticsFailed")}</p>}
      </section>
    </div>
  );

  const detailFields = detail ? [
    [t("payments.transactionId"), <bdi>{detail.transactionId || missing}</bdi>],
    [t("company.labels.companyName"), companyName(detail)],
    [t("certificationRequest.labels.trackingNumber"), <bdi>{detail.requestTrackingNumber || missing}</bdi>],
    [t("payments.requestId"), detail.certificationRequestId ?? missing],
    [t("payments.purpose"), purposeLabel(detail.paymentPurpose)],
    [t("payments.status"), paymentStatus(detail)],
    [t("payments.amount"), formatAmount(detail.paymentAmount)],
    [t("payments.date"), formatDate(detail.paymentDate)],
    [t("certificationRequest.labels.certificationScope"), detail.certificationScope ? t(`certification.scopeOptions.${detail.certificationScope}`) : missing],
    [t("certificationRequest.labels.certificationType"), detail.certificationType ? t(`certificationRequest.certificationTypeOptions.${detail.certificationType}`) : missing],
    [t("certificationRequest.labels.requestType"), detail.requestType ? t(`certificationRequest.typeOptions.${detail.requestType}`) : missing],
    [t("payments.requestStatus"), detail.requestStatus ? t(`certificationRequest.statusOptions.${detail.requestStatus}`) : missing],
  ] : [];
  const attachments = detail?.attachments?.filter((attachment) => attachment.file) ?? [];

  return (
    <>
      <DynamicBreadcrumb items={[{ label: t("payments.title"), url: "" }]} size="pl-5 pr-5 max-w-8xl mx-auto mt-3" />
      {header}
      <DynamicTable title={t("payments.title")} columns={columns} value={payments} loading={loading}
        first={page.first} rows={page.rows} totalRecords={total}
        onPage={(event) => setPage({ first: event.first, rows: event.rows })}
        emptyMessage={t(listFailed ? "payments.listFailed" : "payments.empty")}
        currentPageReportTemplate={t("payments.pageReport")} />
      <Dialog header={t("payments.details")} visible={selectedId !== null} onHide={() => setSelectedId(null)}
        modal draggable={false} resizable={false} className="w-[calc(100vw-2rem)] max-w-3xl">
        {detailLoading ? <p className="py-6 text-center" role="status">{t("common.loading")}</p> : detail ? (
          <div className="space-y-5 text-start">
            <dl className="grid gap-3 sm:grid-cols-2">
              {detailFields.map(([label, value]) => (
                <div key={String(label)} className="rounded-lg bg-slate-50 px-4 py-3">
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="mt-1 break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <section>
              <h3 className="mb-2 font-semibold">{t("payments.attachments")}</h3>
              {attachments.length === 0 ? <p className="text-sm text-slate-600">{t("payments.noAttachments")}</p> : (
                <ul className="space-y-2">
                  {attachments.map((attachment) => (
                    <li key={attachment.id}>
                      <a href={toApiUrl(attachment.file)} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 break-all rounded-lg border border-slate-200 p-3 text-blue-700 hover:bg-blue-50">
                        <i className="pi pi-file" aria-hidden="true" />
                        {attachment.attachmentName || t("payments.openAttachment")}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : <p className="py-6 text-center">{t("payments.detailFailed")}</p>}
      </Dialog>
    </>
  );
}
