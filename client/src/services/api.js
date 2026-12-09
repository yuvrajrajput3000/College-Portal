// src/services/api.js

import axios from "axios";

// ─── Axios Instance ────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000, // ✅ 10 second timeout — infinite hang prevent
  headers: {
    "Content-Type": "application/json",
  },
  // ⚠️ Choose ONE auth strategy:
  // Option A (current): Bearer token via Authorization header → withCredentials: false
  // Option B: httpOnly cookies → withCredentials: true, no Authorization header
  // Abhi Bearer token use kar rahe hain:
  withCredentials: false,
});

// ─── Request Interceptor ───────────────────────────────────────
// Har request ke saath token automatically attach karo
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (err) => Promise.reject(err)
);

// ─── Response Interceptor ─────────────────────────────────────
api.interceptors.response.use(
  (res) => res, // 2xx → pass through

  (err) => {
    const status   = err.response?.status;
    const url      = err.config?.url || "";

    // ✅ 401 sirf tab redirect karo jab:
    // 1. Already /login page pe nahi hain
    // 2. /auth/me call nahi hai (session restore silently fail ho)
    const isAuthRoute    = url.includes("/auth/login") || url.includes("/auth/signup");
    const isGetMe        = url.includes("/auth/me");
    const alreadyOnLogin = window.location.pathname === "/login";

    if (status === 401 && !isAuthRoute && !isGetMe && !alreadyOnLogin) {
      localStorage.removeItem("token");
      // ✅ Hard redirect nahi — React Router handle karega via AuthContext
      // AuthContext ka restoreSession fail hoga aur isLoading false karega
      // ProtectedRoute automatically /login pe bhejega
      window.dispatchEvent(new Event("auth:logout")); // custom event
    }

    return Promise.reject(err);
  }
);

export default api;