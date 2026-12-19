import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { sidebarConfig } from "./sidebar.config";
import SidebarItem from "./SidebarItem";
import { motion, AnimatePresence } from "framer-motion";

export default function Sidebar({ isOpen, toggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  // const [mounted, setMounted] = useState(false);

  // useEffect(() => {
  //   const t = setTimeout(() => setMounted(true), 50);
  //   return () => clearTimeout(t);
  // }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const role = user?.role || "student";
  const menuItems = sidebarConfig[role] || [];

  return (
    <motion.aside
      initial={false}
      animate={{
        width: isOpen ? 280 : 88,
      }}
      transition={{
        type: "tween",
        ease: [0.22, 1, 0.36, 1],
        duration: 0.3,
      }}
      className="fixed left-0 top-0 z-50 flex h-screen flex-col text-gray-800 dark:text-[#F5F3FA]"
      style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" }}
    >
      <div
        className="
          relative h-full flex flex-col
          bg-white dark:bg-[#1E1B29]
          backdrop-blur-3xl
          border-r border-gray-200 dark:border-white/[0.075]
          shadow-[4px_0_40px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_40px_rgba(0,0,0,0.28)]
          rounded-r-[28px]
          overflow-hidden
        "
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#6D50B5]/[0.025] via-transparent to-[#6D50B5]/[0.045] dark:from-[#6D50B5]/10 dark:to-[#252132]/20 pointer-events-none" />
        {/* HEADER */}
        <div className="px-6 py-8 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isOpen && (
              <motion.div
                initial={{
                  opacity: 0,
                  x: -20,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                exit={{
                  opacity: 0,
                  x: -20,
                }}
                className="flex items-center gap-3"
              >
                <div
                  className="
                    w-10 h-10 rounded-xl
                    bg-gradient-to-br
                    from-gray-100 to-gray-200 dark:from-[#372F4D] dark:to-[#252132]
                    border border-gray-200 dark:border-white/10
                    flex items-center justify-center
                    shadow-lg
                  "
                >
                  <div
                    className="
                      w-5 h-5 border-2 border-[#6D50B5] dark:border-[#B8A4F2]
                      rounded-sm rotate-45
                    "
                  />
                </div>

                <div>
                  <h1
                    className="
                      text-[14px]
                      font-bold
                      tracking-[0.2em]
                      text-gray-900 dark:text-[#F5F3FA]
                      uppercase
                    "
                  >
                    College
                  </h1>

                  <p
                    className="
                      text-[10px]
                      text-gray-500 dark:text-[#8B839C]
                      tracking-[0.1em]
                      uppercase
                    "
                  >
                    Portal
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* TOGGLE */}
          <motion.button
            onClick={toggle}
            whileHover={{
              scale: 1.1,
            }}
            whileTap={{
              scale: 0.9,
            }}
            className="
              w-8 h-8 rounded-full
              flex items-center justify-center
              bg-gray-100 dark:bg-[#252132]
              border border-gray-200 dark:border-white/[0.075]
              text-gray-500 dark:text-[#B4ADC2]
              hover:bg-gray-200 dark:hover:bg-[#2F2A40] hover:text-gray-900 dark:hover:text-[#F5F3FA]
              transition-all duration-300
            "
          >
            <motion.div
              animate={{
                rotate: isOpen ? 0 : 180,
              }}
            >
              ◀
            </motion.div>
          </motion.button>
        </div>

        {/* DIVIDER */}
        <div className="mx-6 mb-4">
          <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent" />
        </div>

        {/* USER */}
        <AnimatePresence mode="wait">
          {isOpen && user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 mb-4 overflow-hidden"
            >
              <div
                className="
                  rounded-3xl
                  bg-gray-50 dark:bg-[#252132]
                  border border-gray-200 dark:border-white/[0.075]
                  p-4
                  flex items-center gap-3
                "
              >
                <div
                  className="
                    relative w-11 h-11 rounded-full p-[1.5px]
                    bg-gradient-to-br from-gray-200 via-gray-400 to-gray-600 dark:from-[#6D50B5] dark:via-[#7D61C9] dark:to-[#B8A4F2]
                    shadow-[0_0_15px_rgba(0,0,0,0.08)] dark:shadow-[0_0_15px_rgba(109,80,181,0.2)]
                    flex-shrink-0
                  "
                >
                  <div className="w-full h-full rounded-full bg-white dark:bg-[#1E1B29] flex items-center justify-center text-[12px] font-bold text-gray-800 dark:text-[#F5F3FA] border border-gray-200 dark:border-white/10">
                    {(user?.name || "U").charAt(0).toUpperCase()}
                  </div>
                </div>

                <div className="overflow-hidden">
                  <p className="text-[12px] font-semibold text-gray-900 dark:text-[#F5F3FA] truncate">
                    {user.name}
                  </p>

                  <p
                    className="
                      text-[10px]
                      text-gray-500 dark:text-[#8B839C]
                      truncate uppercase
                      tracking-wide
                    "
                  >
                    {user.role}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MENU */}
        <div
          className="
            flex-1 overflow-y-auto
            px-4 py-4 space-y-2
            [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]
          "
        >
          {menuItems.map((item) => (
            <SidebarItem
              key={item.path}
              item={item}
              isOpen={isOpen}
            />
          ))}
        </div>

        {/* LOGOUT */}
        <div className={`${isOpen ? "p-4" : "p-2"} mt-auto`}>
          <motion.button
            layout
            whileHover={{
              scale: 1.02,
              x: isOpen ? 4 : 0,
            }}
            whileTap={{
              scale: 0.98,
            }}
            onClick={handleLogout}
            className={`
              relative flex items-center w-full p-3 rounded-2xl group overflow-hidden transition-all duration-300
              border border-transparent hover:bg-gray-50 dark:hover:bg-[#2F2A40] hover:border-gray-200 dark:hover:border-white/10
              ${isOpen ? "gap-4" : "justify-center"}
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
                bg-gray-100 dark:bg-[#252132] group-hover:bg-gray-200 dark:group-hover:bg-[#372F4D]
              `}
            >
              <div className={`
                w-full h-full flex items-center justify-center rounded-[10px]
                transition-colors duration-300
                bg-white dark:bg-[#1E1B29] text-gray-500 dark:text-[#B4ADC2] group-hover:text-gray-900 dark:group-hover:text-[#B8A4F2]
              `}>
                <span className="text-xl flex items-center justify-center leading-none">
                  🚪
                </span>
              </div>
            </motion.div>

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
                    text-gray-600 dark:text-[#B4ADC2] group-hover:text-gray-900 dark:group-hover:text-[#F5F3FA]
                  `}
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.aside>
  );
}