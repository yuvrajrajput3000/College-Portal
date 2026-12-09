import db from "../../config/db.js";
import { successResponse, errorResponse } from "../../utils/apiResponse.js";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/faculty/results/students
// ─────────────────────────────────────────────────────────────────────────────
export const getStudentList = async (req, res) => {
  try {
    const { branch, year, semester } = req.query;

    if (!branch || !year || !semester)
      return errorResponse(res, "branch, year and semester are required", 400);

    const [students] = await db.query(
      `SELECT
         u.id         AS student_id,
         u.name,
         u.email,
         s.student_id AS roll_no,
         s.branch,
         s.semester
       FROM  users u
       JOIN  students s ON s.user_id = u.id
       WHERE u.role     = 'student'
         AND s.branch   = ?
         AND s.semester = ?
       ORDER BY u.name ASC`,
      [branch, Number(semester)]
    );

    return successResponse(res, { students, total: students.length }, "Students fetched successfully");
  } catch (err) {
    console.error("[getStudentList]", err.message);
    return errorResponse(res, err.message, 500);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/faculty/results/draft
// marks[]: { student_id, subject_id (= subjects master id), marks }
// ─────────────────────────────────────────────────────────────────────────────
export const saveDraft = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const faculty_id = req.user.id;
    const { batch_id, course_type, course, branch, year, semester, marks } = req.body;

    if (!course_type || !course || !branch || !year || !semester)
      return errorResponse(res, "course_type, course, branch, year and semester are required", 400);

    if (!Array.isArray(marks))
      return errorResponse(res, "marks array is required", 400);

    let batchId = batch_id ?? null;

    if (batchId) {
      const [ownedBatches] = await conn.query(
        `SELECT id FROM result_batches WHERE id = ? AND faculty_id = ?`,
        [batchId, faculty_id]
      );

      if (ownedBatches.length === 0) {
        await conn.rollback();
        return errorResponse(res, "Batch not found", 404);
      }
    }

    // ── Create new batch ──────────────────────────────────────
    if (!batchId) {
      const [subjects] = await conn.query(
        `SELECT id, subject_code, subject_name, max_marks, credits
         FROM   subjects
         WHERE  course_type = ? AND course = ? AND branch = ?
           AND  year = ? AND semester = ?
         ORDER  BY subject_code ASC`,
        [course_type, course, branch, Number(year), Number(semester)]
      );

      if (subjects.length === 0) {
        await conn.rollback();
        return errorResponse(res, "No subjects found for selected filters. Please contact admin.", 404);
      }

      const [batchResult] = await conn.query(
        `INSERT INTO result_batches
           (faculty_id, course_type, course, branch, year, semester, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'draft', NOW())`,
        [faculty_id, course_type, course, branch, Number(year), Number(semester)]
      );
      batchId = batchResult.insertId;

      const subjectRows = subjects.map(s => [
        batchId,
        s.subject_code,
        s.subject_name,
        s.max_marks,
        s.credits ?? 3,
        s.id,           // subject_ref_id = subjects master id
      ]);

      await conn.query(
        `INSERT INTO result_subjects
           (batch_id, subject_code, subject_name, max_marks, credits, subject_ref_id)
         VALUES ?`,
        [subjectRows]
      );
    }

    // ── 🔑 KEY FIX: subjects.id (frontend) → result_subjects.id (DB) ─
    // Frontend marks[].subject_id = subjects master id  (e.g. 26, 27)
    // student_marks.subject_id    = result_subjects.id  (e.g.  1,  2)
    const [resultSubjects] = await conn.query(
      `SELECT id, subject_ref_id FROM result_subjects WHERE batch_id = ?`,
      [batchId]
    );

    const subjectIdMap = Object.fromEntries(
      resultSubjects.map(rs => [rs.subject_ref_id, rs.id])
    );

    // ── Upsert marks ──────────────────────────────────────────
    const validMarks = marks.filter(
      m =>
        m.student_id &&
        m.subject_id &&
        m.marks !== null &&
        m.marks !== undefined &&
        m.marks !== ""
    );

    for (const m of validMarks) {
      const rsId = subjectIdMap[m.subject_id]; // 26 → 1, 27 → 2 ...

      if (!rsId) {
        console.warn(`[saveDraft] Skipping — no mapping for subject_id: ${m.subject_id}`);
        continue;
      }

      await conn.query(
        `INSERT INTO student_marks (batch_id, student_id, subject_id, marks)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE marks = VALUES(marks), updated_at = NOW()`,
        [batchId, m.student_id, rsId, Number(m.marks)]
      );
    }

    await conn.commit();
    return successResponse(res, { batch_id: batchId }, "Draft saved successfully");
  } catch (err) {
    await conn.rollback();
    console.error("[saveDraft]", err.message);
    return errorResponse(res, err.message, 500);
  } finally {
    conn.release();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/faculty/results/:batch_id/submit
// ─────────────────────────────────────────────────────────────────────────────
export const submitBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;
    const faculty_id   = req.user.id;

    const [[batch]] = await db.query(
      `SELECT * FROM result_batches WHERE id = ? AND faculty_id = ?`,
      [batch_id, faculty_id]
    );

    if (!batch)
      return errorResponse(res, "Batch not found", 404);
    if (batch.status !== "draft")
      return errorResponse(res, "Only draft batches can be submitted", 400);

    const [students] = await db.query(
      `SELECT DISTINCT student_id FROM student_marks WHERE batch_id = ?`,
      [batch_id]
    );
    const [subjects] = await db.query(
      `SELECT id AS subject_id FROM result_subjects WHERE batch_id = ?`,
      [batch_id]
    );

    if (students.length === 0)
      return errorResponse(res, "No marks found. Please save draft first.", 400);

    const missing = [];
    for (const { student_id } of students) {
      for (const { subject_id } of subjects) {
        const [[row]] = await db.query(
          `SELECT id FROM student_marks
           WHERE  batch_id = ? AND student_id = ? AND subject_id = ?
             AND  marks IS NOT NULL`,
          [batch_id, student_id, subject_id]
        );
        if (!row) missing.push({ student_id, subject_id });
      }
    }

    if (missing.length > 0) {
      return res.status(400).json({
        success : false,
        message : `Submission blocked — ${missing.length} mark(s) missing.`,
        data    : null,
        missing,
      });
    }

    await db.query(
      `UPDATE result_batches SET status = 'submitted', submitted_at = NOW() WHERE id = ?`,
      [batch_id]
    );

    return successResponse(res, { batch_id: Number(batch_id) }, "Batch submitted for review successfully");
  } catch (err) {
    console.error("[submitBatch]", err.message);
    return errorResponse(res, err.message, 500);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/faculty/results/batches
// ─────────────────────────────────────────────────────────────────────────────
export const getMyBatches = async (req, res) => {
  try {
    const [batches] = await db.query(
      `SELECT
         id, course_type, course, branch, year, semester,
         status, created_at, submitted_at
       FROM   result_batches
       WHERE  faculty_id = ?
       ORDER  BY created_at DESC`,
      [req.user.id]
    );

    return successResponse(res, { batches, total: batches.length }, "Batches fetched successfully");
  } catch (err) {
    console.error("[getMyBatches]", err.message);
    return errorResponse(res, err.message, 500);
  }
};
