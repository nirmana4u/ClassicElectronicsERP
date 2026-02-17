import api from './api';

const BASE = '/skus';

const skuService = {
  /** GET /api/skus?activeOnly=false|true */
  getAll: (activeOnly = false) =>
    api.get(BASE, { params: { activeOnly } }).then((r) => r.data),

  /** GET /api/skus/by-code/{skuCode} */
  getByCode: (skuCode) =>
    api.get(`${BASE}/by-code/${encodeURIComponent(skuCode)}`).then((r) => r.data),

  /** POST /api/skus */
  create: (dto) =>
    api.post(BASE, dto).then((r) => r.data),

  /** PUT /api/skus/by-code/{skuCode} */
  updateByCode: (skuCode, dto) =>
    api.put(`${BASE}/by-code/${encodeURIComponent(skuCode)}`, dto).then((r) => r.data),

  /** PATCH /api/skus/by-code/{skuCode}/status */
  setStatus: (skuCode, isActive, modifyBy) =>
    api
      .patch(`${BASE}/by-code/${encodeURIComponent(skuCode)}/status`, { isActive, modifyBy })
      .then((r) => r.data),
};

export default skuService;
