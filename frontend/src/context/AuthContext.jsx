
import { useState } from 'react';
import { AuthContext } from './auth-context';

import {
  login as loginAPI,
  register as registerAPI,
  logout as logoutAPI,
  getCurrentUser,
} from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const response = await loginAPI(credentials);
      setUser(getCurrentUser());
      return response;
    } finally {
      setLoading(false);
    }
  };

  const register = async (customerData) => {
    setLoading(true);
    try {
      const response = await registerAPI(customerData);
      setUser(getCurrentUser());
      return response;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutAPI();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
