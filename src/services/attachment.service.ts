import httpClient from "../api/httpClient";

const BASE_URL = "/attachment";

export const AttachmentService = {
  getAll() {
    return httpClient.get(`${BASE_URL}/all`);
  },

  getPaginatedAttachments(params: any) {
    return httpClient.get(`${BASE_URL}/paginated-attachments`, { params });
  },

  getById(id: number) {
    return httpClient.get(`${BASE_URL}/${id}`);
  },

  getByReferenceType(referenceType: string) {
    return httpClient.get(`${BASE_URL}/by-reference-type/${referenceType}`);
  },

  getAllByReferenceType(referenceType: string) {
    return httpClient.get(`${BASE_URL}/by-reference-type/${referenceType}`);
  },

  getByReference(referenceId: number, referenceType: string) {
    return httpClient.get(
      `${BASE_URL}/reference/${referenceType}/${referenceId}`,
    );
  },

  create(
    file: File,
    attachmentName: string,
    referenceId: number,
    referenceType: string,
    categoryId?: number | null,
  ) {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("attachmentName", attachmentName);
    formData.append("referenceId", referenceId.toString());
    formData.append("referenceType", referenceType);
    if (categoryId) formData.append("categoryId", categoryId.toString());

    return httpClient.post(BASE_URL, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  update(
    id: number,
    file: File | null,
    attachmentName: string,
    companyId: number,
    categoryId?: number | null,
  ) {
    const formData = new FormData();

    if (file) {
      formData.append("file", file);
    }

    formData.append("attachmentName", attachmentName);
    formData.append("companyId", companyId.toString());
    if (categoryId) formData.append("categoryId", categoryId.toString());

    return httpClient.put(`${BASE_URL}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  deleteCompanyDocument(requestId: number, id: number) {
    return httpClient.delete(`${BASE_URL}/staff-edit/${requestId}/company-document/${id}`);
  },

  deleteRequestAttachment(requestId: number, id: number) {
    return httpClient.delete(`${BASE_URL}/request/${requestId}/${id}`);
  },

  delete(id: number) {
    return httpClient.delete(`${BASE_URL}/${id}`);
  },
};

export default AttachmentService;
