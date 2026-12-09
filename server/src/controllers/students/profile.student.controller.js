import crypto from "crypto";
import bcrypt from "bcryptjs";
import db from "../../config/db.js";
import { createOtp, findValidOtp, markOtpUsed } from "../../models/otp.model.js";
import { sendOtpEmail } from "../../services/email.service.js";

const SALT_ROUNDS = 12;

const generateOtp = () => crypto.randomInt(100000, 999999).toString();

export const requestOtp = async (req, res) => {
    try {
        const { email } = req.body;
        const user = req.user; // injected by verifyToken middleware
        
        if (!email) return res.status(400).json({ success: false, message: "Email required", data: null });
        
        const [users] = await db.query(
            "SELECT email, name FROM users WHERE id = ? AND role = 'student'",
            [user.id]
        );
        if (!users || users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found", data: null });
        }

        const accountEmail = users[0].email.trim().toLowerCase();
        if (email.trim().toLowerCase() !== accountEmail) {
            return res.status(403).json({
                success: false,
                message: "Email does not match authenticated user",
                data: null,
            });
        }

        const otp = generateOtp();
        await createOtp({
            email: users[0].email,
            otp,
            role: user.role || "student",
            student_id: "PASSWORD_RESET", // Mock or generic value
            password: "", // Not used here
        });
        
        await sendOtpEmail(users[0].email, otp, users[0].name || user.name || "Student");
        
        return res.status(200).json({ 
            success: true, 
            message: "OTP sent to your email",
            data: null,
            otp: otp // Always send OTP back for this mock dev environment as requested
        });
    } catch (err) {
        console.error("requestOtp Error:", err);
        return res.status(500).json({ success: false, message: err.message, data: null });
    }
};

export const verifyOtp = async (req, res) => {
    try {
        const { otp, new_password, confirm_password } = req.body;
        const user = req.user;
        
        if (new_password !== confirm_password) {
            return res.status(400).json({ success: false, message: "Passwords do not match", data: null });
        }
        if (new_password.length < 6) {
            return res.status(400).json({ success: false, message: "Password too short", data: null });
        }
        
        // Find valid OTP for the user's email
        // Note: The frontend sends `user.email` to request-otp, but we verify against `user.email` from `req.user`
        // However, `req.user` in verifyToken might only contain `id` and `role`.
        // Wait, does verifyToken attach `req.user.email`? Let's check auth.middleware.js.
        // If not, we might need to look up the user email.
        
        const [users] = await db.query("SELECT email FROM users WHERE id = ?", [user.id]);
        if (!users || users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found", data: null });
        }
        const userEmail = users[0].email;
        
        const otpRecord = await findValidOtp(userEmail, otp);
        if (!otpRecord) return res.status(400).json({ success: false, message: "Invalid or expired OTP", data: null });
        
        const hashedPassword = await bcrypt.hash(new_password, SALT_ROUNDS);
        await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, user.id]);
        await markOtpUsed(otpRecord.id);
        
        return res.status(200).json({ success: true, message: "Password updated successfully", data: null });
    } catch (err) {
        console.error("verifyOtp Error:", err);
        return res.status(500).json({ success: false, message: err.message, data: null });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;
        const user = req.user;
        
        if (!name) return res.status(400).json({ success: false, message: "Name is required", data: null });
        
        // Update user name in users table
        await db.query("UPDATE users SET name = ? WHERE id = ?", [name, user.id]);
        
        // Update phone in students table
        if (phone !== undefined) {
            await db.query("UPDATE students SET phone = ? WHERE user_id = ?", [phone, user.id]);
        }
        
        return res.status(200).json({ success: true, message: "Profile updated successfully.", data: null });
    } catch (err) {
        console.error("updateProfile Error:", err);
        return res.status(500).json({ success: false, message: err.message, data: null });
    }
};

export const updateEmergency = async (req, res) => {
    try {
        const { guardianName, relation, guardianPhone, guardianEmail } = req.body;
        const user = req.user;
        
        await db.query(
            "UPDATE students SET guardian_name = ?, relation = ?, guardian_phone = ?, guardian_email = ? WHERE user_id = ?",
            [guardianName, relation, guardianPhone, guardianEmail, user.id]
        );
        
        return res.status(200).json({ success: true, message: "Emergency contact updated.", data: null });
    } catch (err) {
        console.error("updateEmergency Error:", err);
        return res.status(500).json({ success: false, message: err.message, data: null });
    }
};
