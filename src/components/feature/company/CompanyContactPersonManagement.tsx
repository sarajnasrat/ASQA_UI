import { useCallback, useEffect, useState } from "react";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import type { MenuItem } from "primereact/menuitem";
import { Navigate, useParams } from "react-router-dom";
import { Tag } from "primereact/tag";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../context/AuthContext";
import { handleApi } from "../../../hooks/handleApi";
import { useToast } from "../../../hooks/ToastContext";
import CompanyContactPersonService, { type CompanyContactPerson } from "../../../services/company-contact-person.service";
import CompanyService from "../../../services/company.service";
import DynamicBreadcrumb from "../../common/DynamicBreadcrumb";
import { DynamicTable } from "../../common/DynamicTable";
import ExcelExport from "../../common/ExcelExport";
import CompanyActionMenu from "./CompanyActionMenu";
import ContactPersonForm from "../website/pages/ContactPersonForm";

const companyListPath = "/company/under-review";

export default function CompanyContactPersonManagement() {
  const companyId = Number(useParams().companyId);
  if (!Number.isSafeInteger(companyId) || companyId < 1) {
    return <Navigate to={companyListPath} replace />;
  }
  return <CompanyContactsPage key={companyId} companyId={companyId} />;
}

function CompanyContactsPage({ companyId }: { companyId: number }) {
  const { t, i18n } = useTranslation();
  const { hasPermission } = useAuth();
  const { showError, showSuccess } = useToast();
  const canEdit = hasPermission("UPDATE_COMPANY");
  const [contacts, setContacts] = useState<CompanyContactPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [selection, setSelection] = useState<{ contact: CompanyContactPerson; mode: "view" | "edit" } | { mode: "create" }>();
  const [company, setCompany] = useState<{ companyNameEN?: string; companyNameDR?: string; companyNamePS?: string }>();
  const title = t("contactPerson.management.title");
  const companyLabel = (
    i18n.language === "dr" ? company?.companyNameDR :
      i18n.language === "ps" ? company?.companyNamePS : company?.companyNameEN
  ) || company?.companyNameEN || company?.companyNameDR || company?.companyNamePS;
  const breadcrumb = [
    { label: t("company.classification.statusOptions.UNREVIEWED"), url: companyListPath },
    { label: title },
  ];

  useEffect(() => {
    let current = true;
    void CompanyService.getCompanyById(companyId).then((response) => {
      if (current) setCompany(response.data?.data ?? response.data);
    }).catch(() => {});
    return () => { current = false; };
  }, [companyId]);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await handleApi(
      () => CompanyContactPersonService.listManaged(companyId), () => {}, showError, t,
    );
    setFailed(!response);
    if (response) {
      setContacts(response.data);
      setFirst(0);
    }
    setLoading(false);
  }, [companyId, showError, t]);

  useEffect(() => { void load(); }, [load]);

  const mutate = async (contact: CompanyContactPerson, action: "activate" | "delete") => {
    setBusy(true);
    try {
      const response = await handleApi(
        () => action === "activate"
          ? CompanyContactPersonService.activateManaged(companyId, contact.id)
          : CompanyContactPersonService.deleteManaged(companyId, contact.id),
        showSuccess, showError, t,
      );
      if (response) {
        setFirst(0);
        await load();
      }
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = (contact: CompanyContactPerson) => confirmDialog({
    header: t("common.delete"),
    message: t("contactPerson.management.confirmDelete", { name: `${contact.firstName} ${contact.lastName}` }),
    icon: "pi pi-exclamation-triangle",
    acceptLabel: t("common.delete"),
    rejectLabel: t("common.cancel"),
    accept: () => void mutate(contact, "delete"),
  });

  const fields = (["firstName", "lastName", "position", "email", "phoneNumber"] as const);
  const status = (contact: CompanyContactPerson) =>
    <Tag value={t(contact.active ? "commitee.details.active" : "commitee.details.inactive")}
      severity={contact.active ? "success" : "secondary"} />;
  const visibleContacts = contacts.slice(first, first + rows);
  const exportRows = (items: CompanyContactPerson[]) => items.map((contact) => ({
    [t("contactPerson.firstName")]: contact.firstName,
    [t("contactPerson.lastName")]: contact.lastName,
    [t("contactPerson.position")]: contact.position,
    [t("contactPerson.email")]: contact.email,
    [t("contactPerson.phoneNumber")]: contact.phoneNumber,
    [t("common.status")]: t(contact.active ? "commitee.details.active" : "commitee.details.inactive"),
  }));
  const header = (
    <div className="mb-4 flex flex-col items-center justify-between gap-4 px-2 md:flex-row">
      <div className="text-start">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">{title}</h2>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 shadow-sm">
            {contacts.length} {t("common.total")}
          </span>
        </div>
        {companyLabel && <p className="mt-1 text-sm font-normal text-slate-600">{companyLabel}</p>}
      </div>
      <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
        {canEdit && <Button icon="pi pi-plus" label={t("contactPerson.management.create")}
          text raised severity="info" disabled={busy || loading} onClick={() => setSelection({ mode: "create" })} />}
        <Button icon="pi pi-sync" label={t("common.refresh")} text raised severity="info"
          loading={loading} disabled={busy} onClick={() => void load()} />
        {!loading && !failed && visibleContacts.length > 0 && (
          <ExcelExport data={exportRows(visibleContacts)} totalElements={contacts.length}
            fileName={`company-${companyId}-contact-persons`} sheetName="Contact Persons"
            fetchAllData={async () => exportRows(contacts)} />
        )}
      </div>
    </div>
  );
  const columns = [
    ...fields.map((field) => ({ field, header: t(`contactPerson.${field}`) })),
    { header: t("common.status"), body: status },
    {
      header: t("common.action"),
      body: (contact: CompanyContactPerson) => {
        const items: MenuItem[] = [{
          label: t("common.view"),
          icon: "pi pi-eye",
          command: () => setSelection({ contact, mode: "view" }),
        }];
        if (canEdit) {
          items.push({
            label: t("common.edit"),
            icon: "pi pi-pencil",
            command: () => setSelection({ contact, mode: "edit" }),
          });
          if (!contact.active) {
            items.push({
              label: t("contactPerson.management.activate"),
              icon: "pi pi-check",
              command: () => void mutate(contact, "activate"),
            });
          }
          items.push({
            label: t("common.delete"),
            icon: "pi pi-trash",
            disabled: contacts.length === 1,
            command: () => confirmDelete(contact),
          });
        }
        return <CompanyActionMenu items={items} label={t("common.action")} disabled={busy} />;
      },
    },
  ];

  return (
    <>
      <ConfirmDialog />
      <DynamicBreadcrumb items={breadcrumb} size="pl-5 pr-5 max-w-8xl mx-auto mt-3" />
      {selection?.mode === "create" || selection?.mode === "edit" ? (
        <div className="mx-5 my-4">
          <h1 className="mb-3 text-2xl font-semibold">
            {selection.mode === "create" ? t("contactPerson.management.create") : t("common.edit")}
          </h1>
          <ContactPersonForm key={selection.mode === "edit" ? selection.contact.id : "create"} companyId={companyId}
            managedCreate={selection.mode === "create"}
            managedContact={selection.mode === "edit" ? selection.contact : undefined}
            isExistingCompany isSubmitting={busy} setIsSubmitting={setBusy}
            onCancel={() => setSelection(undefined)}
            onSuccess={() => { setSelection(undefined); void load(); }} />
        </div>
      ) : selection?.mode === "view" ? (
        <div className="mx-5 rounded-xl bg-white p-5 space-y-4">
          <dl className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => <div key={field}><dt className="font-semibold">{t(`contactPerson.${field}`)}</dt>
              <dd>{selection.contact[field] || "—"}</dd></div>)}
            <div><dt className="font-semibold">{t("common.status")}</dt><dd>{status(selection.contact)}</dd></div>
          </dl>
          <h3 className="font-semibold">{t("contactPerson.addresses.title")}</h3>
          <ul className="space-y-2">
            {selection.contact.addresses?.map((address, index) => (
              <li className="rounded-lg border border-slate-200 p-3" key={address.id ?? index}>
                <dl className="grid gap-3 sm:grid-cols-3">
                  <div><dt>{t("contactPerson.addresses.country")}</dt>
                    <dd>{address.district?.province?.country?.countryName || "—"}</dd></div>
                  <div><dt>{t("contactPerson.addresses.province")}</dt>
                    <dd>{address.district?.province?.provinceName || "—"}</dd></div>
                  <div><dt>{t("contactPerson.addresses.district")}</dt>
                    <dd>{address.district?.districtName || "—"}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
          <Button label={t("common.back")} outlined onClick={() => setSelection(undefined)} />
        </div>
      ) : (
        <DynamicTable title={title} header={header} value={failed ? [] : visibleContacts} columns={columns}
          totalRecords={failed ? 0 : contacts.length} first={failed ? 0 : first} rows={rows} loading={loading}
          emptyMessage={t(failed ? "common.somethingWentWrong" : "contactPerson.management.empty")}
          onPage={(event) => { setFirst(event.first); setRows(event.rows); }} />
      )}
    </>
  );
}
