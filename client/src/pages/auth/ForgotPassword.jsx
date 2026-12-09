import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step,        setStep]        = useState(1);
  const [email,       setEmail]       = useState("");
  const [otp,         setOtp]         = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message,     setMessage]     = useState("");
  const [error,       setError]       = useState("");
  const [isLoading,   setIsLoading]   = useState(false);

  const handleSendLink = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/forgot-password",
        { email }
      );
      setMessage(res.data.message);
      setError("");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setMessage("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/set-password",
        { email, otp, newPassword, reset: true }
      );
      setMessage(res.data.message);
      setError("");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // ✅ Solid bg — no backdrop-blur for fast paint
    <section className="min-h-screen flex items-center justify-center
      bg-gray-50 dark:bg-gray-950
      px-6 transition-colors duration-300"
    >
      {/* ❌ Removed duplicate theme toggle */}

      <div className="w-full max-w-md rounded-2xl shadow-lg p-8 space-y-6
        bg-white dark:bg-gray-900
        border border-gray-200 dark:border-gray-800
        transition-colors duration-300"
        style={{ willChange: "transform" }}
      >

        {/* ── Back Button ── */}
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-1.5 text-sm
            text-gray-400 hover:text-gray-700 dark:hover:text-white
            transition-colors duration-200"
        >
          ← Back to Login
        </button>

        {/* ── Step Indicator ── */}
        <div className="flex items-center gap-2">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors duration-300
                ${step >= s
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-400"
                }`}
              >
                {step > s ? "✓" : s}
              </div>
              {s < 2 && (
                <div className={`h-0.5 w-8 rounded transition-colors duration-300
                  ${step > s ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"}`}
                />
              )}
            </div>
          ))}
          <span className="text-xs text-gray-400 dark:text-gray-500 ml-2">
            {step === 1 ? "Enter email" : "Reset password"}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          {step === 1 ? "Forgot Password?" : "Set New Password"}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 -mt-4">
           {step === 1
             ? "Enter your registered email and we'll send a reset OTP."
             : `Reset OTP sent to ${email}. Enter it with your new password.`
          }
        </p>

        {message && (
          <p className="text-sm text-green-600 dark:text-green-400
            bg-green-50 dark:bg-green-500/10
            border border-green-200 dark:border-green-500/30
            rounded-lg px-4 py-2.5 text-center">
            {message}
          </p>
        )}
        {error && (
          <p className="text-sm text-red-500 dark:text-red-400
            bg-red-50 dark:bg-red-500/10
            border border-red-200 dark:border-red-500/30
            rounded-lg px-4 py-2.5 text-center">
            {error}
          </p>
        )}

        {step === 1 && (
          <form onSubmit={handleSendLink} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm text-gray-600 dark:text-gray-300">Email address</label>
              <input
                type="email" placeholder="name@college.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl text-sm
                  bg-gray-50 dark:bg-gray-800
                  border border-gray-200 dark:border-gray-700
                  text-gray-800 dark:text-white
                  placeholder-gray-400 dark:placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full py-3 rounded-xl font-semibold text-white
                bg-gradient-to-r from-blue-500 to-indigo-600
                hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm text-gray-600 dark:text-gray-300">Verification OTP</label>
              <input
                type="text" inputMode="numeric" placeholder="6-digit OTP"
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required minLength={6} maxLength={6}
                className="w-full px-4 py-3 rounded-xl text-sm
                  bg-gray-50 dark:bg-gray-800
                  border border-gray-200 dark:border-gray-700
                  text-gray-800 dark:text-white
                  placeholder-gray-400 dark:placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm text-gray-600 dark:text-gray-300">New Password</label>
              <input
                type="password" placeholder="Min. 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required minLength={8}
                className="w-full px-4 py-3 rounded-xl text-sm
                  bg-gray-50 dark:bg-gray-800
                  border border-gray-200 dark:border-gray-700
                  text-gray-800 dark:text-white
                  placeholder-gray-400 dark:placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full py-3 rounded-xl font-semibold text-white
                bg-gradient-to-r from-blue-500 to-indigo-600
                hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
            <button type="button"
              onClick={() => { setStep(1); setMessage(""); setError(""); }}
              className="w-full text-sm text-gray-400 hover:text-gray-600
                dark:hover:text-gray-300 transition-colors"
            >
              ← Try a different email
            </button>
          </form>
        )}

      </div>
    </section>
  );
}
