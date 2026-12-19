import { motion } from "framer-motion";

export default function DashboardLayout({ children, isOpen }) {
  return (
    <div className="flex">
      <motion.div
        initial={false}
        animate={{
          marginLeft: isOpen ? 280 : 88,
        }}
        transition={{
          type: "tween",
          ease: [0.22, 1, 0.36, 1],
          duration: 0.3,
        }}
        className="relative min-h-screen flex-1 overflow-hidden bg-[#f8f9fa] text-gray-900 dark:bg-[#1E1B29] dark:text-[#F5F3FA]"
      >
        <div className="h-full w-full">{children}</div>
      </motion.div>
    </div>
  );
}