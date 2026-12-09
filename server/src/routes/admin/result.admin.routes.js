// result.admin.routes.js
import express from "express";
import { verifyToken, requireRole } from "../../middlewares/auth.middleware.js"; 
import {
  getPendingBatches,
  previewBatch,
  approveBatch,
  rejectBatch,
  publishBatch,
  getAdminProfile

} from "../../controllers/admin/result.admin.controller.js";   
import { validate } from "../../middlewares/validate.middleware.js";
import { rejectResultSchema } from "../../validations/admin.validation.js";

const router = express.Router();
router.use(verifyToken, requireRole("admin"));

router.get("/pending",              getPendingBatches);
router.get("/:batch_id/preview",    previewBatch);
router.patch("/:batch_id/approve",  approveBatch);
router.patch("/:batch_id/reject",   validate(rejectResultSchema), rejectBatch);
router.patch("/:batch_id/publish",  publishBatch);
router.get("/profile", getAdminProfile);
export default router;
