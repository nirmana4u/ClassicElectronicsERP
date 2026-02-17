import api from './api';

const BASE = '/suppliers';

const supplierService = {
  /** GET /api/suppliers?activeOnly=false|true */
  getAll: (activeOnly = false) =>
    api.get(BASE, { params: { activeOnly } }).then((r) => r.data),

  /** GET /api/suppliers/by-code/{supplierCode}?itemsActiveOnly=false */
  getByCode: (supplierCode, itemsActiveOnly = false) =>
    api
      .get(`${BASE}/by-code/${encodeURIComponent(supplierCode)}`, {
        params: { itemsActiveOnly },
      })
      .then((r) => r.data),

  /** POST /api/suppliers */
  create: (dto) => api.post(BASE, dto).then((r) => r.data),

  /** PUT /api/suppliers/by-code/{supplierCode} */
  updateByCode: (supplierCode, dto) =>
    api.put(`${BASE}/by-code/${encodeURIComponent(supplierCode)}`, dto).then((r) => r.data),

  /** PUT /api/suppliers/by-code/{supplierCode}/items */
  replaceItems: (supplierCode, dto) =>
    api
      .put(`${BASE}/by-code/${encodeURIComponent(supplierCode)}/items`, dto)
      .then((r) => r.data),

  /** PATCH /api/suppliers/by-code/{supplierCode}/status */
  setStatus: (supplierCode, isActive, modifyBy) =>
    api
      .patch(`${BASE}/by-code/${encodeURIComponent(supplierCode)}/status`, {
        isActive,
        modifyBy,
      })
      .then((r) => r.data),
};

export default supplierService;
