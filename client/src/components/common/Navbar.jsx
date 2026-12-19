// src/components/common/Navbar.jsx

import React from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { LuSun, LuMoon } from "react-icons/lu";

export default function AppNavbar({ isOpen, isLoggedIn }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPageTitle = (pathname) => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Dashboard';

    const lastSegment = segments[segments.length - 1];
    const titleMap = {
      'dashboard': 'Dashboard',
      'results': 'Results',
      'notices': 'Notices',
      'profile': 'Profile',
      'upload': 'Upload Results',
      'students': 'Manage Students',
      'faculty': 'Manage Faculty',
      'review-results': 'Review Results',
    };

    if (titleMap[lastSegment]) return titleMap[lastSegment];

    return lastSegment.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const pageTitle = getPageTitle(location.pathname);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav
      className="fixed top-4 right-4 z-50 w-max"
      style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" }}
    >
      {/* ───────────────── NAVBAR CONTAINER ──────────────── */}
      <div
        className="
          relative
          h-[56px]
          px-3
          flex items-center gap-3
          rounded-l-full rounded-r-2xl
          border border-gray-200 dark:border-white/[0.075]
          bg-white dark:bg-[#1E1B29]
          backdrop-blur-3xl
          shadow-[0_10px_40px_rgba(0,0,0,0.10)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.35)]
          transition-all duration-500
        "
      >
        {/* Metallic Overlay */}
        <div
          className="
            absolute inset-0
            rounded-l-full rounded-r-2xl
            bg-gradient-to-tr
            from-[#6D50B5]/[0.025] dark:from-[#6D50B5]/[0.06]
            via-transparent
            to-gray-900/[0.015] dark:to-white/[0.025]
            pointer-events-none
          "
        />

        {/* ───────────────── LOGGED IN ───────────────── */}
        <AnimatePresence mode="wait">
          {isLoggedIn ? (
            <motion.div
              key="logged-in"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative z-10 flex items-center gap-3"
            >
              {/* ───────────────── PAGE TITLE ───────────────── */}
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  to={location.pathname.startsWith(`/${user?.role}`) ? location.pathname : `/${user?.role}/dashboard`}
                  className="
                    group relative overflow-hidden
                    h-11 px-6
                    flex items-center justify-center
                    rounded-xl
                    border border-gray-200 dark:border-white/[0.075]
                    bg-gradient-to-b
                    from-white via-gray-50 to-[#f8f9fa]
                    dark:from-[#2F2A40] dark:via-[#252132] dark:to-[#1E1B29]
                    shadow-[0_5px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_5px_20px_rgba(109,80,181,0.12)]
                    transition-all duration-500
                    hover:border-[#6D50B5]/35 dark:hover:border-[#6D50B5]/60
                  "
                >
                  {/* Shine */}
                  <div
                    className="
                      absolute inset-0
                      translate-x-[-100%]
                      bg-gradient-to-r
                      from-transparent
                      via-[#6D50B5]/[0.08] dark:via-[#B8A4F2]/[0.14]
                      to-transparent
                      transition-transform duration-1000
                      group-hover:translate-x-[100%]
                    "
                  />

                  <span
                    className="
                      relative z-10
                      text-[10px]
                      font-black
                      uppercase
                      tracking-[0.25em]
                      text-gray-600 dark:text-[#B4ADC2]
                      transition-colors
                      group-hover:text-gray-900 dark:group-hover:text-[#F5F3FA]
                    "
                  >
                    {pageTitle}
                  </span>
                </Link>
              </motion.div>

              {/* ───────────────── THEME TOGGLE ───────────────── */}
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleTheme}
                className="
                  w-10 h-10
                  flex items-center justify-center
                  rounded-xl
                  border border-gray-200 dark:border-white/[0.075]
                  bg-gray-50 dark:bg-[#252132]
                  text-[#6D50B5] dark:text-[#B8A4F2]
                  hover:bg-gray-100 dark:hover:bg-[#2F2A40]
                  transition-all duration-300
                "
              >
                {isDark ? <LuSun size={18} /> : <LuMoon size={18} />}
              </motion.button>

              {/* ───────────────── PROFILE ───────────────── */}
              <div className="relative" ref={dropdownRef}>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="
                    group relative
                    flex items-center
                    h-12
                    pl-3 pr-2.5
                    rounded-2xl
                    border border-gray-200 dark:border-white/[0.075]
                    bg-gray-50 dark:bg-[#252132]
                    backdrop-blur-2xl
                    shadow-[0_5px_25px_rgba(0,0,0,0.08)] dark:shadow-[0_5px_25px_rgba(0,0,0,0.28)]
                    hover:border-[#6D50B5]/35 dark:hover:border-[#6D50B5]/50
                    hover:bg-gray-100 dark:hover:bg-[#2F2A40]
                    transition-all duration-500
                  "
                >
                  {/* Metallic shine */}
                  <div
                    className="
                      absolute inset-0
                      rounded-2xl
                      bg-gradient-to-tr
                      from-transparent
                      via-white/[0.03]
                      to-transparent
                      pointer-events-none
                    "
                  />

                  {/* USER TEXT */}
                  <div className="hidden sm:flex flex-col items-end mr-3">
                    <span
                      className="
                        text-[11px]
                        font-bold
                        tracking-tight
                        text-gray-900 dark:text-[#F5F3FA]
                        leading-none
                      "
                    >
                      {user?.name || "User"}
                    </span>

                    <span
                      className="
                        mt-1
                        text-[8px]
                        uppercase
                        tracking-[0.18em]
                        text-gray-500 dark:text-[#8B839C]
                        font-semibold
                      "
                    >
                      {user?.role || "student"}
                    </span>
                  </div>

                  {/* AVATAR */}
                  <div
                    className="
                      relative
                      w-9 h-9
                      rounded-xl
                      border border-gray-200 dark:border-white/[0.10]
                      bg-gradient-to-br
                      from-gray-100 to-gray-200 dark:from-[#372F4D] dark:to-[#252132]
                      flex items-center justify-center
                      shadow-inner
                      overflow-hidden
                    "
                  >
                    <span
                      className="
                        text-[11px]
                        font-black
                        text-gray-800 dark:text-[#F5F3FA]
                      "
                    >
                      {(user?.name || user?.email || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <div
                      className="
                        absolute inset-0
                        bg-gradient-to-tr
                        from-transparent
                        via-white/[0.05]
                        to-transparent
                      "
                    />
                  </div>

                  {/* SAFE DROPDOWN ARROW */}
                  <span
                    className={`
                      ml-2 text-[10px]
                      text-gray-500 dark:text-[#8B839C]
                      transition-all duration-500
                      ${isProfileOpen ? "rotate-180 text-[#6D50B5] dark:text-[#B8A4F2]" : ""}
                    `}
                  >
                    ▼
                  </span>
                </motion.button>

                {/* ───────────────── DROPDOWN ───────────────── */}
                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 12,
                        scale: 0.96,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: 10,
                        scale: 0.96,
                      }}
                      transition={{
                        duration: 0.25,
                      }}
                      className="
                        absolute right-0 mt-3
                        w-64
                        rounded-2xl
                        border border-gray-200 dark:border-white/[0.075]
                        bg-white dark:bg-[#252132]
                        backdrop-blur-3xl
                        shadow-[0_10px_50px_rgba(0,0,0,0.14)] dark:shadow-[0_10px_50px_rgba(0,0,0,0.4)]
                        overflow-hidden
                        p-2
                      "
                    >
                      {/* HEADER */}
                      <div
                        className="
                          px-4 py-4
                          border-b border-gray-200 dark:border-white/[0.075]
                        "
                      >
                        <p
                          className="
                            text-[9px]
                            uppercase
                            tracking-[0.25em]
                            text-gray-500 dark:text-[#8B839C]
                            font-bold
                            mb-2
                          "
                        >
                          Account
                        </p>

                        <p className="text-sm text-gray-900 dark:text-[#F5F3FA] truncate">
                          {user?.email}
                        </p>
                      </div>

                      {/* PROFILE */}
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate(`/${user?.role || "student"}/profile`);
                        }}
                        className="
                          w-full flex items-center gap-3
                          rounded-xl
                          px-3 py-3
                          text-sm text-gray-600 dark:text-[#B4ADC2]
                          hover:text-gray-900 dark:hover:text-[#F5F3FA]
                          hover:bg-gray-100 dark:hover:bg-[#2F2A40]
                          transition-all
                        "
                      >
                        <span className="text-[#6D50B5] dark:text-[#B8A4F2] text-sm">👤</span>

                        <span>View Profile</span>
                      </button>

                      {/* LOGOUT */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="
                          mt-1
                          w-full flex items-center justify-between
                          rounded-xl
                          px-3 py-3
                          text-[11px]
                          uppercase
                          tracking-[0.18em]
                          font-bold
                          text-[#4b5563] dark:text-[#B4ADC2]
                          hover:text-gray-900 dark:hover:text-[#F5F3FA]
                          hover:bg-gray-100 dark:hover:bg-[#2F2A40]
                          transition-all
                        "
                      >
                        <span>Logout</span>

                        <div
                          className="
                            w-2 h-2 rounded-full
                            bg-[#6D50B5] dark:bg-[#B8A4F2]
                            shadow-[0_0_10px_rgba(109,80,181,0.25)] dark:shadow-[0_0_10px_rgba(184,164,242,0.3)]
                          "
                        />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            /* ───────────────── NOT LOGGED IN ───────────────── */
            <motion.div
              key="not-logged-in"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative z-10 flex items-center gap-3"
            >
              {/* SIGN IN */}
              <Link
                to="/login"
                className="
                  h-11 px-6
                  rounded-xl
                  border border-gray-200 dark:border-white/[0.075]
                  bg-white dark:bg-[#252132]
                  flex items-center justify-center
                  text-[10px]
                  uppercase
                  tracking-[0.22em]
                  font-bold
                  text-gray-600 dark:text-[#B4ADC2]
                  hover:text-gray-900 dark:hover:text-[#F5F3FA]
                  hover:bg-gray-100 dark:hover:bg-[#2F2A40]
                  transition-all duration-300
                "
              >
                Sign In
              </Link>

              {/* SIGN UP */}
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  to="/signup"
                  className="
                    group relative overflow-hidden
                    h-11 px-7
                    rounded-xl
                    border border-gray-200 dark:border-white/[0.075]
                    bg-gradient-to-b
                    from-gray-100 via-white to-[#f8f9fa]
                    dark:from-[#372F4D] dark:via-[#252132] dark:to-[#1E1B29]
                    flex items-center justify-center
                    shadow-[0_5px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_5px_20px_rgba(109,80,181,0.18)]
                    hover:border-[#6D50B5]/35 dark:hover:border-[#6D50B5]/60
                    transition-all duration-500
                  "
                >
                  {/* Shine */}
                  <div
                    className="
                      absolute inset-0
                      translate-x-[-100%]
                      bg-gradient-to-r
                      from-transparent
                      via-[#6D50B5]/[0.08] dark:via-[#B8A4F2]/[0.14]
                      to-transparent
                      transition-transform duration-1000
                      group-hover:translate-x-[100%]
                    "
                  />

                  <span
                    className="
                      relative z-10
                      text-[10px]
                      uppercase
                      tracking-[0.25em]
                      font-black
                      text-gray-900 dark:text-[#F5F3FA]
                    "
                  >
                    Sign Up
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}