import type { ReactNode } from "react";

export interface Attachment {
  id: number;
  attachmentName: string;
  file: string;
  fileType: string;
  fileSize: number;
  attachmentReferenceType: string;
}

export interface Category {
  id: number;
  categoryName: string;
  categoryType: string | null;
}

export interface Address {
  id: number;
  details: string;
  addressType: string;
  district: {
    id: number;
    districtName: string;
    province: {
      id: number;
      provinceName: string;
      country: {
        id: number;
        countryName: string;
        countryCode: string;
      };
    };
  };
}

export interface ContactPerson {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  position: string;
  companyId: number | null;
  companyName: string | null;
  addresses: Address[];
}

export interface Company {
  id: number;
  companyNameEN: string;
  companyNameDR: string;
  companyNamePS: string;
  email: string;
  phoneNumber: string;
  address: string;
  mainBranchAddress?: string;
  logoUrl: string;
  activityPlace: string;
  activityType?: string;
  jawazNumber: string;
  companyOwnerNameDr: string;
  jawazExpiryDate: string;
  jawazIssueDate: string;
  tinNumber: string;
  bussinessLogoUrl: string;
  aboutCompanyEn: string;
  aboutCompanyDr: string;
  aboutCompanyPs: string;
  websiteUrl: string;
  establishYear: string;
  companyOwnerNameEn: string;
  attachments?: Attachment[];
  categories: Category[];
  active: boolean;
  companyType: string;
  contactPerson?: ContactPerson;
}

export interface Tracker {
  id: number;
  status: string;
  changedBy: string | null;
  changedAt: string;
  attachments: string | null;
}

export interface CertificationRequest {
  id: number;
  requestType: string;
  requestStatus: string;
  standardRequired?: boolean;
  certificationType: string;
  serialNumber: string;
  trackingNumber: string;
  createdDate: string;
  startDate: string;
  endDate: string;
  attachments: Attachment[];
  attachmentCount?: number;
  company: Company;
  contactPerson?: ContactPerson;
  deadline?: string;
  trackers?: Tracker[];
  isPrint?: boolean;
  isScanned?: boolean;
  paymentAmount?: number | string;
  certificationPaymentAmount?: number | string | null;
  transactionId?: string;
  paymentDate?: string;
  paymentReceiptUrl?: string;
  certificationScope?: string;
  receiptFilePath?: string;
}

export interface StatusConfig {
  color: string;
  bgColor: string;
  icon: ReactNode;
  label: string;
}

export interface CertificationContract {
  id: number;
  certificationRequestId: number;
  contractNumber: string;
  startDate: string;
  endDate: string;
  contractStatus: "PENDING" | "COMPLETED" | "EXPIRED" | "CANCELLED";
  attachmentId?: number;
  attachmentName?: string;
  file?: string;
  completedAt?: string;
  remarks?: string;
}

export interface RollbackOption {
  label: string;
  value: string;
}
