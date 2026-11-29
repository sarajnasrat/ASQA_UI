import React, { useEffect, useState } from "react";
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { InputSwitch } from "primereact/inputswitch";
import { useTranslation } from "react-i18next";
import { handleApi } from "../../../hooks/handleApi";
import { useToast } from "../../../hooks/ToastContext";
import PaymentPriceService, { paymentPriceLabels, paymentPriceOptions } from "../../../services/paymentPrice.service";

import type { PaymentPriceDocumentType } from "../../../services/paymentPrice.service";

interface Props { visible: boolean; paymentPriceId: number | null; onClose: () => void; onSuccess: () => void; }
const emptyForm = {
  price: null as number | null,
  isActive: true,
  certificationScope: null as (typeof paymentPriceOptions.certificationScope)[number] | null,
  certificationTypes: [] as PaymentPriceDocumentType[],
  requestType: null as (typeof paymentPriceOptions.requestType)[number] | null,
};

const selectionFields = [
  { field: "certificationScope", requiredKey: "scopeRequired" },
  { field: "requestType", requiredKey: "requestTypeRequired" },
] as const;

const PaymentPriceFormDialog: React.FC<Props> = ({ visible, paymentPriceId, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const { showSuccess, showError } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(paymentPriceId);

  useEffect(() => {
    if (!visible) return;
    if (!paymentPriceId) { setForm(emptyForm); return; }
    setLoading(true);
    handleApi(() => PaymentPriceService.getById(paymentPriceId), () => {}, showError, t)
      .then((response: any) => {
        const data = response?.data?.data || response?.data;
        if (data) setForm({
          price: Number(data.price),
          isActive: Boolean(data.active ?? data.isActive),
          certificationScope: data.certificationScope ?? null,
          certificationTypes: data.certificationType ? [data.certificationType] : [],
          requestType: data.requestType ?? null,
        });
      }).finally(() => setLoading(false));
  }, [visible, paymentPriceId, showError, t]);

  const submit = async () => {
    const { certificationScope, certificationTypes, requestType, price, isActive } = form;
    const missingSelection = selectionFields.find(({ field }) => !form[field]);
    if (!certificationScope || !requestType) {
      showError(t("common.error"), t(`paymentPrice.validation.${missingSelection?.requiredKey}`));
      return;
    }
    if (certificationTypes.length === 0) {
      showError(t("common.error"), t("paymentPrice.validation.certificationTypeRequired"));
      return;
    }
    if (price === null || price <= 0) {
      showError(t("common.error"), t("paymentPrice.validation.priceRequired"));
      return;
    }
    setSaving(true);
    const settings = { certificationScope, requestType, price, active: isActive };
    const response = await handleApi(
      () => paymentPriceId
        ? PaymentPriceService.update(paymentPriceId, { ...settings, certificationType: certificationTypes[0] })
        : PaymentPriceService.create({ ...settings, certificationTypes }),
      () => showSuccess(t("common.success"), t(isEdit ? "paymentPrice.updateSuccess" : "paymentPrice.batchCreated")),
      showError, t,
    );
    setSaving(false);
    if (response) onSuccess();
  };

  const documentTypes = [...paymentPriceOptions.certificationType];
  const currentType = form.certificationTypes[0];
  if (isEdit && currentType && !documentTypes.includes(currentType)) {
    documentTypes.push(currentType);
  }
  const documentTypeOptions = documentTypes.map((value) => ({
    value,
    label: t(`${paymentPriceLabels.certificationType}.${value}`),
  }));

  return <Dialog visible={visible} onHide={onClose} header={t(isEdit ? "paymentPrice.editTitle" : "paymentPrice.createTitle")} style={{ width: "95vw", maxWidth: "600px" }} modal draggable={false} resizable={false}>
    {loading ? <div className="py-8 text-center text-gray-500">{t("common.loading")}</div> : <div className="space-y-5">
      {selectionFields.map(({ field }) => (
        <div key={field}>
          <label htmlFor={`payment-price-${field}`} className="mb-2 block text-sm font-medium">
            {t(`certificationRequest.labels.${field}`)} <span className="text-red-500">*</span>
          </label>
          <Dropdown
            inputId={`payment-price-${field}`}
            value={form[field]}
            options={paymentPriceOptions[field].map((value) => ({
              value,
              label: t(`${paymentPriceLabels[field]}.${value}`),
            }))}
            onChange={(event) => setForm((previous) => ({ ...previous, [field]: event.value }))}
            placeholder={t("paymentPrice.selectOption")}
            disabled={saving}
            className="w-full"
          />
        </div>
      ))}
      <div>
        <label htmlFor="payment-price-document-types" className="mb-2 block text-sm font-medium">
          {t("paymentPrice.documentType")} <span className="text-red-500">*</span>
        </label>
        {isEdit ? (
          <Dropdown
            inputId="payment-price-document-types"
            value={currentType ?? null}
            options={documentTypeOptions}
            onChange={(event) => setForm((previous) => ({ ...previous, certificationTypes: event.value ? [event.value] : [] }))}
            placeholder={t("paymentPrice.selectOption")}
            disabled={saving}
            className="w-full"
          />
        ) : (
          <MultiSelect
            inputId="payment-price-document-types"
            value={form.certificationTypes}
            options={documentTypeOptions}
            onChange={(event) => setForm((previous) => ({ ...previous, certificationTypes: event.value }))}
            placeholder={t("paymentPrice.selectDocumentTypes")}
            display="chip"
            maxSelectedLabels={4}
            disabled={saving}
            className="w-full"
          />
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">{t("paymentPrice.price")} <span className="text-red-500">*</span></label>
        <InputNumber value={form.price} onValueChange={(e) => setForm((p) => ({ ...p, price: e.value ?? null }))} mode="decimal" min={0.01} minFractionDigits={0} maxFractionDigits={2} className="w-full" inputClassName="w-full" />
      </div>
      <div className="flex items-center gap-3"><InputSwitch checked={form.isActive} onChange={(e) => setForm((p) => ({ ...p, isActive: Boolean(e.value) }))} /><span className="text-sm font-medium">{t("paymentPrice.active")}</span></div>
      <div className="flex justify-end gap-2 pt-2 border-t border-gray-200"><Button label={t("common.cancel")} outlined onClick={onClose} disabled={saving} /><Button label={t(isEdit ? "common.update" : "common.save")} onClick={submit} loading={saving} /></div>
    </div>}
  </Dialog>;
};
export default PaymentPriceFormDialog;
