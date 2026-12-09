import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const MotionDiv = motion.div;
const MotionSpan = motion.span;

export default function SidebarItem({ item, isOpen }) {
  const location = useLocation();
  const active =
    location.pathname === item.path ||
    location.pathname.startsWith(`${item.path}/`);

  return (
    <Link
      to={item.path}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      title={isOpen ? undefined : item.label}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#10141b]"
    >
      <MotionDiv
        layout
        whileHover={{ x: isOpen ? 2 : 0 }}
        whileTap={{ scale: 0.98 }}
        className={`group relative flex w-full items-center overflow-hidden rounded-xl border px-2.5 py-2 transition-colors duration-200 ${
          isOpen ? "gap-3" : "justify-center"
        } ${
          active
            ? "border-indigo-100 bg-indigo-50 text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-200"
            : "border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
        }`}
      >
        {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-r-full bg-indigo-600 dark:bg-indigo-300" />}
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg transition-colors ${
          active ? "bg-white text-indigo-700 shadow-sm dark:bg-white/[0.08] dark:text-indigo-100" : "bg-slate-100 dark:bg-white/[0.04]"
        }`} aria-hidden="true">
          {item.icon}
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          {isOpen && (
            <MotionSpan
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              className="truncate text-[13px] font-semibold"
            >
              {item.label}
            </MotionSpan>
          )}
        </AnimatePresence>
        {active && isOpen && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-300" />}
      </MotionDiv>
    </Link>
  );
}