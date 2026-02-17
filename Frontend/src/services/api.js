import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5289/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global error handler — redirect to login on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear auth and redirect
      const isLoginCall = (error.config?.url || '').includes('/auth/');
      if (!isLoginCall) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return new Promise(() => {}); // halt chain
      }
    }
    // Let callers handle specific errors; just standardise the shape
    const message =
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject({ message, status: error.response?.status });
  }
);

export default api;
