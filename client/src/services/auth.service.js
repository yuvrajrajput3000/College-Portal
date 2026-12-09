// src/services/auth.service.js

import api from "./api";

// ─── Login ─────────────────────────────────────────────────────
export const loginUser = async (data) => {
  const res = await api.post("auth/login", {
    email:    data.email?.trim().toLowerCase(),
    password: data.password,
    role:     data.role,
  });
  return res.data;
};

// ─── Signup ────────────────────────────────────────────────────
export const signupUser = async (data) => {
  const res = await api.post("auth/signup", {
    name:       data.name?.trim(),
    email:      data.email?.trim().toLowerCase(),
    password:   data.password,
    role:       data.role,
    student_id: data.student_id?.trim(),
  });
  return res.data;
};

// ─── Get Current User (Session Restore) ───────────────────────
export const getMe = async () => {
  const res = await api.get("auth/me");
  return res.data.user;
};

// ─── Logout ───────────────────────────────────────────────────
export const logoutUser = async () => {
  try { await api.post("auth/logout"); } catch {}
};