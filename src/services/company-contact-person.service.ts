import httpClient from "../api/httpClient";

const BASE_URL = "/companycontactperson";

export interface CompanyContactPerson {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber?: string;
  position: string;
  active: boolean;
  addresses?: Array<{
    id?: number;
    district?: {
      id: number;
      districtName?: string;
      province?: {
        id: number;
        provinceName?: string;
        country?: { id: number; countryName?: string };
      };
    };
    details?: string;
    addressType?: string;
  }>;
}

const managedPath = (companyId: number) => `${BASE_URL}/staff/company/${companyId}`;

export const CompanyContactPersonService = {
  listManaged(companyId: number) {
    return httpClient.get<CompanyContactPerson[]>(managedPath(companyId));
  },
  createManaged(companyId: number, data: unknown) {
    return httpClient.post(managedPath(companyId), data);
  },
  updateManaged(companyId: number, id: number, data: unknown) {
    return httpClient.put(`${managedPath(companyId)}/${id}`, data);
  },
  activateManaged(companyId: number, id: number) {
    return httpClient.patch(`${managedPath(companyId)}/${id}/active`);
  },
  deleteManaged(companyId: number, id: number) {
    return httpClient.delete(`${managedPath(companyId)}/${id}`);
  },
  // Get all contact persons
  getAll() {
    return httpClient.get(`${BASE_URL}/all`, {
      headers: { skipAuth: true },
    });
  },

  // Get paginated contact persons
  getPaginated(params: any) {
    return httpClient.get(`${BASE_URL}/getAll`, {
      params,
      headers: { skipAuth: true },
    });
  },

  // Create a new contact person
  create(data: any, companyId: number) {
    return httpClient.post(`${BASE_URL}`, data, {
      headers: { skipAuth: true },
      params: {
        companyId,
      }
    });
  },

  // Get a contact person by id
  getById(id: number | string) {
    return httpClient.get(`${BASE_URL}/${id}`, {
      headers: { skipAuth: true },
    });
  },

  // Get active contact person by company id
  getActiveCompanyContactPersonByCompanyId(companyId: number | string) {
    return httpClient.get(`${BASE_URL}/company/${companyId}/active`, {
      headers: { skipAuth: true },
    });
  },

  // Update a contact person
  update(id: number | string, data: any) {
    return httpClient.put(`${BASE_URL}/${id}`, data, {
      headers: { skipAuth: true },
    });
  },

  // Delete a contact person
  delete(id: number | string) {
    return httpClient.delete(`${BASE_URL}/${id}`, {
      headers: { skipAuth: true },
    });
  },
};

export default CompanyContactPersonService;
