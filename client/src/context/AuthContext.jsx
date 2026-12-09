// src/context/AuthContext.jsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const AuthContext = createContext(null);

const API_BASE = "http://localhost:5000";

export const AuthProvider = ({ children }) => {

  // ── Restore from sessionStorage instantly ──────────────────────
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => sessionStorage.getItem("token") || null
  );

  const [isLoading, setIsLoading] = useState(false);

  // ── A. BACKGROUND TOKEN VERIFY ───────────────────────────────
  useEffect(() => {
    const verifyInBackground = async () => {
      const storedToken = sessionStorage.getItem("token");
      if (!storedToken) return;

      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${storedToken}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error("Token invalid");

        const data = await res.json();

        // Sync fresh user silently
        const freshUser = data.data;
        setUser(freshUser);
        sessionStorage.setItem("user", JSON.stringify(freshUser));
      } catch {
        // Token expired/invalid — force logout silently
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        setToken(null);
        setUser(null);
      }
    };

    verifyInBackground();
  }, []);

  // ── B. FORCE LOGOUT LISTENER ─────────────────────────────────
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null);
      setToken(null);
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
    };

    window.addEventListener("auth:logout", handleForceLogout);
    return () => window.removeEventListener("auth:logout", handleForceLogout);
  }, []);

  // ── C. LOGIN ─────────────────────────────────────────────────
  // ✅ Object { user, token } expect karta hai
  const login = useCallback(({ user, token }) => {
    sessionStorage.setItem("token", token);
    sessionStorage.setItem("user", JSON.stringify(user));
    setToken(token);
    setUser(user);
  }, []);

  // ── D. LOGOUT ────────────────────────────────────────────────
  const logout = useCallback(async () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  // ── E. UPDATE USER ───────────────────────────────────────────
  const updateUser = useCallback((updatedFields) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updatedFields };
      sessionStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // ── F. ROLE HELPERS ──────────────────────────────────────────
  const isStudent = user?.role === "student";
  const isFaculty = user?.role === "faculty";
  const isAdmin   = user?.role === "admin";

  const value = {
    user,
    token,
    isLoading,
    isLoggedIn: !!user,
    isStudent,
    isFaculty,
    isAdmin,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (ctx === null) {
    throw new Error(
      "[useAuth] AuthContext is null.\n" +
      "Fix: Wrap your app with <AuthProvider> in main.jsx:\n\n" +
      "  <AuthProvider>\n    <App />\n  </AuthProvider>"
    );
  }

  return ctx;
};