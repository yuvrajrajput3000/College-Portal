// result.student.routes.js
import express from "express";
import { verifyToken, requireRole } from "../../middlewares/auth.middleware.js";
import { getMyResults } from "../../controllers/students/result.student.controller.js";

const router = express.Router();
router.use(verifyToken, requireRole("student"));

router.get("/", getMyResults);

export default router;