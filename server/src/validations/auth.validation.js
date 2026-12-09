import { z } from "zod";

const email = z.string().trim().email("Invalid email format");
const password = z.string().min(6, "Password must be at least 6 characters");
const role = z.enum(["student", "faculty"], {
  message: "Role must be student or faculty",
});

// The auth service uses student_id for both approved student and faculty records.
export const signupSchema = z.object({
  name: z.string().trim().optional(),
  email,
  password,
  role,
  student_id: z.string().trim().min(1, "Student or faculty ID is required"),
});

export const verifyOtpSchema = z.object({
  email,
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit number"),
});

export const loginSchema = z.object({
  email,
  password,
  role,
});

export const forgotPasswordSchema = z.object({
  email,
});

export const setPasswordSchema = z.object({
  email,
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit number"),
  newPassword: password,
  reset: z.boolean().optional(),
});

// Backward-compatible validator names retained for any future callers.
export const validateLogin = (payload) => loginSchema.parse(payload);
export const validateRegister = (payload) => signupSchema.parse(payload);
export const validateOTP = (payload) => verifyOtpSchema.parse(payload);
