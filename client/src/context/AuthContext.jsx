import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister, logout as apiLogout, getMe, getProfile } from '../services/authService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem('agrisense_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          const data = await getMe();
          setUser(data.user);
          setProfile(data.profile);
        } catch (error) {
          console.error('[Auth Init Error]', error);
          logoutUser();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const loginUser = async (credentials) => {
    // Clear any previous user's local caches before logging in new user
    localStorage.clear();
    sessionStorage.clear();

    const data = await apiLogin(credentials);
    setUser(data);
    const me = await getMe();
    setProfile(me.profile);
    return data;
  };

  const registerUser = async (userData) => {
    localStorage.clear();
    sessionStorage.clear();

    const data = await apiRegister(userData);
    setUser(data);
    const me = await getMe();
    setProfile(me.profile);
    return data;
  };

  const logoutUser = () => {
    apiLogout();
    // Complete storage purge on logout to guarantee zero data leak between accounts
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.error(e);
    }
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user) {
      const p = await getProfile();
      setProfile(p.profile || p);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, loginUser, registerUser, logoutUser, refreshProfile, setProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
