import httpClient from "../api/httpClient";

export const paymentPriceOptions = {
  certificationScope: ["NATIONAL", "INTERNATIONAL"],
  certificationType: [
    "STANDARD_MARK_CERTIFICATION",
    "PRODUCT_QUALITY",
    "MANAGEMENT_SYSTEM_QUALITY",
    "SERVICE_QUALITY",
  ],
  requestType: ["NEW", "RENEWAL"],
} as const;

export const paymentPriceLabels = {
  certificationScope: "certification.scopeOptions",
  certificationType: "certificationRequest.certificationTypeOptions",
  requestType: "certificationRequest.typeOptions",
} as const;

type PaymentPriceSelection = {
  [Field in keyof typeof paymentPriceOptions]: (typeof paymentPriceOptions)[Field][number];
};

export type PaymentPriceDocumentType = PaymentPriceSelection["certificationType"];
type PaymentPriceSettings = Omit<PaymentPriceSelection, "certificationType"> & { price: number; active: boolean };
type PaymentPriceInput = PaymentPriceSettings & {
  certificationType: PaymentPriceDocumentType | "DOMESTIC_QUALITY_CERTIFICATION" | "INTERNATIONAL_QUALITY_CERTIFICATION";
};

const BASE_URL = "/payment-prices";

const PaymentPriceService = {
  getAll(params?: any) {
    return httpClient.get(BASE_URL, { params });
  },
  getById(id: number) {
    return httpClient.get(`${BASE_URL}/${id}`);
  },

  create(data: PaymentPriceSettings & { certificationTypes: PaymentPriceDocumentType[] }) {
    return httpClient.post(`${BASE_URL}/batch`, data);
  },
  update(id: number, data: PaymentPriceInput) {
    return httpClient.put(`${BASE_URL}/${id}`, data);
  },
  delete(id: number) {
    return httpClient.delete(`${BASE_URL}/${id}`);
  },
};

export default PaymentPriceService;
