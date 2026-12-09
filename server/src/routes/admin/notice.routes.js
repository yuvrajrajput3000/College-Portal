import express from "express";
import { verifyToken, requireRole } from "../../middlewares/auth.middleware.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/apiResponse.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { adminNoticeSchema } from "../../validations/admin.validation.js";
import {
  getNotices,
  addNotice,
  deleteNotice,
} from "../../controllers/admin/admin.controller.js";

const router = express.Router();

router.get("/", verifyToken, asyncHandler(async (req, res) => {
  const { role } = req.user;
  console.log("User role:", role);

  const db = (await import("../../config/db.js")).default;

  const [rows] = await db.query(
    `SELECT id, title, content, target, created_at
    FROM notices
    WHERE target = 'all' OR target = ?
    ORDER BY created_at DESC
    LIMIT 20`,
    [role]
  );

  console.log("Notices found:", rows.length);
  return successResponse(res, { notices: rows }, "Notices fetched");
}));

router.get("/admin",          verifyToken, requireRole("admin"), getNotices);
router.post("/admin",         verifyToken, requireRole("admin"), validate(adminNoticeSchema), addNotice);
router.delete("/admin/:id",   verifyToken, requireRole("admin"), deleteNotice);

export default router;
