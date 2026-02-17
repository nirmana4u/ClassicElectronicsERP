import api from './api';

const BASE = '/purchase-orders';

const purchaseOrderService = {
  /** GET /api/purchase-orders  (all POs with details) */
  getAll: () => api.get(BASE).then((r) => r.data),

  /** POST /api/purchase-orders */
  create: (dto) => api.post(BASE, dto).then((r) => r.data),

  /** GET /api/purchase-orders/{id} */
  getById: (id) => api.get(`${BASE}/${id}`).then((r) => r.data),

  /** GET /api/purchase-orders/approved */
  getApproved: () => api.get(`${BASE}/approved`).then((r) => r.data),

  /** GET /api/purchase-orders/by-number/{poNumber} */
  getByNumber: (poNumber) =>
    api.get(`${BASE}/by-number/${encodeURIComponent(poNumber)}`).then((r) => r.data),

  /** POST /api/purchase-orders/{id}/approve */
  approve: (id) => api.post(`${BASE}/${id}/approve`).then((r) => r.data),

  /** POST /api/purchase-orders/{id}/cancel */
  cancel: (id) => api.post(`${BASE}/${id}/cancel`).then((r) => r.data),
};

export default purchaseOrderService;
