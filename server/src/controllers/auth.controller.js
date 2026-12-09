import {
  signupRequest,
  verifyOtpAndSignup,
  loginUser,
  getMeUser,
  forgotPasswordService,
  setPasswordService,
} from "../services/auth.service.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

export const signup = async (req, res) => {
  try {
    const { message } = await signupRequest(req.body);
    return successResponse(res, null, message);
  } catch (err) {
    const status = err.message === "Email already registered" ? 409 : 400;
    return errorResponse(res, err.message, status);
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { token, user, message } = await verifyOtpAndSignup(req.body);
    return successResponse(res, { token, user }, message, 201);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const login = async (req, res) => {
  try {
    const { token, user } = await loginUser(req.body);
    return successResponse(res, { token, user }, "Login successful");
  } catch (err) {
    const status =
      err.message === "Invalid credentials"           ? 401 :
      err.message.includes("Password set nahi hai")   ? 403 :
      err.message.includes("deactivated")             ? 403 : 400;
    return errorResponse(res, err.message, status);
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await getMeUser(req.user);
    return successResponse(res, user);
  } catch (err) {
    return errorResponse(res, err.message, 404);
  }
};

export const logout = (_req, res) =>
  successResponse(res, null, "Logged out successfully");

export const forgotPassword = async (req, res) => {
  try {
    const { message } = await forgotPasswordService(req.body);
    return successResponse(res, null, message);
  } catch (err) {
    const status = err.message === "User not found" ? 404 : 400;
    return errorResponse(res, err.message, status);
  }
};

export const setPassword = async (req, res) => {
  try {
    const { message } = await setPasswordService(req.body);
    return successResponse(res, null, message);
  } catch (err) {
    const status =
      err.message.includes("OTP")          ? 400 :
      err.message.includes("not found")    ? 404 :
      err.message.includes("already set")  ? 409 : 400;
    return errorResponse(res, err.message, status);
  }
};
