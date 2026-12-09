import db from "../config/db.js";

export const createUser = async ({ name, email, password = null, role, institution_id = null }) => {
  const [result] = await db.query(
    `INSERT INTO users (name, email, password, role, institution_id) VALUES (?, ?, ?, ?, ?)`,
    [name, email, password, role, institution_id]
  );
  return result;
};

export const findUserByEmail = async (email) => {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0] ?? null;
};

export const findUserById = async (id, database = db) => {
  const [rows] = await database.query("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0] ?? null;
};

export const deleteUserById = async (id, database = db) => {
  await database.query("DELETE FROM users WHERE id = ?", [id]);
};

export const deleteUserByEmail = async (email) => {
  await db.query("DELETE FROM users WHERE email = ?", [email]);
};
