import { z } from "zod";

const nonEmptyText = (message) => z.string().trim().min(1, message);
const otp = z.string().regex(/^\d{6}$/, "OTP must be a 6-digit number");
const password = z.string().min(6, "Password must be at least 6 characters");

export const studentRequestOtpSchema = z.object({
  email: z.string().trim().email("Invalid email format"),
});

export const studentVerifyOtpSchema = z
  .object({
    otp,
    new_password: password,
    confirm_password: password,
  })
  .refine((payload) => payload.new_password === payload.confirm_password, {
    path: ["confirm_password"],
    message: "Passwords do not match",
  });

export const studentProfileSchema = z.object({
  name: nonEmptyText("Name is required"),
  phone: z.string().trim().optional().nullable(),
});

export const studentEmergencySchema = z.object({
  guardianName: nonEmptyText("Guardian name is required"),
  relation: nonEmptyText("Relation is required"),
  guardianPhone: nonEmptyText("Guardian phone is required"),
  guardianEmail: z.string().trim().email("Invalid guardian email format"),
});
