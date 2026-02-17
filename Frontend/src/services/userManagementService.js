import api from './api';

const BASE = '/user-management';

const userManagementService = {
  // ── Users ──
  getAllUsers: () => api.get(`${BASE}/users`).then((r) => r.data),

  getUser: (userId) => api.get(`${BASE}/users/${userId}`).then((r) => r.data),

  createUser: (dto) => api.post(`${BASE}/users`, dto).then((r) => r.data),

  updateUser: (userId, dto) => api.put(`${BASE}/users/${userId}`, dto).then((r) => r.data),

  toggleStatus: (userId, isActive) =>
    api.patch(`${BASE}/users/${userId}/status`, { isActive }).then((r) => r.data),

  assignRoles: (userId, roleIds) =>
    api.put(`${BASE}/users/${userId}/roles`, { roleIds }).then((r) => r.data),

  assignLocations: (userId, locationCodes) =>
    api.put(`${BASE}/users/${userId}/locations`, { locationCodes }).then((r) => r.data),

  // ── Roles ──
  getAllRoles: () => api.get(`${BASE}/roles`).then((r) => r.data),

  createRole: (dto) => api.post(`${BASE}/roles`, dto).then((r) => r.data),

  updateRole: (roleId, dto) => api.put(`${BASE}/roles/${roleId}`, dto).then((r) => r.data),

  // ── Menus ──
  getAllMenus: () => api.get(`${BASE}/menus`).then((r) => r.data),
};

export default userManagementService;
