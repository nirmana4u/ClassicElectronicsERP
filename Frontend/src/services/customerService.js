import api from './api';

const BASE = '/customers';

const customerService = {
  /** GET /api/customers — list all customers */
  getAll: (activeOnly = false) =>
    api.get(BASE, { params: { activeOnly } }).then((r) => r.data),

  /** GET /api/customers/by-code/{customerCode} — get customer by code */
  getByCode: (customerCode) =>
    api.get(`${BASE}/by-code/${encodeURIComponent(customerCode)}`).then((r) => r.data),

  /** POST /api/customers — create a new customer */
  create: (dto) => api.post(BASE, dto).then((r) => r.data),

  /** PUT /api/customers/by-code/{customerCode} — update a customer */
  updateByCode: (customerCode, dto) =>
    api.put(`${BASE}/by-code/${encodeURIComponent(customerCode)}`, dto).then((r) => r.data),

  /** PATCH /api/customers/by-code/{customerCode}/status — toggle active/inactive */
  setStatus: (customerCode, isActive, modifyBy) =>
    api
      .patch(`${BASE}/by-code/${encodeURIComponent(customerCode)}/status`, { isActive, modifyBy })
      .then((r) => r.data),
};

export default customerService;
