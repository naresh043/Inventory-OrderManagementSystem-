import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AuthContext } from "./authContextValue";
import api from "../api/axiosConfig";
import { apiSlice } from "../store/slices/apiSlice";
import {
  clearDemoSession,
  isDemoMode,
  resetDemoDatabase,
  startDemoSession,
  switchDemoActiveRole,
  buildDemoUser,
} from "../demo/demoStore";

const getInitialUser = () => {
  if (isDemoMode()) {
    return buildDemoUser();
  }
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");
  if (!token || !storedUser || storedUser === "undefined") {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const [user, setUser] = useState(getInitialUser);
  const [isDemo, setIsDemo] = useState(isDemoMode);
  const [loading] = useState(false);

  const login = useCallback(
    (data) => {
      clearDemoSession();
      setIsDemo(false);
      const token = data?.token;
      const nextUser = data?.user;
      if (token) localStorage.setItem("token", token);
      if (nextUser) localStorage.setItem("user", JSON.stringify(nextUser));
      setUser(nextUser || null);
      dispatch(apiSlice.util.resetApiState());
    },
    [dispatch]
  );

  const enterDemoMode = useCallback(
    (role = "admin") => {
      const session = startDemoSession(role);
      localStorage.setItem("token", session.token);
      localStorage.setItem("user", JSON.stringify(session.user));
      setIsDemo(true);
      setUser(session.user);
      dispatch(apiSlice.util.resetApiState());
      return session;
    },
    [dispatch]
  );

  const switchDemoRole = useCallback(
    (role) => {
      if (!isDemoMode()) return null;
      const nextUser = switchDemoActiveRole(role);
      setUser(nextUser);
      dispatch(apiSlice.util.resetApiState());
      return nextUser;
    },
    [dispatch]
  );

  const resetDemoDb = useCallback(() => {
    resetDemoDatabase();
    dispatch(apiSlice.util.resetApiState());
  }, [dispatch]);

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return partial;
      const merged = { ...prev, ...partial };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  const logout = useCallback(
    async ({ redirect = true } = {}) => {
      const wasDemo = isDemoMode();
      try {
        const token = localStorage.getItem("token");
        if (token && !wasDemo) {
          await api.post("/auth/logout").catch(() => {});
        }
      } finally {
        clearDemoSession();
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsDemo(false);
        setUser(null);
        dispatch(apiSlice.util.resetApiState());
        if (redirect && window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    },
    [dispatch]
  );

  // Sync fresh user profile once on mount if real token exists
  useEffect(() => {
    if (isDemoMode()) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    let active = true;

    api
      .get("/auth/me")
      .then((res) => {
        if (!active || !res?.data) return;
        const fresh = res.data;
        localStorage.setItem("user", JSON.stringify(fresh));
        setUser(fresh);
      })
      .catch(() => {
        // 401 handled by interceptor; keep cached user offline
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemo,
        login,
        enterDemoMode,
        switchDemoRole,
        resetDemoDb,
        updateUser,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
