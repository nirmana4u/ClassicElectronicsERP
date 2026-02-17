import api from './api';

const BASE = '/invoices';

const invoiceService = {
  /** GET /api/invoices/all — list all invoices */
  getAll: () => api.get(`${BASE}/all`).then((r) => r.data),

  /** GET /api/invoices/by-no/{invoiceNo} — get full invoice detail */
  getByNo: (invoiceNo) =>
    api.get(`${BASE}/by-no/${encodeURIComponent(invoiceNo)}`).then((r) => r.data),

  /** POST /api/invoices — create a new invoice */
  create: (dto) => api.post(BASE, dto).then((r) => r.data),

  /** POST /api/invoices/by-no/{invoiceNo}/cancel — cancel an invoice */
  cancel: (invoiceNo, dto) =>
    api.post(`${BASE}/by-no/${encodeURIComponent(invoiceNo)}/cancel`, dto).then((r) => r.data),

  /** POST /api/pricecirculars/price-lookup — lookup price for an SKU */
  priceLookup: (dto) =>
    api.post('/pricecirculars/price-lookup', dto).then((r) => r.data),

  /** POST /api/pricecirculars/price-lookup-all — lookup both Normal & Promotion prices */
  priceLookupAll: (dto) =>
    api.post('/pricecirculars/price-lookup-all', dto).then((r) => r.data),
};

export default invoiceService;
