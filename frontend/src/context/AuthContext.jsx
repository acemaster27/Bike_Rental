import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth as authApi } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null); // 'customer' | 'staff'
  const [loading, setLoading] = useState(true);

  // Check session on mount
  const checkAuth = useCallback(async () => {
    try {
      const data = await authApi.getMe();
      setUser(data.user);
      setUserType(data.type);
    } catch {
      setUser(null);
      setUserType(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  const sendOtp = async (payload) => {
    return authApi.sendOtp(payload);
  };

  const verifyOtp = async (payload) => {
    const data = await authApi.verifyOtp(payload);
    setUser(data.customer || { id: data.customerId, phone: payload.phone, name: payload.name });
    setUserType('customer');
    return data;
  };

  const staffLogin = async (payload) => {
    const data = await authApi.staffLogin(payload);
    setUser(data.staff);
    setUserType('staff');
    return data;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    setUserType(null);
  };

  const isAuthenticated = !!user;
  const isCustomer = userType === 'customer';
  const isStaff = userType === 'staff';
  const isEmployee = isStaff && (user?.role === 'EMPLOYEE' || user?.role === 'OWNER');
  const isOwner = isStaff && user?.role === 'OWNER';

  return (
    <AuthContext.Provider value={{
      user, userType, loading, isAuthenticated,
      isCustomer, isStaff, isEmployee, isOwner,
      sendOtp, verifyOtp, staffLogin, logout, checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
