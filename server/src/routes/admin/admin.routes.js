import express from "express";
import { verifyToken, requireRole } from "../../middlewares/auth.middleware.js";
import {
  addUser,
  addUsersBulk,
  getUsers,
  verifyUser,
  removeUser,
  adminLogin,
  addNotice,
  getNotices,
  deleteNotice,
} from "../../controllers/admin/admin.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminUserSchema,
  adminNoticeSchema,
  adminLoginSchema,
} from "../../validations/admin.validation.js";

const router = express.Router();

router.post("/login", validate(adminLoginSchema), adminLogin);

router.use(verifyToken, requireRole("admin"));

router.post("/users", validate(adminUserSchema), addUser);
router.post("/users/bulk", addUsersBulk);
router.get("/users", getUsers);
router.patch("/users/:id/verify", verifyUser);
router.delete("/users/:id", removeUser);
router.get("/notices", getNotices);
router.post("/notices", validate(adminNoticeSchema), addNotice);
router.delete("/notices/:id", deleteNotice);

export default router;
