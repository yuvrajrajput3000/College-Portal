import bcrypt      from "bcrypt";
import jwt         from "jsonwebtoken";
import crypto      from "crypto";
import db          from "../config/db.js";

import { createUser, findUserByEmail, findUserById, deleteUserByEmail }
  from "../models/user.model.js";

import {
  createStudent,
  getStudentWithUser,
  findApprovedStudent,
  markStudentRegistered,
  unmarkStudentRegistered,
} from "../models/students/Student.model.js";

import {
  createFaculty,
  getFacultyWithUser,
  findApprovedFaculty,
  markFacultyRegistered,
  unmarkFacultyRegistered,
} from "../models/faculty/Faculty.model.js";

import { createOtp, findValidOtp, markOtpUsed }
  from "../models/otp.model.js";

import { sendOtpEmail, sendPasswordResetEmail }
  from "./email.service.js";

// ─── Constants ─────────────────────────────────────────────────
const SALT_ROUNDS = 12;
const JWT_EXPIRY  = process.env.JWT_EXPIRES_IN || "7d";
const AUTH_ERROR  = "Invalid credentials";
const VALID_ROLES = ["student", "faculty"];

// ─── Helpers ───────────────────────────────────────────────────
const generateToken  = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: JWT_EXPIRY });

const generateOtp    = () =>
  crypto.randomInt(100000, 999999).toString();

const stripSensitive = ({ password, is_active, updated_at, ...rest }) => rest;

