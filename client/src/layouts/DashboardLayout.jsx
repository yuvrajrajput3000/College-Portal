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
        className="flex-1 min-h-screen bg-[#f8f9fa] dark:bg-[#0b0b0b] text-gray-900 dark:text-white overflow-hidden relative"
      >
        <div className="h-full w-full">{children}</div>
      </motion.div>
    </div>
  );
}