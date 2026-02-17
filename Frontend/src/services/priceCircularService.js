import api from './api';

const BASE = '/pricecirculars';

const priceCircularService = {
  /** GET /api/pricecirculars — list all circulars */
  getAll: () => api.get(BASE).then((r) => r.data),

  /** GET /api/pricecirculars/by-no/{circularNo} — full detail */
  getByNo: (circularNo) =>
    api.get(`${BASE}/by-no/${encodeURIComponent(circularNo)}`).then((r) => r.data),

  /** POST /api/pricecirculars — create new circular */
  create: (dto) => api.post(BASE, dto).then((r) => r.data),

  /** PUT /api/pricecirculars/by-no/{circularNo} — update pending circular */
  update: (circularNo, dto) =>
    api.put(`${BASE}/by-no/${encodeURIComponent(circularNo)}`, dto).then((r) => r.data),

  /** PUT /api/pricecirculars/by-no/{circularNo}/approve */
  approve: (circularNo, dto) =>
    api.put(`${BASE}/by-no/${encodeURIComponent(circularNo)}/approve`, dto).then((r) => r.data),

  /** PUT /api/pricecirculars/by-no/{circularNo}/cancel */
  cancel: (circularNo, dto) =>
    api.put(`${BASE}/by-no/${encodeURIComponent(circularNo)}/cancel`, dto).then((r) => r.data),

  /** PUT /api/pricecirculars/by-no/{circularNo}/expire */
  expire: (circularNo, dto) =>
    api.put(`${BASE}/by-no/${encodeURIComponent(circularNo)}/expire`, dto).then((r) => r.data),

  /** POST /api/pricecirculars/price-lookup — price lookup helper */
  priceLookup: (dto) =>
    api.post(`${BASE}/price-lookup`, dto).then((r) => r.data),
};

export default priceCircularService;
