import { createUser, findUserByEmail } from "../../models/user.model.js";
import db from "../../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { successResponse, errorResponse } from "../../utils/apiResponse.js";
import {
  deleteRegisteredFaculty,
  deleteRegisteredStudent,
} from "../../services/admin.service.js";

// ─── ADD SINGLE USER ───────────────────────────────────────────
export const addUser = async (req, res) => {
  try {
    let { name, email, role, student_id, faculty_id, department, semester, branch, designation } = req.body;

    // Trim strings to avoid hidden whitespace bugs
    name = name?.trim();
    email = email?.trim();
    student_id = student_id?.trim();
    faculty_id = faculty_id?.trim();

    const institution_id = role === "student" ? student_id : faculty_id;

    if (!name || !email || !role || !institution_id) {
      return errorResponse(res, `name, email, role and ${role === "student" ? "student_id" : "faculty_id"} are required`, 400);
    }

    // Email already registered check
    const existing = await findUserByEmail(email);
    if (existing) {
      return errorResponse(res, `Email '${email}' is already registered as an active user`, 409);
    }

    if (role === "student") {
      // Already in approved list?
      const [existingApproved] = await db.query(
        "SELECT id, student_id, email FROM approved_students WHERE student_id = ? OR email = ?",
        [student_id, email]
      );

      const exactApprovedMatch = existingApproved.find(
        (match) => match.student_id === student_id && match.email === email
      );

      if (exactApprovedMatch) {
        // Reuse the retained approval row after a registered account was deleted.
        await db.query(
          `UPDATE approved_students
           SET name = ?, semester = ?, branch = ?, is_registered = 0
           WHERE id = ?`,
          [name, semester ?? null, branch ?? null, exactApprovedMatch.id]
        );
      } else if (existingApproved.length > 0) {
        const conflicts = [];
        if (existingApproved.some((match) => match.student_id === student_id)) {
          conflicts.push(`Student ID '${student_id}'`);
        }
        if (existingApproved.some((match) => match.email === email)) {
          conflicts.push(`Email '${email}'`);
        }
        return errorResponse(res, `${conflicts.join(" and ")} already exists in the approved list.`, 409);
      } else {
        await db.query(
          `INSERT INTO approved_students (student_id, email, name, semester, branch, is_registered)
           VALUES (?, ?, ?, ?, ?, 0)`,
          [student_id, email, name, semester ?? null, branch ?? null]
        );
      }

    } else if (role === "faculty") {
      const [existingApproved] = await db.query(
        "SELECT faculty_id, email FROM approved_faculty WHERE faculty_id = ? OR email = ?",
        [faculty_id, email]
      );
      if (existingApproved.length > 0) {
        const match = existingApproved[0];
        const conflicts = [];
        if (match.faculty_id === faculty_id) conflicts.push(`Faculty ID '${faculty_id}'`);
        if (match.email === email) conflicts.push(`Email '${email}'`);
        return errorResponse(res, `${conflicts.join(" and ")} already exists in the approved list.`, 409);
      }

      await db.query(
        `INSERT INTO approved_faculty (faculty_id, email, name, department, designation, is_registered)
         VALUES (?, ?, ?, ?, ?, 0)`,
        [faculty_id, email, name, department ?? null, designation ?? null]
      );

    } else {
      return errorResponse(res, "Invalid role. Only student or faculty allowed.", 400);
    }

    return successResponse(
      res,
      { user: { name, email, role, institution_id } },
      `${role} added successfully. They can now signup using their credentials.`,
      201
    );
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── BULK ADD USERS ────────────────────────────────────────────
export const addUsersBulk = async (req, res) => {
  try {
    const { users } = req.body;

    if (!Array.isArray(users) || users.length === 0) {
      return errorResponse(res, "Provide a non-empty users array", 400);
    }

    const created = [];
    const skipped = [];

    for (const u of users) {
      try {
        const existingUser = await findUserByEmail(u.email);
        if (existingUser) { skipped.push(u.email); continue; }

        if (u.role === "student") {
          const [existing] = await db.query(
            "SELECT id FROM approved_students WHERE student_id = ? OR email = ?",
            [u.student_id, u.email]
          );
          if (existing.length > 0) { skipped.push(u.email); continue; }

          await db.query(
            `INSERT INTO approved_students (student_id, email, name, semester, branch, is_registered)
             VALUES (?, ?, ?, ?, ?, 0)`,
            [u.student_id, u.email, u.name, u.semester ?? null, u.branch ?? null]
          );

        } else if (u.role === "faculty") {
          const [existing] = await db.query(
            "SELECT id FROM approved_faculty WHERE faculty_id = ? OR email = ?",
            [u.faculty_id, u.email]
          );
          if (existing.length > 0) { skipped.push(u.email); continue; }

          await db.query(
            `INSERT INTO approved_faculty (faculty_id, email, name, department, designation, is_registered)
             VALUES (?, ?, ?, ?, ?, 0)`,
            [u.faculty_id, u.email, u.name, u.department ?? null, u.designation ?? null]
          );

        } else {
          skipped.push(u.email);
          continue;
        }

        created.push(u.email);
      } catch {
        skipped.push(u.email);
      }
    }

    return successResponse(
      res,
      { created, skipped },
      `${created.length} added, ${skipped.length} skipped`,
      201
    );
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── GET ALL USERS ─────────────────────────────────────────────
export const getUsers = async (req, res) => {
  try {
    const { role } = req.query;

    // Registered users (users table me hain)
    let sql = `
      SELECT
        u.id, u.name, u.email, u.role, u.is_verified, u.is_active,
        u.institution_id, u.created_at,
        s.student_id, s.semester, s.branch,
        f.faculty_id, f.department, f.designation,
        'registered' AS status
      FROM users u
      LEFT JOIN students s ON s.user_id = u.id
      LEFT JOIN faculty  f ON f.user_id = u.id
      WHERE u.role != 'admin'
    `;
    const params = [];

    if (role) {
      sql += " AND u.role = ?";
      params.push(role);
    }

    sql += " ORDER BY u.created_at DESC";

    const [registered] = await db.query(sql, params);

    // Pending students (approved but not yet signed up)
    let pendingStudents = [];
    if (!role || role === "student") {
      const [rows] = await db.query(
        `SELECT
           NULL AS id, name, email, 'student' AS role,
           0 AS is_verified, 1 AS is_active,
           student_id AS institution_id, created_at,
           student_id, semester, branch,
           NULL AS faculty_id, NULL AS department, NULL AS designation,
           'pending' AS status
         FROM approved_students
         WHERE is_registered = 0`
      );
      pendingStudents = rows;
    }

    // Pending faculty (approved but not yet signed up)
    let pendingFaculty = [];
    if (!role || role === "faculty") {
      const [rows] = await db.query(
        `SELECT
           NULL AS id, name, email, 'faculty' AS role,
           0 AS is_verified, 1 AS is_active,
           faculty_id AS institution_id, created_at,
           NULL AS student_id, NULL AS semester, NULL AS branch,
           faculty_id, department, designation,
           'pending' AS status
         FROM approved_faculty
         WHERE is_registered = 0`
      );
      pendingFaculty = rows;
    }

    const allUsers = [...registered, ...pendingStudents, ...pendingFaculty];

    return successResponse(res, { users: allUsers }, "Users fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── DELETE USER ───────────────────────────────────────────────
export const removeUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, institution_id } = req.query; // pending users ke liye

    // Pending user delete (approved list se)
    if (!id || id === "null") {
      if (role === "student" && institution_id) {
        await db.query("DELETE FROM approved_students WHERE student_id = ?", [institution_id]);
        return successResponse(res, null, "Pending student removed successfully");
      } else if (role === "faculty" && institution_id) {
        await db.query("DELETE FROM approved_faculty WHERE faculty_id = ?", [institution_id]);
        return successResponse(res, null, "Pending faculty removed successfully");
      }
      return errorResponse(res, "Invalid delete request", 400);
    }

    // Registered user delete
    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
    if (!rows[0]) return errorResponse(res, "User not found", 404);

    if (rows[0].role === "student") {
      await deleteRegisteredStudent(id);
    } else if (rows[0].role === "faculty") {
      await deleteRegisteredFaculty(id);
    } else {
      // ✅ students / faculty table se bhi delete karo (FK constraint avoid)
      await db.query("DELETE FROM students WHERE user_id = ?", [id]);
      await db.query("DELETE FROM faculty  WHERE user_id = ?", [id]);
      await db.query("DELETE FROM users    WHERE id = ?",      [id]);
    }

    return successResponse(res, null, "User deleted successfully");
  } catch (err) {
    return errorResponse(res, err.message, err.statusCode || 500);
  }
};
// ─── ADMIN LOGIN ───────────────────────────────────────────────
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, "Email aur password required hain.", 400);
    }

    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ? AND role = 'admin' LIMIT 1",
      [email]
    );

    if (rows.length === 0) {
      return errorResponse(res, "Invalid email or password.", 401);
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return errorResponse(res, "Invalid email or password.", 401);
    }

    if (!process.env.JWT_SECRET) {
      return errorResponse(res, "Server configuration error.", 500);
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── VERIFY USER ───────────────────────────────────────────────
export const verifyUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);

    if (!rows[0]) {
      return errorResponse(res, "User not found", 404);
    }

    if (rows[0].is_verified) {
      return errorResponse(res, "User already verified", 400);
    }

    await db.query("UPDATE users SET is_verified = 1 WHERE id = ?", [id]);

    return successResponse(res, null, "User verified successfully");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── GET ALL NOTICES ───────────────────────────────────────────
export const getNotices = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM notices ORDER BY created_at DESC"
    );
    return successResponse(res, { notices: rows }, "Notices fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── ADD NOTICE ────────────────────────────────────────────────
export const addNotice = async (req, res) => {
  try {
    const { title, content, target } = req.body;

    if (!title || !content) {
      return errorResponse(res, "Title aur content required hain", 400);
    }

    const validTargets = ["all", "student", "faculty"];
    const finalTarget  = validTargets.includes(target) ? target : "all";

    const [result] = await db.query(
      "INSERT INTO notices (title, content, target, created_by) VALUES (?, ?, ?, ?)",
      [title, content, finalTarget, req.user.id]
    );

    return successResponse(
      res,
      { notice: { id: result.insertId, title, content, target: finalTarget } },
      "Notice published successfully",
      201
    );
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── DELETE NOTICE ─────────────────────────────────────────────
export const deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query("SELECT * FROM notices WHERE id = ?", [id]);
    if (!rows[0]) return errorResponse(res, "Notice not found", 404);

    await db.query("DELETE FROM notices WHERE id = ?", [id]);
    return successResponse(res, null, "Notice deleted successfully");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
