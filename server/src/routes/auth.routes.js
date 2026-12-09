import express from "express";
import {
  login,
  signup,
  verifyOtp,
  forgotPassword,
  setPassword,
  logout,
  getMe,
} from "../controllers/auth.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  signupSchema,
  verifyOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  setPasswordSchema,
} from "../validations/auth.validation.js";

const router = express.Router();

router.post("/signup",          validate(signupSchema),          signup);
router.post("/verify-otp",      validate(verifyOtpSchema),       verifyOtp);
router.post("/login",           validate(loginSchema),           login);
router.get ("/me",              verifyToken, getMe);
router.post("/set-password",    validate(setPasswordSchema),     setPassword);
router.post("/logout",          verifyToken, logout);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/admin/login",     validate(loginSchema),           login);

export default router;
