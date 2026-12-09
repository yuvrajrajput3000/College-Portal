import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { sidebarConfig } from "./sidebar.config";
import SidebarItem from "./SidebarItem";
import { motion, AnimatePresence } from "framer-motion";

const MotionAside = motion.aside;
const MotionButton = motion.button;
const MotionDiv = motion.div;

export default function Sidebar({ isOpen, toggle }) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const role = user?.role || "student";
  const menuItems = sidebarConfig[role] || [];

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={toggle}
          aria-label="Open navigation menu"
          className="fixed left-3 top-[4.75rem] z-[60] flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-md shadow-slate-900/10 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-[#10141b] dark:text-slate-200 dark:hover:bg-white/[0.08] md:hidden"
        >
          <span aria-hidden="true">☰</span>
        </button>
      )}
      <AnimatePresence>
        {isOpen && (
          <MotionButton
            type="button"
            aria-label="Close navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggle}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
          />
        )}
      </AnimatePresence>
      <MotionAside
        initial={false}
        animate={{ width: isOpen ? 264 : 76 }}
        transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.25 }}
        className={`fixed left-0 top-0 z-50 h-dvh transition-transform duration-300 ease-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex h-full flex-col overflow-hidden border-r border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-[#10141b] dark:shadow-black/30">
          <div className={`flex h-[76px] shrink-0 items-center ${isOpen ? "justify-between px-5" : "justify-center px-3"}`}>
            <AnimatePresence initial={false}>
              {isOpen && (
                <MotionDiv
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="flex min-w-0 items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-600/20">
                    C
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">College Portal</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">Workspace</p>
                  </div>
                </MotionDiv>
              )}
            </AnimatePresence>

            <MotionButton
              type="button"
              onClick={toggle}
              whileTap={{ scale: 0.94 }}
              aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
              aria-expanded={isOpen}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <span className="hidden md:block" aria-hidden="true">{isOpen ? "‹" : "›"}</span>
              <span className="md:hidden" aria-hidden="true">×</span>
            </MotionButton>
          </div>

          {isOpen && user && (
            <div className="mx-3 mb-4 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/[0.07] dark:bg-white/[0.035]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-200">
                {(user.name || "U").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{user.name}</p>
                <p className="mt-0.5 truncate text-xs capitalize text-slate-500 dark:text-slate-400">{user.role}</p>
              </div>
            </div>
          )}

          <div className={`mx-4 mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500 ${isOpen ? "" : "sr-only"}`}>
            Workspace
          </div>
          <nav aria-label="Dashboard navigation" className="custom-scrollbar flex-1 space-y-1 overflow-y-auto px-3 pb-3">
            {menuItems.map((item) => (
              <SidebarItem key={item.path} item={item} isOpen={isOpen} />
            ))}
          </nav>

          <div className="border-t border-slate-200 p-3 dark:border-white/[0.07]">
            <motion.button
              type="button"
              layout
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              title={isOpen ? undefined : "Logout"}
              aria-label="Logout"
              className={`flex w-full items-center rounded-xl px-2.5 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400 dark:hover:bg-rose-400/10 dark:hover:text-rose-300 ${
                isOpen ? "gap-3" : "justify-center"
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-lg dark:bg-white/[0.06]" aria-hidden="true">↪</span>
              {isOpen && <span>Log out</span>}
            </motion.button>
          </div>
        </div>
      </MotionAside>
    </>
  );
}