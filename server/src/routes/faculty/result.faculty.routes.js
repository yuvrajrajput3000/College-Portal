// result.faculty.routes.js
import express from "express";
import { verifyToken, requireRole } from "../../middlewares/auth.middleware.js";
import {
  getStudentList,
  saveDraft,
  submitBatch,
  getMyBatches,
} from "../../controllers/faculty/result.faculty.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { facultyDraftSchema } from "../../validations/faculty.validation.js";

const router = express.Router();
router.use(verifyToken, requireRole("faculty"));

router.get("/students",        getStudentList);
router.get("/batches",         getMyBatches);
router.post("/draft",          validate(facultyDraftSchema), saveDraft);
router.patch("/:batch_id/submit", submitBatch);

export default router;
