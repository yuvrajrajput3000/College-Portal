import crypto from "crypto";

export const generateOTP = () => {
  // Cryptographically secure OTP (better than Math.random)
  return crypto.randomInt(100000, 999999).toString();
};

export const getOTPExpiry = (minutes = 10) => {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + minutes);
  return expiry; // Store this in email_otps.expires_at
};