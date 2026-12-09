import db from "../../config/db.js";
import { successResponse, errorResponse } from "../../utils/apiResponse.js";
import { getGrade, calcSGPA } from "../../utils/gradeCalculator.js";

// ─── GET all pending/submitted batches ────────────────────────
export const getPendingBatches = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT rb.*, u.name AS faculty_name, u.email AS faculty_email
       FROM result_batches rb
       JOIN users u ON u.id = rb.faculty_id
       WHERE rb.status IN ('submitted', 'approved')
       ORDER BY rb.submitted_at DESC`
    );
    return successResponse(res, { batches: rows }, "Pending batches fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};


// ─── GET Admin Profile ────────────────────────────────────────
export const getAdminProfile = async (req, res) => {
  try {
    // Assuming req.user.id is populated by your auth middleware
    const [user] = await db.query(
      "SELECT id, name, email, role FROM users WHERE id = ?", 
      [req.user.id]
    );
    
    if (!user[0]) return errorResponse(res, "Admin not found", 404);
    
    return successResponse(res, { profile: user[0] }, "Profile fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};



// ─── PREVIEW batch (marks detail) ────────────────────────────
export const previewBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;

    const [batch]    = await db.query("SELECT * FROM result_batches WHERE id = ?", [batch_id]);
    const [subjects] = await db.query("SELECT * FROM result_subjects WHERE batch_id = ?", [batch_id]);
    const [marks]    = await db.query(
      `SELECT sm.*, u.name AS student_name, rs.subject_name, rs.max_marks
       FROM student_marks sm
       JOIN users u           ON u.id  = sm.student_id
       JOIN result_subjects rs ON rs.id = sm.subject_id
       WHERE sm.batch_id = ?
       ORDER BY u.name, rs.id`,
      [batch_id]
    );

    return successResponse(res, { batch: batch[0], subjects, marks }, "Preview fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── APPROVE batch ────────────────────────────────────────────
export const approveBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM result_batches WHERE id = ?",
      [batch_id]
    );
    if (!rows[0]) return errorResponse(res, "Batch not found", 404);
    if (rows[0].status !== "submitted")
      return errorResponse(res, "Only submitted batches can be approved", 400);

    // ✅ Approve + Publish ek saath
    await db.query(
      `UPDATE result_batches
       SET status = 'published',
           reviewed_at = NOW(),
           published_at = NOW()
       WHERE id = ?`,
      [batch_id]
    );

    return successResponse(res, null, "Batch approved & published ✅");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
// ─── REJECT batch ─────────────────────────────────────────────
export const rejectBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;
    const { reason }   = req.body;
    await db.query(
      `UPDATE result_batches
       SET status = 'rejected', rejection_reason = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [reason || "No reason provided", batch_id]
    );
    return successResponse(res, null, "Batch rejected");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ─── PUBLISH batch (auto calc SGPA/CGPA/Grades) ───────────────
export const publishBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;

    // Get all marks for this batch
    const [marks] = await db.query(
      `SELECT sm.student_id, sm.marks, rs.max_marks, rs.id AS subject_id
       FROM student_marks sm
       JOIN result_subjects rs ON rs.id = sm.subject_id
       WHERE sm.batch_id = ?`,
      [batch_id]
    );

    // Group by student
    const studentMap = {};
    for (const m of marks) {
      if (!studentMap[m.student_id]) studentMap[m.student_id] = [];
      studentMap[m.student_id].push(m);
    }

    // Calculate + insert results
    for (const [student_id, subs] of Object.entries(studentMap)) {
      // Update grades on each mark
      for (const sub of subs) {
        const { grade } = getGrade(sub.marks, sub.max_marks);
        await db.query(
          "UPDATE student_marks SET grade = ? WHERE batch_id = ? AND student_id = ? AND subject_id = ?",
          [grade, batch_id, student_id, sub.subject_id]
        );
      }

      const sgpa         = calcSGPA(subs);
      const total        = subs.reduce((s, x) => s + x.max_marks, 0);
      const obtained     = subs.reduce((s, x) => s + Number(x.marks), 0);
      const percentage   = +((obtained / total) * 100).toFixed(2);
      const hasFail      = subs.some((s) => getGrade(s.marks, s.max_marks).grade === "F");

      // CGPA = average of all published SGPAs for this student
      const [prevResults] = await db.query(
        `SELECT sgpa FROM student_results sr
         JOIN result_batches rb ON rb.id = sr.batch_id
         WHERE sr.student_id = ? AND rb.status = 'published'`,
        [student_id]
      );
      const allSgpas = [...prevResults.map((r) => r.sgpa), sgpa];
      const cgpa     = +(allSgpas.reduce((s, v) => s + v, 0) / allSgpas.length).toFixed(2);

      await db.query(
        `INSERT INTO student_results
           (batch_id, student_id, sgpa, cgpa, total_marks, obtained_marks, percentage, result_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           sgpa=VALUES(sgpa), cgpa=VALUES(cgpa),
           total_marks=VALUES(total_marks), obtained_marks=VALUES(obtained_marks),
           percentage=VALUES(percentage), result_status=VALUES(result_status)`,
        [batch_id, student_id, sgpa, cgpa, total, obtained, percentage, hasFail ? "fail" : "pass"]
      );
    }

    await db.query(
      `UPDATE result_batches SET status='published', published_at=NOW() WHERE id=?`,
      [batch_id]
    );

    return successResponse(res, null, "Results published successfully");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

