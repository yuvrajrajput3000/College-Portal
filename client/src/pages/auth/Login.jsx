// src/pages/auth/Login.jsx
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { loginUser, signupUser } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";
import { AuthPageLayout, inputCls, labelCls } from "./AuthUI";
import SigninDesign from "./SigninDesign";

const MotionDiv = motion.div;
const MotionButton = motion.button;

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

  if (!isSignup) {
    return (
      <SigninDesign
        formData={formData}
        error={error}
        successMessage={locationState?.message || successMessage}
        isLoading={isLoading}
        showPassword={showPassword}
        onChange={handleChange}
        onRoleSelect={handleRoleSelect}
        onTogglePassword={() => setShowPassword((prev) => !prev)}
        onSubmit={handleSubmit}
        onBack={() => navigate(-1)}
      />
    );
  }

  return (
    <AuthPageLayout showMarquee borderVariant="silver">
      {/* BACK BUTTON */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="text-xs text-white/35 hover:text-white transition mb-4"
      >
        ← Back
      </button>

      {/* HEADER */}
      <div className="text-center mb-4">
        <h1 className="text-white text-xl font-semibold tracking-tight">
          {isSignup ? "Create your account" : "Welcome Back"}
        </h1>
        <p className="text-white/35 text-xs mt-1">
          {isSignup
            ? "Join the future of academic management."
            : "Sign in to access your dashboard."}
        </p>
      </div>

      {/* SIGNUP NOTICE */}
      {isSignup && (
        <div
          className="mb-3 rounded-lg border border-white/[0.06]
          bg-white/[0.02] px-3 py-1.5 text-center"
        >
          <p className="text-[10px] text-white/45 leading-relaxed">
            🔒 Admin accounts are created by the institution only.
            Students &amp; Faculty can register here.
          </p>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      <AnimatePresence>
        {(locationState?.message || successMessage) && (
          <MotionDiv
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5"
          >
            <p className="text-xs text-emerald-400 text-center">
              {locationState?.message || successMessage}
            </p>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* ERROR */}
      <AnimatePresence>
        {error && (
          <MotionDiv
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5"
          >
            <p className="text-xs text-red-400 text-center">{error}</p>
          </MotionDiv>
        )}
      </AnimatePresence>

      <form className="space-y-2.5" onSubmit={handleSubmit} noValidate>

        {/* ── Full Name — signup only ── */}
        {isSignup && (
          <div className="space-y-1.5">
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
        <div className="space-y-1.5">
          <label className={labelCls}>Select Role</label>

          <div
            className="relative grid grid-cols-2 p-1 rounded-[10px]
            border border-white/[0.06]
            bg-black/40"
          >
            {formData.role && (
              <MotionDiv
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
                className="rounded-[8px]
                bg-white/[0.08] border border-white/[0.06]
                h-full"
              />
            )}

            {activeRoles.map((r, i) => (
              <button
                key={r.value}
                type="button"
                onClick={() => handleRoleSelect(r.value)}
                style={{ gridColumn: i + 1, gridRow: 1 }}
                className={`relative z-10 py-2 text-[13px] rounded-[8px] transition-colors duration-200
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
            <MotionDiv
              key={formData.role}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="space-y-1.5 pt-0.5">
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
                <p className="text-[10px] text-white/25">
                  This ID must match your college records.
                </p>
              </div>
            </MotionDiv>
          )}
        </AnimatePresence>

        {/* ── Email ── */}
        <div className="space-y-1.5">
          <label className={labelCls}>Email Address</label>
          <input
            name="email" type="email" placeholder="name@college.com"
            required value={formData.email} onChange={handleChange}
            className={inputCls}
          />
        </div>

        {/* ── Password with show/hide ── */}
        <div className="space-y-1.5">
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
              className="absolute right-3 top-1/2 -translate-y-1/2
                text-white/30 hover:text-white/60
                text-[10px] uppercase tracking-wider font-semibold transition-colors"
              tabIndex={-1}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* ── Remember me / Forgot — login only ── */}
        {!isSignup && (
          <div className="flex items-center justify-between text-[11px] text-white/30">
            <label className="flex items-center gap-2 cursor-pointer hover:text-white/50 transition-colors">
              <input type="checkbox" className="accent-white/50 rounded" />
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="text-white/50 hover:text-white underline underline-offset-4 decoration-white/20 transition"
            >
              Forgot password?
            </Link>
          </div>
        )}

        {/* ── Submit ── */}
        <MotionButton
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="w-full relative overflow-hidden
          rounded-[10px]
          border border-white/10
          bg-gradient-to-tr from-[#111111] via-[#222222] to-[#111111]
          py-2.5 text-[13px] font-semibold text-white
          shadow-[0_4px_20px_rgba(0,0,0,0.5)]
          transition disabled:opacity-50"
        >
          <div
            className="absolute inset-0 translate-x-[-100%]
            hover:translate-x-[100%]
            transition-transform duration-1000
            bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
          <span className="relative z-10">
            {isLoading
              ? (isSignup ? "Creating account..." : "Signing in...")
              : (isSignup ? "Create Account" : "Sign in")}
          </span>
        </MotionButton>

        {/* ── Switch login/signup ── */}
        <p className="text-center text-xs text-white/30 pt-2">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            to={isSignup ? "/login" : "/signup"}
            className="text-white hover:text-white/80 underline underline-offset-4 decoration-white/20 transition"
          >
            {isSignup ? "Sign in" : "Sign up"}
          </Link>
        </p>

      </form>
    </AuthPageLayout>
  );
}