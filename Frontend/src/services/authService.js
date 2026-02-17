import api from './api';

const authService = {
  /** POST /api/auth/allowed-locations — get user's allowed locations */
  getAllowedLocations: (userName) =>
    api.post('/auth/allowed-locations', { userName }).then((r) => r.data),

  /** POST /api/auth/login — authenticate and get JWT + session info */
  login: (dto) =>
    api.post('/auth/login', dto).then((r) => r.data),

  /** GET /api/auth/me — refresh session from existing JWT */
  getMe: () =>
    api.get('/auth/me').then((r) => r.data),
};

export default authService;
