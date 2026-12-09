import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

console.log("📧 EMAIL_USER:", process.env.EMAIL_USER);
console.log("📧 EMAIL_PASS:", process.env.EMAIL_PASS ? "✅ loaded" : "❌ undefined");
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── SEND OTP EMAIL ────────────────────────────────────────────
export const sendOtpEmail = async (email, otp, name) => {
  try {
    const info = await transporter.sendMail({
      
      from:    `"College Portal" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: "Your Signup Verification OTP",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="background-color: #f9fafb; padding: 20px;">
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
            <h2 style="color: #3b82f6; margin-top: 0;">Verify Your Email</h2>
            <p style="color: #374151; font-size: 16px;">Hello <strong>${name}</strong>,</p>
            <p style="color: #374151; font-size: 16px;">Your OTP for College Portal signup is:</p>
            <div style="
              font-size: 36px;
              font-weight: bold;
              letter-spacing: 10px;
              color: #1e40af;
              background: #eff6ff;
              border-radius: 8px;
              padding: 16px 24px;
              text-align: center;
              margin: 24px 0;
            ">${otp}</div>
            <p style="color: #374151; font-size: 16px;">This OTP is valid for <strong>10 minutes</strong>.</p>
            <p style="color: #6b7280; font-size: 14px;">If you did not request this, please ignore this email.</p>
          </div>
        </body>
        </html>
      `,
    });
    console.log(`✅ OTP email sent to ${email} → ${info.messageId}`);
  } catch (err) {
    console.error("❌ Email send failed:", err.message);
    throw new Error("Failed to send OTP email");
  }
};

export const sendPasswordResetEmail = async (email, otp, name) => {
  try {
    const info = await transporter.sendMail({
      from:    `"College Portal" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: "Your College Portal Password Reset OTP",
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="background-color: #f9fafb; padding: 20px;">
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; background-color: #ffffff; padding: 30px; border-radius: 10px;">
            <h2 style="color: #3b82f6; margin-top: 0;">Reset Your Password</h2>
            <p style="color: #374151; font-size: 16px;">Hello <strong>${name || "there"}</strong>,</p>
            <p style="color: #374151; font-size: 16px;">Your password reset OTP is:</p>
            <div style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #1e40af; background: #eff6ff; border-radius: 8px; padding: 16px 24px; text-align: center; margin: 24px 0;">${otp}</div>
            <p style="color: #374151; font-size: 16px;">This OTP is valid for <strong>10 minutes</strong>.</p>
            <p style="color: #6b7280; font-size: 14px;">If you did not request this, please ignore this email.</p>
          </div>
        </body>
        </html>
      `,
    });
    console.log(`✅ Password reset email sent to ${email} → ${info.messageId}`);
  } catch (err) {
    console.error("❌ Password reset email failed:", err.message);
    throw new Error("Failed to send password reset email");
  }
};

