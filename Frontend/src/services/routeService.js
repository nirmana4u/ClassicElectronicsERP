import api from './api';

const BASE = '/routes';

const routeService = {
  // ── Route Header ──
  getAll: () => api.get(BASE).then((r) => r.data),
  getByCode: (routeCode) => api.get(`${BASE}/${encodeURIComponent(routeCode)}`).then((r) => r.data),
  create: (dto) => api.post(BASE, dto).then((r) => r.data),
  update: (routeCode, dto) => api.put(`${BASE}/${encodeURIComponent(routeCode)}`, dto).then((r) => r.data),
  changeStatus: (routeCode, dto) =>
    api.put(`${BASE}/${encodeURIComponent(routeCode)}/status`, dto).then((r) => r.data),

  // ── Showrooms ──
  getShowrooms: (routeCode) =>
    api.get(`${BASE}/${encodeURIComponent(routeCode)}/showrooms`).then((r) => r.data),
  addShowrooms: (routeCode, dto) =>
    api.post(`${BASE}/${encodeURIComponent(routeCode)}/showrooms`, dto).then((r) => r.data),
  changeShowroomStatus: (routeCode, showroomCode, dto) =>
    api.put(`${BASE}/${encodeURIComponent(routeCode)}/showrooms/${encodeURIComponent(showroomCode)}/status`, dto).then((r) => r.data),

  // ── Schedules ──
  getSchedules: (routeCode, from, to) => {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return api.get(`${BASE}/${encodeURIComponent(routeCode)}/schedules`, { params }).then((r) => r.data);
  },
  addSchedules: (routeCode, dto) =>
    api.post(`${BASE}/${encodeURIComponent(routeCode)}/schedules`, dto).then((r) => r.data),
  cancelSchedule: (routeCode, scheduleDate, dto) =>
    api.put(`${BASE}/${encodeURIComponent(routeCode)}/schedules/${encodeURIComponent(scheduleDate)}/cancel`, dto).then((r) => r.data),
  markScheduleDone: (routeCode, scheduleDate, dto) =>
    api.put(`${BASE}/${encodeURIComponent(routeCode)}/schedules/${encodeURIComponent(scheduleDate)}/done`, dto).then((r) => r.data),
};

export default routeService;
