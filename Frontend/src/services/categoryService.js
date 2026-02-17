import api from './api';

const BASE = '/categories';

const categoryService = {
  /** GET /api/categories?activeOnly=true */
  getAll: (activeOnly = true) =>
    api.get(BASE, { params: { activeOnly } }).then((r) => r.data),

  /** GET /api/categories/by-code/{categoryCode} */
  getByCode: (categoryCode) =>
    api.get(`${BASE}/by-code/${encodeURIComponent(categoryCode)}`).then((r) => r.data),
};

export default categoryService;