// ─── STEP 1: SIGNUP REQUEST → validate + send OTP ──────────────
export const signupRequest = async ({ name, email, password, role, student_id }) => {
  console.log("Signup request:", email, role, student_id);

  if (!email || !password || !role || !student_id) {
    throw new Error("All fields are required");
  }

  if (role === "admin") {
    throw new Error("Admin accounts cannot be self-registered");
  }

  if (!VALID_ROLES.includes(role)) {
    throw new Error("Invalid role selected");
  }

  const cleanEmail = email.toLowerCase().trim();
  const cleanId    = student_id.trim();

  // Email already registered?
  const existingUser = await findUserByEmail(cleanEmail);
  if (existingUser) {
    if (existingUser.is_verified) {
      throw new Error("Email already registered");
    }
    // Unverified partial record from a previous attempt — remove it
    await deleteUserByEmail(cleanEmail);
  }

  // Check approved list
  let approvedRecord;
  if (role === "student") {
    approvedRecord = await findApprovedStudent(cleanId, cleanEmail);
  } else {
    approvedRecord = await findApprovedFaculty(cleanId, cleanEmail);
  }

  if (!approvedRecord) {
    throw new Error("Your ID or email is not registered with the institution");
  }

  if (approvedRecord.is_registered) {
    // Check if a verified user actually exists for this email
    // If not, the is_registered flag is stale from a failed/incomplete signup
    const verifiedUser = await findUserByEmail(cleanEmail);
    if (verifiedUser && verifiedUser.is_verified) {
      throw new Error("An account already exists for this ID. Please login.");
    }
    // Stale flag — reset it so signup can proceed
    if (verifiedUser && !verifiedUser.is_verified) {
      await deleteUserByEmail(cleanEmail);
    }
    if (role === "student") {
      await unmarkStudentRegistered(cleanId);
    } else {
      await unmarkFacultyRegistered(cleanId);
    }
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const otp = generateOtp();
  await createOtp({
    email:      cleanEmail,
    otp,
    role,
    student_id: cleanId,
    password:   hashedPassword,
  });

  await sendOtpEmail(cleanEmail, otp, approvedRecord.name);

  return { message: "OTP sent to your registered email. Valid for 10 minutes." };
};

// ─── STEP 2: VERIFY OTP → create account ───────────────────────
export const verifyOtpAndSignup = async ({ email, otp }) => {
  if (!email || !otp) throw new Error("Email and OTP are required");

  const cleanEmail = email.toLowerCase().trim();

  const otpRecord = await findValidOtp(cleanEmail, otp.trim());
  if (!otpRecord) throw new Error("Invalid or expired OTP");

  // Get name from approved table
  let approvedRecord;
  if (otpRecord.role === "student") {
    approvedRecord = await findApprovedStudent(otpRecord.student_id, cleanEmail);
  } else {
    approvedRecord = await findApprovedFaculty(otpRecord.student_id, cleanEmail);
  }

  // Create user account
  const result = await createUser({
    name:     approvedRecord.name,
    email:    cleanEmail,
    password: otpRecord.password,
    role:     otpRecord.role,
  });

  const user_id = result.insertId;

  // Create role profile
  if (otpRecord.role === "student") {
    await createStudent({
      user_id,
      student_id: otpRecord.student_id,
      semester:   approvedRecord.semester,
      branch:     approvedRecord.branch,
    });
    await markStudentRegistered(otpRecord.student_id);

  } else {
    await createFaculty({
      user_id,
      faculty_id:  otpRecord.student_id,
      department:  approvedRecord.department,
      designation: approvedRecord.designation,
    });
    await markFacultyRegistered(otpRecord.student_id);
  }

  await markOtpUsed(otpRecord.id);

  // Generate token and fetch full profile so user is logged in immediately
  const token = generateToken(user_id, otpRecord.role);

  let profile;
  if (otpRecord.role === "student") {
    profile = await getStudentWithUser(user_id);
  } else {
    profile = await getFacultyWithUser(user_id);
  }

  return {
    message: "Account created successfully!",
    token,
    user: stripSensitive(profile || { id: user_id, name: approvedRecord.name, email: cleanEmail, role: otpRecord.role }),
  };
};

// ─── LOGIN ─────────────────────────────────────────────────────
export const loginUser = async ({ email, password, role }) => {
  if (!email || !password || !role) {
    throw new Error("All fields are required");
  }

  const user = await findUserByEmail(email.toLowerCase().trim());
  if (!user)              throw new Error(AUTH_ERROR);
  if (user.role !== role) throw new Error(AUTH_ERROR);
  if (!user.is_active)    throw new Error("Account is deactivated. Contact your administrator.");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error(AUTH_ERROR);

  let profile;
  if (role === "student")      profile = await getStudentWithUser(user.id);
  else if (role === "faculty") profile = await getFacultyWithUser(user.id);
  else                         profile = user;

  const token = generateToken(user.id, user.role);
  return { user: stripSensitive(profile), token };
};

// ─── GET ME ────────────────────────────────────────────────────
export const getMeUser = async ({ id, role }) => {
  let profile;
  if (role === "student")      profile = await getStudentWithUser(id);
  else if (role === "faculty") profile = await getFacultyWithUser(id);
  else                         profile = await findUserById(id);

  if (!profile) throw new Error("User not found");
  return stripSensitive(profile);
};

// ─── SET PASSWORD ───────────────────────────────────────────────
export const forgotPasswordService = async ({ email }) => {
  if (!email) throw new Error("Email is required");

  const cleanEmail = email.toLowerCase().trim();
  const user = await findUserByEmail(cleanEmail);
  if (!user) throw new Error("User not found");

  const otp = generateOtp();
  await createOtp({
    email: cleanEmail,
    otp,
    role: user.role,
    student_id: user.institution_id || String(user.id),
    password: "PASSWORD_RESET",
  });

  await sendPasswordResetEmail(cleanEmail, otp, user.name);
  return { message: "Password reset OTP sent to your email." };
};

export const setPasswordService = async ({ email, otp, newPassword, reset = false }) => {
  if (!email || !otp || !newPassword) {
    throw new Error("Email, OTP aur new password required hain.");
  }

  if (newPassword.length < 6) {
    throw new Error("Password kam se kam 6 characters ka hona chahiye.");
  }

  const cleanEmail = email.toLowerCase().trim();

  const user = await findUserByEmail(cleanEmail);
  if (!user) throw new Error("User not found. Admin se contact karo.");

  if (user.password && !reset) {
    throw new Error("Password already set hai. 'Forgot Password' use karo.");
  }

  const otpRecord = await findValidOtp(cleanEmail, otp.trim());
  if (!otpRecord) throw new Error("Invalid ya expired OTP. Dobara try karo.");

  const hashed = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await db.query(
    "UPDATE users SET password = ?, is_verified = 1 WHERE email = ?",
    [hashed, cleanEmail]
  );

  await markOtpUsed(otpRecord.id);

  return { message: "Password set ho gaya! Ab login karo. 🎉" };
};
