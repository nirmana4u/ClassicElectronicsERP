import api from './api';

const BASE = '/grn';

const grnService = {
  /** GET /api/grn/all — list all GRN documents */
  getAll: () => api.get(`${BASE}/all`).then((r) => r.data),

  /** GET /api/grn/approved-pos — list approved POs for GRN */
  getApprovedPos: () => api.get(`${BASE}/approved-pos`).then((r) => r.data),

  /** GET /api/grn/approved-pos/{poNumber} — approved PO with lines */
  getApprovedPo: (poNumber) =>
    api.get(`${BASE}/approved-pos/${encodeURIComponent(poNumber)}`).then((r) => r.data),

  /** POST /api/grn/scan-save — receive goods and create GRN */
  scanSave: (dto) => api.post(`${BASE}/scan-save`, dto).then((r) => r.data),

  /** GET /api/grn/{grnNo} — recall/view saved GRN */
  getByGrnNo: (grnNo) =>
    api.get(`${BASE}/${encodeURIComponent(grnNo)}`).then((r) => r.data),
};

export default grnService;
