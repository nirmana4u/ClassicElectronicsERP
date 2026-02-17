import api from './api';

const BASE = '/aod';

const aodService = {
  /** GET /api/aod/all — list all AOD documents */
  getAll: () => api.get(`${BASE}/all`).then((r) => r.data),

  /** GET /api/aod/by-no/{docNo} — get AOD doc by number (with details) */
  getByDocNo: (docNo) =>
    api.get(`${BASE}/by-no/${encodeURIComponent(docNo)}`).then((r) => r.data),

  /** GET /api/aod/approved-mrns?issueWarehouseCode=XXX */
  getApprovedMrns: (issueWarehouseCode) =>
    api.get(`${BASE}/approved-mrns`, { params: { issueWarehouseCode } }).then((r) => r.data),

  /** GET /api/aod/mrn/by-no/{mrnNo} — full MRN details */
  getMrnByNo: (mrnNo) =>
    api.get(`${BASE}/mrn/by-no/${encodeURIComponent(mrnNo)}`).then((r) => r.data),

  /** POST /api/aod/issue-mrn — issue stock, auto-creates AOD OUT + AOD IN */
  issueMrn: (dto) => api.post(`${BASE}/issue-mrn`, dto).then((r) => r.data),

  /** GET /api/aod/warehouse-balances?locationCode=XX&skuCodes=SKU1&skuCodes=SKU2 */
  getWarehouseBalances: (locationCode, skuCodes) =>
    api
      .get(`${BASE}/warehouse-balances`, {
        params: { locationCode, skuCodes },
        paramsSerializer: (params) => {
          const parts = [];
          if (params.locationCode) parts.push(`locationCode=${encodeURIComponent(params.locationCode)}`);
          if (params.skuCodes) params.skuCodes.forEach((s) => parts.push(`skuCodes=${encodeURIComponent(s)}`));
          return parts.join('&');
        },
      })
      .then((r) => r.data),
};

export default aodService;
