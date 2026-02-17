import api from './api';

const BASE = '/reports';

const reportService = {
  /** GET /api/reports/total-sales?from=...&to=...&locationCode=... */
  getTotalSales: (from, to, locationCode) =>
    api.get(`${BASE}/total-sales`, { params: { from, to, locationCode: locationCode || undefined } }).then((r) => r.data),

  /** GET /api/reports/inventory-balance?locationCode=... */
  getInventoryBalance: (locationCode) =>
    api.get(`${BASE}/inventory-balance`, { params: { locationCode: locationCode || undefined } }).then((r) => r.data),

  /** GET /api/reports/purchase-orders?from=...&to=...&locationCode=... */
  getPurchaseOrders: (from, to, locationCode) =>
    api.get(`${BASE}/purchase-orders`, { params: { from, to, locationCode: locationCode || undefined } }).then((r) => r.data),

  /** GET /api/reports/loyalty */
  getLoyalty: () =>
    api.get(`${BASE}/loyalty`).then((r) => r.data),

  /** GET /api/reports/price-details */
  getPriceDetails: () =>
    api.get(`${BASE}/price-details`).then((r) => r.data),
};

export default reportService;
