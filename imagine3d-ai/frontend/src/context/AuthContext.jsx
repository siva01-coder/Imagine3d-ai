import { useState, useEffect, useCallback } from "react";
import { AuthContext } from "./auth-context";
import {
  getCurrentUser,
  loginWithPassword,
  logoutSession,
  registerAccount,
} from "../services/api";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);
      return user;
    } catch (error) {
      setCurrentUser(null);
      if (error.response?.status !== 401) {
        console.error("[auth] Failed to restore the current session.");
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(checkAuth);
  }, [checkAuth]);

  const login = useCallback(async (email, password) => {
    await loginWithPassword(email, password);
    const user = await getCurrentUser();
    setCurrentUser(user);
    return user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    await registerAccount(name, email, password);
    const user = await getCurrentUser();
    setCurrentUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await logoutSession();
    setCurrentUser(null);
  }, []);

  const isAuthenticated = Boolean(currentUser);
  return (
    <AuthContext.Provider value={{
      currentUser,
      isAuthenticated,
      loading,
      register,
      login,
      logout,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
