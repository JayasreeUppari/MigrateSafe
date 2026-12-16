import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authService } from '../services/apiServices.js';

const AuthContext = createContext(null);
const read = () => {
  try { return JSON.parse(localStorage.getItem('ms_user')); } catch { return null; }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('ms_token'));
  const [user, setUser] = useState(read());

  const persist = (data) => {
    localStorage.setItem('ms_token', data.token);
    localStorage.setItem('ms_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };
  const login = useCallback(async (creds) => persist(await authService.login(creds)), []);
  const register = useCallback(async (info) => persist(await authService.register(info)), []);
  const logout = useCallback(() => {
    localStorage.removeItem('ms_token');
    localStorage.removeItem('ms_user');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: !!token, login, register, logout }),
    [token, user, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
