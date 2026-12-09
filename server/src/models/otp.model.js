import db from "../config/db.js";

// ─── CREATE OTP ────────────────────────────────────────────────
export const createOtp = async ({ email, otp, role, student_id, password }) => {
  // Delete any existing unused OTP for this email first
  await db.query(
    "DELETE FROM email_otps WHERE email = ? AND is_used = FALSE",
    [email]
  );

  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
  const sql = `
    INSERT INTO email_otps (email, otp, role, student_id, password, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const [result] = await db.query(sql, [
    email, otp, role, student_id, password, expiresAt
  ]);
  return result;
};

// ─── FIND VALID OTP ────────────────────────────────────────────
export const findValidOtp = async (email, otp) => {
  const sql = `
    SELECT * FROM email_otps
    WHERE email     = ?
      AND otp       = ?
      AND is_used   = FALSE
      AND expires_at > NOW()
    ORDER BY created_at DESC
    LIMIT 1
  `;
  const [rows] = await db.query(sql, [email, otp]);
  return rows[0] ?? null;
};

// ─── MARK OTP AS USED ──────────────────────────────────────────
export const markOtpUsed = async (id) => {
  await db.query(
    "UPDATE email_otps SET is_used = TRUE WHERE id = ?",
    [id]
  );
};