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
            ? "border border-[#6D50B5]/25 dark:border-[#6D50B5]/40 shadow-[inset_0_0_18px_rgba(109,80,181,0.08)] dark:shadow-[inset_0_0_18px_rgba(109,80,181,0.12)] bg-[#F1ECFA] dark:bg-[#372F4D]"
            : "hover:bg-gray-100 dark:hover:bg-[#2F2A40] border border-transparent"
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
              ? "bg-gradient-to-br from-[#6D50B5] via-[#7D61C9] to-[#B8A4F2] shadow-[0_0_15px_rgba(109,80,181,0.16)] dark:shadow-[0_0_15px_rgba(109,80,181,0.2)]"
              : "bg-gray-100 dark:bg-[#252132] group-hover:bg-gray-200 dark:group-hover:bg-[#372F4D]"
            }
          `}
        >
          <div className={`
            w-full h-full flex items-center justify-center rounded-[10px]
            transition-colors duration-300
            ${active ? "bg-white dark:bg-[#1E1B29] text-[#35294B] dark:text-[#F5F3FA]" : "bg-white dark:bg-[#1E1B29] text-gray-500 dark:text-[#B4ADC2] group-hover:text-gray-900 dark:group-hover:text-[#F5F3FA]"}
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
                  ? "text-[#35294B] dark:text-[#F5F3FA]"
                  : "text-gray-600 dark:text-[#B4ADC2] group-hover:text-gray-900 dark:group-hover:text-[#F5F3FA]"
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
                bg-[#6D50B5] dark:bg-[#B8A4F2]
                shadow-[0_0_8px_rgba(109,80,181,0.4)] dark:shadow-[0_0_8px_rgba(184,164,242,0.8)]
                shrink-0
              "
            />
          )}
        </AnimatePresence>
      </motion.div>
    </Link>
  );
}