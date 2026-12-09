import express from "express";
import { getSubjectsByCourse } from "../controllers/subject.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, getSubjectsByCourse);  // ✅ controller directly use karo

export default router;