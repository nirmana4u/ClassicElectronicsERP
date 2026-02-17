import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);         // LoginResponseDto
  const [loading, setLoading] = useState(true);    // checking existing token

  // Try to restore session from JWT in localStorage
  const bootstrap = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const me = await authService.getMe();
      // keep original token
      setUser({ ...me, token });
    } catch {
      // token expired or invalid — clear
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = async (dto) => {
    const result = await authService.login(dto);
    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result));
    setUser(result);
    return result;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Derive allowed route paths from menus
  const allowedRoutes = (user?.menus || []).map((m) => m.routePath);

  const value = {
    user,
    loading,
    login,
    logout,
    allowedRoutes,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
