import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const MotionMain = motion.main;

export default function DashboardLayout({ children, isOpen }) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const updateViewport = () => setIsDesktop(mediaQuery.matches);

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  return (
    <div className="min-h-screen">
      <MotionMain
        initial={false}
        animate={{
          marginLeft: isDesktop ? (isOpen ? 264 : 76) : 0,
        }}
        transition={{
          type: "tween",
          ease: [0.22, 1, 0.36, 1],
          duration: 0.25,
        }}
        className="min-h-screen min-w-0 bg-slate-50 text-slate-900 dark:bg-[#0b0b0b] dark:text-white relative"
      >
        <div className="min-h-screen w-full">{children}</div>
      </MotionMain>
    </div>
  );
}