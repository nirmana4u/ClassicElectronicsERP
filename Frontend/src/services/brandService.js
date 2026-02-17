import api from './api';

const BASE = '/brands';

const brandService = {
  /** GET /api/brands?activeOnly=true */
  getAll: (activeOnly = true) =>
    api.get(BASE, { params: { activeOnly } }).then((r) => r.data),

  /** GET /api/brands/by-code/{brandCode} */
  getByCode: (brandCode) =>
    api.get(`${BASE}/by-code/${encodeURIComponent(brandCode)}`).then((r) => r.data),
};

export default brandService;
