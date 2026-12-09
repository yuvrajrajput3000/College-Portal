import { useEffect, useRef, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { AnimatePresence, motion } from "framer-motion";
import { LuSun, LuMoon } from "react-icons/lu";

const MotionDiv = motion.div;
const MotionButton = motion.button;

export default function AppNavbar({ isLoggedIn }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPageTitle = (pathname) => {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) return "Dashboard";

    const lastSegment = segments[segments.length - 1];
    const titleMap = {
      dashboard: "Dashboard",
      results: "Results",
      notices: "Notices",
      profile: "Profile",
      upload: "Upload Results",
      students: "Manage Students",
      faculty: "Manage Faculty",
      "review-results": "Review Results",
    };

    return titleMap[lastSegment] || lastSegment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
    setIsProfileOpen(false);
  };

  const pageTitle = getPageTitle(location.pathname);
  const dashboardPath = `/${user?.role || "student"}/dashboard`;

  return (
    <nav
      aria-label="Account and page navigation"
      className="fixed right-3 top-3 z-30 w-[calc(100%-1.5rem)] sm:w-auto"
    >
      <div className="flex min-h-14 items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-[#11151c]/95 dark:shadow-black/25 sm:justify-start">
        <AnimatePresence mode="wait" initial={false}>
          {isLoggedIn ? (
            <MotionDiv
              key="logged-in"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex min-w-0 flex-1 items-center justify-between gap-2 sm:flex-initial"
            >
              <Link
                to={location.pathname.startsWith(`/${user?.role}`)
                  ? location.pathname
                  : dashboardPath}
                className="flex h-10 min-w-0 items-center rounded-xl px-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/[0.06] sm:px-4"
              >
                <span className="truncate">{pageTitle}</span>
              </Link>

              <div className="flex shrink-0 items-center gap-2">
                <MotionButton
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={toggleTheme}
                  aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  {isDark ? <LuSun size={18} /> : <LuMoon size={18} />}
                </MotionButton>

                <div className="relative" ref={dropdownRef}>
                  <MotionButton
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsProfileOpen((open) => !open)}
                    aria-expanded={isProfileOpen}
                    aria-haspopup="menu"
                    aria-label="Open account menu"
                    className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-1.5 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] sm:gap-3 sm:pl-3"
                  >
                    <span className="hidden max-w-32 flex-col items-end sm:flex">
                      <span className="max-w-full truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {user?.name || "User"}
                      </span>
                      <span className="mt-0.5 text-[10px] capitalize text-slate-500 dark:text-slate-400">
                        {user?.role || "student"}
                      </span>
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-200">
                      {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`hidden pr-1 text-[10px] text-slate-400 transition-transform sm:block ${
                        isProfileOpen ? "rotate-180" : ""
                      }`}
                    >
                      ▼
                    </span>
                  </MotionButton>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <MotionDiv
                        role="menu"
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#151a22] dark:shadow-black/40"
                      >
                        <div className="border-b border-slate-100 px-3 py-3 dark:border-white/[0.07]">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                            Signed in as
                          </p>
                          <p className="mt-1 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                            {user?.email || user?.name || "User"}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate(`/${user?.role || "student"}/profile`);
                          }}
                          className="mt-2 flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                        >
                          View profile
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          className="mt-1 flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-rose-300 dark:hover:bg-rose-400/10"
                        >
                          Log out
                        </button>
                      </MotionDiv>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </MotionDiv>
          ) : (
            <MotionDiv
              key="logged-out"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="ml-auto flex items-center gap-2"
            >
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#11151c]"
              >
                Sign up
              </Link>
            </MotionDiv>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
