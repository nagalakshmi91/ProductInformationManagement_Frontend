import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in (check token)
    const token = localStorage.getItem('pim_token');
    if (token) {
      // In real app: validate token with API
      setUser({ email: 'admin@pim.local', role: 'Admin' });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // In real app: call login API
    const token = 'mock_token_' + Date.now();
    localStorage.setItem('pim_token', token);
    setUser({ email, role: 'Admin' });
  };

  const logout = () => {
    localStorage.removeItem('pim_token');
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}