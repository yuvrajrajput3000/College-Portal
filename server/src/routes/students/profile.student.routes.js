import express from "express";
import { verifyToken, requireRole } from "../../middlewares/auth.middleware.js";
import { requestOtp, verifyOtp, updateProfile, updateEmergency } from "../../controllers/students/profile.student.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  studentRequestOtpSchema,
  studentVerifyOtpSchema,
  studentProfileSchema,
  studentEmergencySchema,
} from "../../validations/student.validation.js";

const router = express.Router();

router.use(verifyToken);
router.use(requireRole("student"));

router.post("/request-otp", validate(studentRequestOtpSchema), requestOtp);
router.post("/verify-otp", validate(studentVerifyOtpSchema), verifyOtp);
router.patch("/", validate(studentProfileSchema), updateProfile);
router.patch("/emergency", validate(studentEmergencySchema), updateEmergency);

export default router;
