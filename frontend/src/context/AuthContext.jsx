import { createContext, useCallback, useEffect, useRef, useState } from "react";
import {
  loginUser,
  demoLoginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService";
import { getStoredToken, setStoredToken } from "../services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const skipNextEffectFetchRef = useRef(false);

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  // Fetch logged-in user; only clear credentials on explicit 401/403 auth failure
  const fetchUser = useCallback(async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
      return userData;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        logout();
      } else {
        console.error("Failed to fetch user profile:", error);
      }
      throw error;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (skipNextEffectFetchRef.current) {
      skipNextEffectFetchRef.current = false;
      setLoading(false);
      return;
    }

    if (token) {
      fetchUser().catch(() => {});
    } else {
      setLoading(false);
    }
  }, [token, fetchUser]);

  // Login (avoids duplicate /auth/me fetch)
  const login = async (email, password) => {
    const response = await loginUser(email, password);
    setStoredToken(response.access_token);
    skipNextEffectFetchRef.current = true;
    setToken(response.access_token);
    await fetchUser();
    return response;
  };

  // One-click demo login for recruiter preview
  const demoLogin = async () => {
    const response = await demoLoginUser();
    setStoredToken(response.access_token);
    skipNextEffectFetchRef.current = true;
    setToken(response.access_token);
    await fetchUser();
    return response;
  };

  // Register
  const register = async (userData) => {
    return await registerUser(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        demoLogin,
        register,
        logout,
        fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
