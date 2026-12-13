import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import campusImage from "../../assets/college3.jpg";
import campusImageAlternate from "../../assets/college2.jpg";
import "./signin-design.css";

const MotionDiv = motion.div;
const MotionSpan = motion.span;
const MotionButton = motion.button;

const roleOptions = [
  { value: "student", label: "Student" },
  { value: "faculty", label: "Faculty" },
];

export default function SigninDesign({
  formData,
  error,
  successMessage,
  isLoading,
  showPassword,
  onChange,
  onRoleSelect,
  onTogglePassword,
  onSubmit,
  onBack,
}) {
  const activeRoleIndex = roleOptions.findIndex(
    (role) => role.value === formData.role
  );

  return (
    <main className="signin-page">
      <section className="signin-card" aria-label="Sign in to your account">
        <aside className="signin-visual" aria-label="College Portal">
          <div className="signin-visual__images" aria-hidden="true">
            <img className="signin-visual__image signin-visual__image--primary" src={campusImage} alt="" />
            <img className="signin-visual__image signin-visual__image--alternate" src={campusImageAlternate} alt="" />
          </div>
          <div className="signin-visual__overlay" />
          <div className="signin-visual__content">
            <div className="signin-brand">
              <svg
                className="signin-brand__mark"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
              >
                <path d="M16 4 3 10.5 16 17l13-6.5L16 4Z" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.5 13v8.5c0 2.3 3.8 4.5 8.5 4.5s8.5-2.2 8.5-4.5V13" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M27.5 11.5v9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              </svg>
              <span>College Portal</span>
            </div>

            <div className="signin-visual__headline">
              <p>Empowering Education,</p>
              <p>Shaping Your Future.</p>
              <span>One connected campus for every ambition.</span>
            </div>
          </div>
        </aside>

        <div className="signin-form-panel">
          <div className="signin-form-inner">
            <button type="button" className="signin-back" onClick={onBack}>
              <span aria-hidden="true">←</span> Back
            </button>

            <header className="signin-header">
              <h1>Welcome back</h1>
              <p>Sign in to your campus account to continue.</p>
            </header>

            <AnimatePresence mode="wait">
              {successMessage && (
                <MotionDiv
                  key="success"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="signin-message signin-message--success"
                  role="status"
                >
                  {successMessage}
                </MotionDiv>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {error && (
                <MotionDiv
                  key="error"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="signin-message signin-message--error"
                  role="alert"
                >
                  {error}
                </MotionDiv>
              )}
            </AnimatePresence>

            <form className="signin-form" onSubmit={onSubmit} noValidate>
              <fieldset className="signin-fieldset">
                <legend className="signin-label">Select Role</legend>
                <div className="signin-role-selector">
                  {activeRoleIndex >= 0 && (
                    <MotionSpan
                      className="signin-role-selector__thumb"
                      initial={false}
                      animate={{ x: activeRoleIndex === 1 ? "100%" : "0%" }}
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      aria-hidden="true"
                    />
                  )}
                  {roleOptions.map((role) => (
                    <button
                      key={role.value}
                      type="button"
                      aria-pressed={formData.role === role.value}
                      onClick={() => onRoleSelect(role.value)}
                      className={`signin-role-option ${
                        formData.role === role.value ? "is-selected" : ""
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="signin-field">
                <label className="signin-label" htmlFor="signin-email">
                  Email Address
                </label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={onChange}
                  placeholder="name@college.com"
                  autoComplete="email"
                  inputMode="email"
                  className="signin-input"
                  required
                />
              </div>

              <div className="signin-field">
                <label className="signin-label" htmlFor="signin-password">
                  Password
                </label>
                <div className="signin-password-wrap">
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={onChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="signin-input signin-input--password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="signin-password-toggle"
                    onClick={onTogglePassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="signin-meta-row">
                <Link to="/forgot-password" className="signin-link">
                  Forgot password?
                </Link>
              </div>

              <MotionButton
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className="signin-submit"
                disabled={isLoading}
                aria-busy={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="signin-spinner" aria-hidden="true" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </MotionButton>
            </form>

            <p className="signin-footer">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="signin-link">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
