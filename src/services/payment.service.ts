import httpClient from "../api/httpClient";

export const paymentPurposes = ["CERTIFICATION", "CONTRACT", "INSPECTION"] as const;
export const paymentStatuses = ["PENDING", "COMPLETED", "CANCELLED"] as const;

export type PaymentPurpose = (typeof paymentPurposes)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];

export interface PaymentFilters {
  query?: string;
  purpose?: PaymentPurpose;
  status?: PaymentStatus;
}

export interface PaymentStatistics {
  paymentCount: number;
  paidAmount: number;
  statuses: { status: PaymentStatus; count: number; missingAmountCount: number; amount: number }[];
}

export interface PaymentRecord {
  id: number;
  paymentPurpose?: PaymentPurpose;
  paymentStatus?: PaymentStatus;
  transactionId?: string;
  paymentDate?: string;
  paymentAmount?: number | string | null;
  certificationRequestId?: number;
  requestTrackingNumber?: string;
  requestStatus?: string;
  certificationScope?: string;
  certificationType?: string;
  requestType?: string;
  companyNameEn?: string;
  companyNameDr?: string;
  companyNamePs?: string;
  attachments?: { id: number; attachmentName?: string; file?: string }[];
}

const ledgerPath = "/payments/ledger";

export const PaymentService = {
  list(params: PaymentFilters & { page: number; size: number }) {
    return httpClient.get<{ data: PaymentRecord[]; totalElements: number }>(ledgerPath, {
      params,
    });
  },

  statistics(params: PaymentFilters) {
    return httpClient.get<{ data: PaymentStatistics }>(ledgerPath + "/statistics", { params });
  },

  detail(id: number) {
    return httpClient.get<{ data: PaymentRecord }>(`${ledgerPath}/${id}`);
  },
};
