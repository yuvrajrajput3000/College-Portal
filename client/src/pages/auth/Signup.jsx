// D:\College-Portal\client\src\pages\auth\Signup.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { signupUser } from "../../services/auth.service";
import { AuthPageLayout, inputCls, labelCls } from "./AuthUI";

export default function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    student_id: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (value) => {
    setError("");
    setForm((prev) => ({
      ...prev,
      role: value,
      student_id: "",
    }));
  };

  // KEEPING YOUR ORIGINAL OTP LOGIC
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const { confirmPassword, ...payload } = form;
      await signupUser(payload);

      navigate("/verify-otp", {
        state: {
          email: form.email,
          name: form.name,
          role: form.role,
          student_id: form.student_id,
          password: form.password,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthPageLayout showMarquee>
      {/* BACK BUTTON */}
      <button
        onClick={() => navigate(-1)}
        className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 dark:text-white/40 hover:text-gray-900 dark:hover:text-white transition mb-4"
      >
        ← Back
      </button>

      {/* HEADER */}
      <div className="text-center mb-4">
        <h1 className="text-gray-900 dark:text-white text-2xl font-black italic tracking-tighter">
          Create Account
        </h1>
        <p className="text-gray-500 dark:text-white/40 text-[10px] font-bold uppercase tracking-[0.15em] mt-2">
          Join the future of academic management.
        </p>
      </div>

      {/* NOTICE */}
      <div
        className="mb-4 rounded-xl border border-gray-200 dark:border-white/[0.08]
        bg-gray-50 dark:bg-white/[0.03] px-3 py-2 text-center"
      >
        <p className="text-[10px] text-gray-500 dark:text-white/45 leading-relaxed">
          🔒 Admin accounts are created by the institution only.
          Students & Faculty can register here.
        </p>
      </div>

      {/* ERROR */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-3 rounded-xl border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 px-3 py-2"
          >
            <p className="text-xs text-red-600 dark:text-red-400 text-center">
              {error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        {/* FULL NAME */}
        <div className="space-y-1.5">
          <label className={labelCls}>Full Name</label>
          <input
            name="name"
            type="text"
            placeholder="John Doe"
            required
            minLength={2}
            value={form.name}
            onChange={handleChange}
            className={inputCls}
          />
        </div>

        {/* ROLE SELECTOR */}
        <div className="space-y-1.5">
          <label className={labelCls}>Select Role</label>

          <div
            className="relative grid grid-cols-2 p-1 rounded-xl
            border border-gray-200 dark:border-white/[0.08]
            bg-gray-50 dark:bg-white/[0.03]"
          >
            {form.role && (
              <motion.div
                layout
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 35,
                  mass: 0.8,
                }}
                style={{
                  gridColumn: form.role === "student" ? 1 : 2,
                  gridRow: 1,
                }}
                className="rounded-[8px]
                bg-white dark:bg-white/[0.08] border border-gray-200 dark:border-white/[0.06]
                h-full"
              />
            )}

            <button
              type="button"
              onClick={() => handleRoleSelect("student")}
              style={{ gridColumn: 1, gridRow: 1 }}
              className={`relative z-10 py-2 text-[13px] rounded-[8px] transition-colors duration-200
              ${
                form.role === "student"
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-500 dark:text-white/35 hover:text-gray-900 dark:hover:text-white/70"
              }`}
            >
              Student
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect("faculty")}
              style={{ gridColumn: 2, gridRow: 1 }}
              className={`relative z-10 py-2 text-[13px] rounded-[8px] transition-colors duration-200
              ${
                form.role === "faculty"
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-500 dark:text-white/35 hover:text-gray-900 dark:hover:text-white/70"
              }`}
            >
              Faculty
            </button>
          </div>
        </div>

        {/* CONDITIONAL ID */}
        <AnimatePresence mode="wait">
          {form.role && (
            <motion.div
              key={form.role}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="space-y-1.5 pt-0.5">
                <label className={labelCls}>
                  {form.role === "student"
                    ? "Student ID"
                    : "Faculty ID"}
                </label>

                <input
                  name="student_id"
                  type="text"
                  required
                  placeholder={
                    form.role === "student"
                      ? "24-001-STU"
                      : "FAC-24-098"
                  }
                  value={form.student_id}
                  onChange={handleChange}
                  className={inputCls}
                />

                <p className="text-[10px] text-gray-400 dark:text-white/25">
                  This ID must match your college records.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* EMAIL */}
        <div className="space-y-1.5">
          <label className={labelCls}>Email Address</label>
          <input
            name="email"
            type="email"
            placeholder="name@college.com"
            required
            value={form.email}
            onChange={handleChange}
            className={inputCls}
          />
        </div>

        {/* PASSWORD */}
        <div className="space-y-1.5">
          <label className={labelCls}>Password</label>
          <input
            name="password"
            type="password"
            placeholder="••••••••"
            required
            minLength={8}
            value={form.password}
            onChange={handleChange}
            className={inputCls}
          />
        </div>

        {/* CONFIRM PASSWORD */}
        <div className="space-y-1.5">
          <label className={labelCls}>Confirm Password</label>
          <input
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            required
            minLength={8}
            value={form.confirmPassword}
            onChange={handleChange}
            className={`w-full rounded-[8px]
            bg-gray-50 dark:bg-white/[0.03]
            border px-3 py-2.5 text-[13px] text-gray-900 dark:text-white
            placeholder:text-gray-400 dark:placeholder:text-white/20
            focus:outline-none
            transition
            ${
              form.confirmPassword &&
              form.confirmPassword !== form.password
                ? "border-red-500/40 focus:border-red-500/60"
                : form.confirmPassword &&
                    form.confirmPassword === form.password
                  ? "border-emerald-500/40 focus:border-emerald-500/60"
                  : "border-gray-200 dark:border-white/[0.06] focus:border-indigo-500/60 dark:focus:border-indigo-400/40"
            }`}
          />

          {form.confirmPassword &&
            form.confirmPassword !== form.password && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[10px] text-red-600 dark:text-red-400/80"
              >
                Passwords do not match
              </motion.p>
            )}
        </div>

        {/* BUTTON */}
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="w-full relative overflow-hidden
          rounded-full
          border border-gray-900 dark:border-white/10
          bg-gray-900 dark:bg-white
          py-3 text-[10px] font-black uppercase tracking-[0.2em] text-white dark:text-black
          shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)]
          transition disabled:opacity-50"
        >
          <div
            className="absolute inset-0 translate-x-[-100%]
            hover:translate-x-[100%]
            transition-transform duration-1000
            bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />

          <span className="relative z-10">
            {isLoading ? "Sending OTP..." : "Send OTP"}
          </span>
        </motion.button>

        {/* LOGIN LINK */}
        <p className="text-center text-xs text-gray-500 dark:text-white/30 pt-2">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 underline underline-offset-4 decoration-gray-300 dark:decoration-white/20 transition"
          >
            Sign in
          </a>
        </p>
      </form>
    </AuthPageLayout>
  );
}
