import db from "../../config/db.js";
import { successResponse, errorResponse } from "../../utils/apiResponse.js";

export const getMyResults = async (req, res) => {
  try {
    const user_id = req.user.id;

    // Step 2: Student ke published batches fetch karo
    const [batches] = await db.query(
      `SELECT DISTINCT rb.id AS batch_id, rb.course, rb.branch,
              rb.year, rb.semester, rb.course_type, rb.published_at
       FROM result_batches rb
       JOIN student_marks sm ON sm.batch_id = rb.id
       WHERE sm.student_id = ? AND rb.status = 'published'
       ORDER BY rb.year ASC, rb.semester ASC`,
      [user_id]
    );

    // Step 3: Har batch ke marks + SGPA calculate karo
    for (const batch of batches) {
      const [marks] = await db.query(
        `SELECT sm.marks, rs.subject_name, rs.subject_code, rs.max_marks
         FROM student_marks sm
         JOIN result_subjects rs ON rs.id = sm.subject_id
         WHERE sm.batch_id = ? AND sm.student_id = ?`,
        [batch.batch_id, user_id]
      );

      batch.subjects = marks;

      // Calculate totals
      const totalMarks    = marks.reduce((s, m) => s + m.max_marks, 0);
      const obtainedMarks = marks.reduce((s, m) => s + m.marks, 0);
      const percentage    = totalMarks > 0
        ? parseFloat(((obtainedMarks / totalMarks) * 100).toFixed(2))
        : 0;

      // SGPA calculate karo
      const gradePoints = marks.map(m => {
        const pct = (m.marks / m.max_marks) * 100;
        if (pct >= 90) return 10;
        if (pct >= 80) return 9;
        if (pct >= 70) return 8;
        if (pct >= 60) return 7;
        if (pct >= 50) return 6;
        if (pct >= 40) return 5;
        return 0;
      });

      const sgpa = marks.length > 0
        ? parseFloat((gradePoints.reduce((a, b) => a + b, 0) / marks.length).toFixed(2))
        : 0;

      batch.total_marks    = totalMarks;
      batch.obtained_marks = obtainedMarks;
      batch.percentage     = percentage;
      batch.sgpa           = sgpa;
      batch.result_status  = marks.some(m => (m.marks / m.max_marks) * 100 < 40)
        ? "fail"
        : "pass";
    }

    // Step 4: Overall CGPA — last batch ka SGPA nahi, sab ka average
    const cgpa = batches.length > 0
      ? parseFloat(
          (batches.reduce((s, b) => s + b.sgpa, 0) / batches.length).toFixed(2)
        )
      : null;

    // CGPA har result object me add karo (frontend last wala use karta hai)
    batches.forEach(b => { b.cgpa = cgpa; });

    return successResponse(res, { results: batches }, "Results fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};