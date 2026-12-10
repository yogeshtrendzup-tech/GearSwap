import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      setAuthLoading(true);
      const { data } = await api.get("/user/profile");
      if (data?.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const login = async ({ email, password }) => {
    const { data } = await api.post("/user/login", { email, password });
    setUser(data.user);
    return data.user;
  };

  const register = async ({
    name,
    email,
    phone,
    password,
    securityQuestion,
    securityAnswer,
  }) => {
    const { data } = await api.post("/user/register", {
      name,
      email,
      phone,
      password,
      securityQuestion,
      securityAnswer,
    });
    setUser(data.user);
    return data.user;
  };

  const googleLogin = async (idToken) => {
    const { data } = await api.post("/user/google-login", { idToken });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post("/user/logout");
    } finally {
      setUser(null);
    }
  };

  const updateUserProfile = async (updates) => {
    const { data } = await api.put("/user/profile", updates);
    setUser(data.user);
    return data.user;
  };

  const uploadAvatar = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const { data } = await api.put("/user/profile/image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setUser(data.user);
    return data.user;
  };

  const updateSecurityQuestion = async ({ securityQuestion, securityAnswer }) => {
    const { data } = await api.put("/user/security-question", {
      securityQuestion,
      securityAnswer,
    });
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        login,
        register,
        googleLogin,
        logout,
        updateUserProfile,
        uploadAvatar,
        updateSecurityQuestion,
        refreshSession: fetchSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
