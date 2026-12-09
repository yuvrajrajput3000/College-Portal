import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function SidebarItem({ item, isOpen }) {
  const location = useLocation();
  const active = location.pathname === item.path;

  return (
    <Link to={item.path}>
      <motion.div
        layout
        whileHover={{
          scale: 1.02,
          x: isOpen ? 4 : 0,
        }}
        whileTap={{
          scale: 0.98,
        }}
        className={`
          relative flex items-center w-full p-3 rounded-2xl group overflow-hidden transition-all duration-300
          ${isOpen ? "gap-4" : "justify-center"}
          ${active
            ? "border border-gray-200 dark:border-white/[0.12] shadow-sm dark:shadow-[inset_0_0_10px_rgba(30, 30, 30, 1)] bg-gray-50 dark:bg-white/[0.05]"
            : "hover:bg-gray-100 dark:hover:bg-white/[0.03] border border-transparent"
          }
        `}
      >
        {/* ICON */}
        <motion.div
          layout
          className={`
            relative flex items-center justify-center
            w-10 h-10 min-w-[40px]
            rounded-xl p-[1.5px]
            overflow-hidden
            transition-all duration-300
            ${active
              ? "bg-gradient-to-br from-gray-200 via-gray-400 to-gray-600 shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(30, 30, 30, 1)]"
              : "bg-gray-100 dark:bg-white/[0.08] group-hover:bg-gray-200 dark:group-hover:bg-white/[0.15]"
            }
          `}
        >
          <div className={`
            w-full h-full flex items-center justify-center rounded-[10px]
            transition-colors duration-300
            ${active ? "bg-white dark:bg-[#202020] text-gray-900 dark:text-white" : "bg-white dark:bg-[#202020] text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"}
          `}>
            <span className="text-xl flex items-center justify-center leading-none">
              {item.icon}
            </span>
          </div>
        </motion.div>

        {/* LABEL */}
        <AnimatePresence mode="popLayout" initial={false}>
          {isOpen && (
            <motion.span
              layout
              initial={{
                opacity: 0,
                x: -10,
                width: 0,
              }}
              animate={{
                opacity: 1,
                x: 0,
                width: "auto",
              }}
              exit={{
                opacity: 0,
                x: -10,
                width: 0,
              }}
              className={`
                font-medium text-[13px]
                tracking-wide whitespace-nowrap overflow-hidden
                ${active
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-500 dark:text-white/60 group-hover:text-gray-900 dark:group-hover:text-white/90"
                }
              `}
            >
              {item.label}
            </motion.span>
          )}
        </AnimatePresence>

        {/* ACTIVE DOT */}
        <AnimatePresence>
          {active && isOpen && (
            <motion.div
              layout
              initial={{
                opacity: 0,
                scale: 0,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0,
              }}
              className="
                ml-auto
                w-1.5 h-1.5
                rounded-full
                bg-gray-900 dark:bg-white
                shadow-[0_0_8px_rgba(0,0,0,0.2)] dark:shadow-[0_0_8px_rgba(255,255,255,0.8)]
                shrink-0
              "
            />
          )}
        </AnimatePresence>
      </motion.div>
    </Link>
  );
}