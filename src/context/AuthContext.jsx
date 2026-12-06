import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, {
  clearAccessToken,
  getAccessToken,
  hasSessionHint,
  setAccessToken,
  setSessionHint,
} from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    if (!getAccessToken() && !hasSessionHint()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setSessionHint(true);
      return data.user;
    } catch {
      clearAccessToken();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAccessToken();
      setUser(null);
    }
  };

  const getDefaultRoute = (u = user) => {
    if (!u) return '/login';
    if (u.mustChangePassword) return '/change-password';
    if (u.role === 'HOD') return '/hod/dashboard';
    if (u.role === 'TEACHER') {
      return u.isCoordinator ? '/coordinator/dashboard' : '/teacher/dashboard';
    }
    return '/student/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        logout,
        refreshUser: fetchMe,
        getDefaultRoute,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
