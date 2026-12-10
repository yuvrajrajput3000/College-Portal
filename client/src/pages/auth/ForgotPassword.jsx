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
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden
      bg-slate-50 px-4 py-10 transition-colors duration-300 dark:bg-[#080b10] sm:px-6 sm:py-14"
    >
      <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-500/10" />
      <div className="pointer-events-none absolute -bottom-36 -left-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-500/10" />

      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-900/[0.06] backdrop-blur-sm transition-colors duration-300 dark:border-white/10 dark:bg-slate-900/90 dark:shadow-black/25 sm:p-9"
      >

        {/* ── Back Button ── */}
        <button
          onClick={() => navigate("/login")}
          className="mb-7 inline-flex items-center gap-2 rounded-md text-sm
            text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white
            transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
        >
          <span aria-hidden="true">←</span> Back to Login
        </button>

        {/* ── Step Indicator ── */}
        <div className="mb-7 flex items-center gap-2">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300
                ${step >= s
                  ? "bg-indigo-600 text-white dark:bg-indigo-500"
                  : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                }`}
              >
                {step > s ? "✓" : s}
              </div>
              {s < 2 && (
                <div className={`h-0.5 w-8 rounded transition-colors duration-300
                  ${step > s ? "bg-indigo-500" : "bg-slate-200 dark:bg-slate-700"}`}
                />
              )}
            </div>
          ))}
          <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {step === 1 ? "Enter email" : "Reset password"}
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {step === 1 ? "Forgot Password?" : "Set New Password"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
           {step === 1
             ? "Enter your registered email and we'll send a reset OTP."
             : `Reset OTP sent to ${email}. Enter it with your new password.`
          }
        </p>

        {message && (
          <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3
            text-center text-sm text-emerald-700 dark:border-emerald-500/30
            dark:bg-emerald-500/10 dark:text-emerald-300">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3
            text-center text-sm text-rose-700 dark:border-rose-500/30
            dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}

        {step === 1 && (
          <form onSubmit={handleSendLink} className="mt-7 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300">Email address</label>
              <input
                type="email" placeholder="name@college.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-sm
                  text-slate-900 placeholder:text-slate-400 transition
                  focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15
                  dark:border-white/10 dark:bg-white/[0.035] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5
                font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all
                hover:brightness-105 disabled:opacity-50"
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="mt-7 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300">Verification OTP</label>
              <input
                type="text" inputMode="numeric" placeholder="6-digit OTP"
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required minLength={6} maxLength={6}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-sm
                  text-slate-900 placeholder:text-slate-400 transition
                  focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15
                  dark:border-white/10 dark:bg-white/[0.035] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300">New Password</label>
              <input
                type="password" placeholder="Min. 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required minLength={8}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-sm
                  text-slate-900 placeholder:text-slate-400 transition
                  focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15
                  dark:border-white/10 dark:bg-white/[0.035] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5
                font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all
                hover:brightness-105 disabled:opacity-50"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
            <button type="button"
              onClick={() => { setStep(1); setMessage(""); setError(""); }}
              className="w-full text-sm text-slate-500 transition-colors
                hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              ← Try a different email
            </button>
          </form>
        )}

      </div>
    </section>
  );
}
