import api from './api';

const BASE = '/mrns';

const mrnService = {
  /** GET /api/mrns — list all MRNs (without lines) */
  getAll: () => api.get(BASE).then((r) => r.data),

  /** GET /api/mrns/by-no/{requestNo} — get MRN with lines */
  getByNo: (requestNo) =>
    api.get(`${BASE}/by-no/${encodeURIComponent(requestNo)}`).then((r) => r.data),

  /** POST /api/mrns — create new MRN with items */
  create: (dto) => api.post(BASE, dto).then((r) => r.data),

  /** PUT /api/mrns/by-no/{requestNo} — update pending MRN */
  updatePending: (requestNo, dto) =>
    api.put(`${BASE}/by-no/${encodeURIComponent(requestNo)}`, dto).then((r) => r.data),

  /** POST /api/mrns/by-no/{requestNo}/approve — approve pending MRN */
  approve: (requestNo, dto) =>
    api.post(`${BASE}/by-no/${encodeURIComponent(requestNo)}/approve`, dto).then((r) => r.data),

  /** POST /api/mrns/by-no/{requestNo}/cancel — cancel pending or approved MRN */
  cancel: (requestNo, dto) =>
    api.post(`${BASE}/by-no/${encodeURIComponent(requestNo)}/cancel`, dto).then((r) => r.data),

  /** POST /api/mrns/by-no/{requestNo}/issue — issue stock from approved MRN */
  issue: (requestNo, dto) =>
    api.post(`${BASE}/by-no/${encodeURIComponent(requestNo)}/issue`, dto).then((r) => r.data),

  /** GET /api/mrns/upcoming-delivery-dates — get upcoming delivery dates */
  getUpcomingDeliveryDates: (showroomLocationCode, issueWarehouseCode, fromDate, days) => {
    const params = { showroomLocationCode, issueWarehouseCode };
    if (fromDate) params.fromDate = fromDate;
    if (days) params.days = days;
    return api.get(`${BASE}/upcoming-delivery-dates`, { params }).then((r) => r.data);
  },

  /** GET /api/mrns/low-buffer-skus — get low buffer SKUs for a location */
  getLowBufferSkus: (locationCode, stockStatus) => {
    const params = { locationCode };
    if (stockStatus) params.stockStatus = stockStatus;
    return api.get(`${BASE}/low-buffer-skus`, { params }).then((r) => r.data);
  },
};

export default mrnService;
