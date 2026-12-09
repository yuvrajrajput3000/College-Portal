import dotenv from "dotenv";
dotenv.config();

import express      from "express";
import cors         from "cors";
import cookieParser from "cookie-parser";
import rateLimit    from "express-rate-limit";
import db           from "./config/db.js";
import { verifyToken, requireRole } from "./middlewares/auth.middleware.js";
import { notFoundMiddleware } from "./middlewares/notFound.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

import authRoutes          from "./routes/auth.routes.js";
import adminRoutes         from "./routes/admin/admin.routes.js";
import noticeRoutes        from "./routes/admin/notice.routes.js";
import resultFacultyRoutes from "./routes/faculty/result.faculty.routes.js";
import resultAdminRoutes   from "./routes/admin/result.admin.routes.js";
import resultStudentRoutes from "./routes/students/result.student.routes.js";
import profileStudentRoutes from "./routes/students/profile.student.routes.js";
import subjectRoutes       from "./routes/subject.routes.js";

const app = express();

// Logger
app.use((req, res, next) => {
  console.log(`→ ${req.method} ${req.path}`);
  next();
});

// CORS
const allowedOrigins = ["http://localhost:5001", "http://localhost:5173"];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error("CORS not allowed"));
  },
  credentials: true,
}));

// Body parsers
app.use(express.json());
app.use(cookieParser());

// Rate limiter
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests",
}));

// ✅ Routes — sirf yahi rakho
app.use("/api/auth",            authRoutes);          // ← sabse upar
app.use("/api/admin",           adminRoutes);
app.use("/api/notices",         noticeRoutes);
app.use("/api/faculty/results", resultFacultyRoutes);
app.use("/api/admin/results",   resultAdminRoutes);
app.use("/api/students/results",resultStudentRoutes);
app.use("/api/student/profile", profileStudentRoutes);
app.use("/api/subjects",        subjectRoutes);

// Health check
app.get("/", (req, res) => res.send("API Running 🚀"));

// Protected dashboards
app.get("/api/dashboard", verifyToken, (req, res) => {
  return res.status(200).json({ success: true, message: "Dashboard", data: { user: req.user }, user: req.user });
});

app.get("/api/student/dashboard", verifyToken, requireRole("student"), (req, res) => {
  return res.status(200).json({ success: true, message: "Welcome Student", data: { user: req.user }, user: req.user });
});

app.get("/api/faculty/dashboard", verifyToken, requireRole("faculty"), (req, res) => {
  return res.status(200).json({ success: true, message: "Welcome Faculty", data: { user: req.user }, user: req.user });
});

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
