import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { AuthPageLayout, labelCls } from "./AuthUI";

const VerifyOtp = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();

  // email + role signup wale page se state me aana chahiye
  const { email, name, role, student_id, password } = location.state || {};

  useEffect(() => {
    if (!email) navigate("/signup");
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer === 0) return;
    const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // sirf digit allow karo
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(
        `http://localhost:5000/api/auth/verify-otp`,
        { email, otp: otpCode }
      );
      const { token, user } = res.data.data;
      localStorage.setItem("token", token);
      // Role ke hisaab se redirect karo
      if (user.role === "admin") navigate("/admin/dashboard");
      else if (user.role === "faculty") navigate("/faculty/dashboard");
      else navigate("/student/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");
    try {
      await axios.post(`http://localhost:5000/api/auth/signup`, {
        name, email, role, student_id, password,
      });
      setResendTimer(60);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      // 409 means user already exists but backend refreshed the OTP row,
      // so treat it as a successful resend instead of showing an error.
      if (err.response?.status === 409) {
        setResendTimer(60);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
        setError(""); // clear any previous error
      } else {
        setError(err.response?.data?.message || "Failed to resend OTP.");
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthPageLayout showMarquee={false} borderVariant="silver">
      {/* EMAIL ICON */}
      <div className="flex justify-center mb-4">
        <div
          className="p-3.5 rounded-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(66,133,244,0.15), rgba(52,168,83,0.1))",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <svg className="w-7 h-7 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
      </div>

      {/* HEADER */}
      <div className="text-center mb-5">
        <h1 className="text-white text-xl font-semibold tracking-tight">
          Verify your email
        </h1>
        <p className="text-white/35 text-xs mt-1.5">
          We sent a 6-digit OTP to{" "}
          <span className="text-white/60 font-medium">{email}</span>
        </p>
      </div>

      {/* OTP BOXES */}
      <div className="flex gap-2.5 justify-center mb-4" onPaste={handlePaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => (inputRefs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className={`w-10 h-11 text-center text-lg font-bold rounded-[10px]
              outline-none transition-all duration-200
              bg-white/[0.03] text-white
              ${
                digit
                  ? "border-2 border-white/20 shadow-[0_0_12px_rgba(66,133,244,0.15)]"
                  : "border border-white/[0.08]"
              }
              focus:border-white/30 focus:shadow-[0_0_16px_rgba(66,133,244,0.2)]`}
          />
        ))}
      </div>

      {/* ERROR */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2"
          >
            <p className="text-xs text-red-400 text-center">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VERIFY BUTTON */}
      <motion.button
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleVerify}
        disabled={loading || otp.join("").length !== 6}
        className="w-full relative overflow-hidden
        rounded-[10px]
        border border-white/10
        bg-gradient-to-tr from-[#111111] via-[#222222] to-[#111111]
        py-2.5 text-[13px] font-semibold text-white
        shadow-[0_4px_20px_rgba(0,0,0,0.5)]
        transition disabled:opacity-50 mt-1"
      >
        <div
          className="absolute inset-0 translate-x-[-100%]
          hover:translate-x-[100%]
          transition-transform duration-1000
          bg-gradient-to-r from-transparent via-white/10 to-transparent"
        />
        <span className="relative z-10 flex items-center justify-center gap-2">
          {loading ? (
            <>
              <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Verifying...
            </>
          ) : (
            "Verify OTP"
          )}
        </span>
      </motion.button>

      {/* RESEND */}
      <p className="text-center text-xs text-white/30 mt-4">
        Didn't receive the code?{" "}
        {resendTimer > 0 ? (
          <span className="text-white/20">Resend in {resendTimer}s</span>
        ) : (
          <button
            onClick={handleResend}
            disabled={resending}
            className="text-white/60 hover:text-white underline underline-offset-4 decoration-white/20 font-medium transition disabled:opacity-50"
          >
            {resending ? "Sending..." : "Resend OTP"}
          </button>
        )}
      </p>

      {/* BACK TO SIGNUP */}
      <p className="text-center text-xs text-white/25 mt-3">
        <button
          onClick={() => navigate("/signup")}
          className="hover:text-white/60 underline underline-offset-4 decoration-white/15 transition"
        >
          ← Back to Sign Up
        </button>
      </p>
    </AuthPageLayout>
  );
};

export default VerifyOtp;