// src/pages/auth/Login.jsx
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { loginUser, signupUser } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";
import { AuthPageLayout, inputCls, labelCls } from "./AuthUI";

// ── Role redirect map ─────────────────────────────────────────
const ROLE_REDIRECT = {
  student: "/student/dashboard",
  faculty: "/faculty/dashboard",
  admin:   "/admin/dashboard",
};

// ── Roles ──────────────────────────────────────────────────────
const SIGNUP_ROLES = [
  { value: "student", label: "Student", idLabel: "Student ID", idPlaceholder: "e.g. STU2024001" },
  { value: "faculty", label: "Faculty", idLabel: "Faculty ID", idPlaceholder: "e.g. FAC2024001" },
];

const LOGIN_ROLES = [
  { value: "student", label: "Student" },
  { value: "faculty", label: "Faculty" },
];

export default function LoginForm() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { login } = useAuth();

  const isSignup = location.pathname === "/signup";

  const [formData,  setFormData]  = useState({
    name: "", email: "", password: "", role: "", roleId: "",
  });
  const [error,          setError]          = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading,      setIsLoading]      = useState(false);
  const [showPassword,   setShowPassword]   = useState(false);

  const handleChange = (e) => {
    setError("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRoleSelect = (value) => {
    setError("");
    setFormData((prev) => ({ ...prev, role: value, roleId: "" }));
  };

  const activeRoles  = isSignup ? SIGNUP_ROLES : LOGIN_ROLES;
  const selectedRole = activeRoles.find((r) => r.value === formData.role);

  // ── Role-based redirect helper ─────────────────────────────
  const redirectByRole = (role) => {
    const path = ROLE_REDIRECT[role] || "/dashboard";
    navigate(path, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    // ── Validation ───────────────────────────────────────────
    if (isSignup) {
      if (!formData.name.trim())        return setError("Full name is required.");
      if (formData.name.trim().length < 2) return setError("Name must be at least 2 characters.");
      if (formData.password.length < 8) return setError("Password must be at least 8 characters.");
    }
    if (!formData.role)                       return setError("Please select your role to continue.");
    if (isSignup && !formData.roleId.trim())  return setError(`${selectedRole?.idLabel || "ID"} is required.`);

    setIsLoading(true);
    try {
      if (isSignup) {
        await signupUser(formData);
        navigate("/login", {
          replace: true,
          state: { message: "Account created! Please sign in." },
        });
      } else {
        const res = await loginUser({
          email:    formData.email,
          password: formData.password,
          role:     formData.role,
        });

        const { user, token } = res.data;

        // Validate backend returned matching role
        if (user.role !== formData.role) {
          return setError(
            `This account is registered as "${user.role}". Please select the correct role.`
          );
        }

        login({ user, token });
        redirectByRole(user.role);   // ✅ role-based redirect
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const locationState = location.state;

  return (
    <AuthPageLayout showMarquee borderVariant="silver">
      {/* BACK BUTTON */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-white/45 hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-md"
      >
        <span aria-hidden="true">←</span> Back
      </button>

      {/* HEADER */}
      <div className="text-center mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-200/75">
          College Portal
        </p>
        <h1 className="text-white text-2xl sm:text-[28px] font-semibold tracking-tight">
          {isSignup ? "Create your account" : "Welcome Back"}
        </h1>
        <p className="text-white/50 text-sm mt-2 leading-relaxed">
          {isSignup
            ? "Join the future of academic management."
            : "Sign in to access your dashboard."}
        </p>
      </div>

      {/* SIGNUP NOTICE */}
      {isSignup && (
        <div
          className="mb-5 rounded-xl border border-white/[0.08]
          bg-white/[0.035] px-4 py-3 text-center"
        >
          <p className="text-xs text-white/55 leading-relaxed">
            🔒 Admin accounts are created by the institution only.
            Students &amp; Faculty can register here.
          </p>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      <AnimatePresence>
        {(locationState?.message || successMessage) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3"
          >
            <p className="text-sm text-emerald-300 text-center">
              {locationState?.message || successMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ERROR */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3"
          >
            <p className="text-sm text-red-300 text-center">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>

        {/* ── Full Name — signup only ── */}
        {isSignup && (
          <div className="space-y-2">
            <label className={labelCls}>Full Name</label>
            <input
              name="name" type="text" placeholder="Your Name"
              required minLength={2}
              value={formData.name} onChange={handleChange}
              className={inputCls}
            />
          </div>
        )}

        {/* ── Select Role ── */}
        <div className="space-y-2">
          <label className={labelCls}>Select Role</label>

          <div
            className="relative grid grid-cols-2 p-1.5 rounded-xl
            border border-white/[0.09]
            bg-black/25"
          >
            {formData.role && (
              <motion.div
                layout
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 35,
                  mass: 0.8,
                }}
                style={{
                  gridColumn: formData.role === "student" ? 1 : 2,
                  gridRow: 1,
                }}
                className="rounded-lg
                bg-white/[0.1] border border-white/[0.08]
                h-full"
              />
            )}

            {activeRoles.map((r, i) => (
              <button
                key={r.value}
                type="button"
                onClick={() => handleRoleSelect(r.value)}
                style={{ gridColumn: i + 1, gridRow: 1 }}
                className={`relative z-10 py-3 text-sm rounded-lg transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30
                ${
                  formData.role === r.value
                    ? "text-white"
                    : "text-white/35 hover:text-white/55"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Dynamic ID — signup only ── */}
        <AnimatePresence mode="wait">
          {isSignup && formData.role && (
            <motion.div
              key={formData.role}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="space-y-2 pt-1">
                <label className={labelCls}>
                  {selectedRole?.idLabel}
                </label>
                <input
                  name="roleId" type="text"
                  placeholder={selectedRole?.idPlaceholder}
                  required
                  value={formData.roleId}
                  onChange={handleChange}
                  className={inputCls}
                />
                <p className="text-xs text-white/40">
                  This ID must match your college records.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Email ── */}
        <div className="space-y-2">
          <label className={labelCls}>Email Address</label>
          <input
            name="email" type="email" placeholder="name@college.com"
            required value={formData.email} onChange={handleChange}
            className={inputCls}
          />
        </div>

        {/* ── Password with show/hide ── */}
        <div className="space-y-2">
          <label className={labelCls}>Password</label>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              required minLength={8}
              value={formData.password}
              onChange={handleChange}
              className={`${inputCls} pr-14`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2
                text-white/40 hover:text-white/75
                text-[11px] uppercase tracking-wider font-semibold transition-colors"
              tabIndex={-1}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* ── Remember me / Forgot — login only ── */}
        {!isSignup && (
          <div className="flex items-center justify-between gap-3 text-xs text-white/45">
            <label className="flex items-center gap-2 cursor-pointer hover:text-white/50 transition-colors">
              <input type="checkbox" className="h-4 w-4 accent-indigo-400 rounded" />
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="text-white/65 hover:text-white underline underline-offset-4 decoration-white/20 transition"
            >
              Forgot password?
            </Link>
          </div>
        )}

        {/* ── Submit ── */}
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className={`w-full relative overflow-hidden
          rounded-xl border
          ${isSignup
            ? "border-indigo-300/20 bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_8px_24px_rgba(79,70,229,0.22)]"
            : "border-rose-300/20 bg-gradient-to-r from-rose-500 to-pink-500 shadow-[0_8px_24px_rgba(244,63,94,0.22)]"}
          py-3.5 text-sm font-semibold text-white
          transition disabled:opacity-50`}
        >
          <div
            className="absolute inset-0 translate-x-[-100%]
            hover:translate-x-[100%]
            transition-transform duration-1000
            bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <span className="relative z-10">
            {isLoading
              ? (isSignup ? "Creating account..." : "Signing in...")
              : (isSignup ? "Create Account" : "Sign in")}
          </span>
        </motion.button>

        {/* ── Switch login/signup ── */}
        <p className="text-center text-sm text-white/45 pt-1">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            to={isSignup ? "/login" : "/signup"}
            className="font-semibold text-indigo-200 hover:text-white underline underline-offset-4 decoration-indigo-200/30 transition"
          >
            {isSignup ? "Sign in" : "Sign up"}
          </Link>
        </p>

      </form>
    </AuthPageLayout>
  );
}