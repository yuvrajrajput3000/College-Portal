import db from "../../config/db.js";

export const createStudent = async ({ user_id, student_id, semester = null, branch = null }) => {
  const [result] = await db.query(
    `INSERT INTO students (user_id, student_id, semester, branch) VALUES (?, ?, ?, ?)`,
    [user_id, student_id, semester, branch]
  );
  return result;
};

export const findStudentByUserId = async (user_id, database = db) => {
  const [rows] = await database.query("SELECT * FROM students WHERE user_id = ?", [user_id]);
  return rows[0];
};

export const deleteStudentByUserId = async (user_id, database = db) => {
  await database.query("DELETE FROM students WHERE user_id = ?", [user_id]);
};

export const findStudentByStudentId = async (student_id) => {
  const [rows] = await db.query("SELECT * FROM students WHERE student_id = ?", [student_id]);
  return rows[0];
};

export const getStudentWithUser = async (user_id) => {
  const sql = `
    SELECT
      u.id AS user_id, u.name, u.email, u.role, u.is_active, u.created_at,
      s.id AS student_id_pk, s.student_id, s.semester, s.branch,
      s.phone, s.guardian_name, s.relation, s.guardian_phone, s.guardian_email
    FROM users u
    JOIN students s ON s.user_id = u.id
    WHERE u.id = ?
  `;
  const [rows] = await db.query(sql, [user_id]);
  return rows[0];
};

export const updateStudent = async (user_id, { semester, branch }) => {
  const [result] = await db.query(
    `UPDATE students SET semester = ?, branch = ? WHERE user_id = ?`,
    [semester, branch, user_id]
  );
  return result;
};

// ✅ NEW — approved_students ke liye
export const findApprovedStudent = async (student_id, email) => {
  const [rows] = await db.query(
    `SELECT * FROM approved_students WHERE student_id = ? AND email = ?`,
    [student_id, email]
  );
  return rows[0] ?? null;
};

export const markStudentRegistered = async (student_id) => {
  await db.query(
    `UPDATE approved_students SET is_registered = 1 WHERE student_id = ?`,
    [student_id]
  );
};

export const unmarkStudentRegistered = async (student_id, database = db) => {
  await database.query(
    `UPDATE approved_students SET is_registered = 0 WHERE student_id = ?`,
    [student_id]
  );
};
