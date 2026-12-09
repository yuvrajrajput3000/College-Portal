import db from "../../config/db.js";

export const createFaculty = async ({ user_id, faculty_id, department = null, designation = null }) => {
  const [result] = await db.query(
    `INSERT INTO faculty (user_id, faculty_id, department, designation) VALUES (?, ?, ?, ?)`,
    [user_id, faculty_id, department, designation]
  );
  return result;
};

export const findFacultyByUserId = async (user_id, database = db) => {
  const [rows] = await database.query("SELECT * FROM faculty WHERE user_id = ?", [user_id]);
  return rows[0];
};

export const deleteFacultyByUserId = async (user_id, database = db) => {
  await database.query("DELETE FROM faculty WHERE user_id = ?", [user_id]);
};

export const findFacultyByFacultyId = async (faculty_id) => {
  const [rows] = await db.query("SELECT * FROM faculty WHERE faculty_id = ?", [faculty_id]);
  return rows[0];
};

export const getFacultyWithUser = async (user_id) => {
  const sql = `
    SELECT
      u.id AS user_id, u.name, u.email, u.role, u.is_active, u.created_at,
      f.id AS faculty_id_pk, f.faculty_id, f.department, f.designation
    FROM users u
    JOIN faculty f ON f.user_id = u.id
    WHERE u.id = ?
  `;
  const [rows] = await db.query(sql, [user_id]);
  return rows[0];
};

export const updateFaculty = async (user_id, { department, designation }) => {
  const [result] = await db.query(
    `UPDATE faculty SET department = ?, designation = ? WHERE user_id = ?`,
    [department, designation, user_id]
  );
  return result;
};

export const findApprovedFaculty = async (faculty_id, email) => {
  const [rows] = await db.query(
    `SELECT * FROM approved_faculty WHERE faculty_id = ? AND email = ?`,
    [faculty_id, email]
  );
  return rows[0] ?? null;
};

export const markFacultyRegistered = async (faculty_id) => {
  await db.query(
    `UPDATE approved_faculty SET is_registered = 1 WHERE faculty_id = ?`,
    [faculty_id]
  );
};

export const unmarkFacultyRegistered = async (faculty_id, database = db) => {
  await database.query(
    `UPDATE approved_faculty SET is_registered = 0 WHERE faculty_id = ?`,
    [faculty_id]
  );
};
