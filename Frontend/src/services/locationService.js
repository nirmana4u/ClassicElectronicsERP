import api from './api';

const BASE = '/locations';

const locationService = {
  /** GET /api/locations */
  getAll: () => api.get(BASE).then((r) => r.data),

  /** GET /api/locations/{code} */
  getByCode: (code) =>
    api.get(`${BASE}/${encodeURIComponent(code)}`).then((r) => r.data),
};

export default locationService;
