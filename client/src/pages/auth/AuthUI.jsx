// Shared Auth UI Components
// Premium design system for Login, Signup, and VerifyOtp pages

import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";
import college1 from "../../assets/college1.jpg";
import college2 from "../../assets/college2.jpg";
import college3 from "../../assets/college3.jpg";
import college4 from "../../assets/college4.jpg";
import college5 from "../../assets/college5.jpg";

/* ─── Marquee Data ─── */
const marqueeData = [
  {
    title: "10X Faster Admissions",
    subtitle: "Streamlined workflow for everyone",
    image: college1,
  },
  {
    title: "95% Student Satisfaction",
    subtitle: "Highly rated academic support",
    image: college2,
  },
  {
    title: "1.4M+ Applications",
    subtitle: "Trusted by students worldwide",
    image: college3,
  },
  {
    title: "Top Ranked Campus",
    subtitle: "Excellence in every corner",
    image: college4,
  },
  {
    title: "AI Powered Learning",
    subtitle: "Future-ready technology integration",
    image: college5,
  },
];

/* ─── Marquee Card (Premium Silver) ─── */
function MarqueeCard({ title, subtitle, image }) {
  return (
    <div className="relative rounded-2xl p-[1px] mb-4 flex-shrink-0 group z-0"
      style={{
        background: "linear-gradient(145deg, rgba(192,192,192,0.4), rgba(120,120,120,0.1), rgba(192,192,192,0.25))",
      }}
    >
      <div
        className="rounded-2xl p-4 relative overflow-hidden bg-[#111]"
        style={{
          background: "linear-gradient(160deg, rgba(17,17,17,0.96), rgba(11,11,11,0.99))",
          backdropFilter: "blur(20px)",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            background: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.15) 50%, transparent 70%)",
          }}
        />

        <div
          className="relative aspect-[16/9] w-full rounded-xl mb-3 p-[1px] overflow-hidden bg-white/10"
          style={{
            background: "linear-gradient(145deg, rgba(200,200,210,0.35), rgba(100,100,110,0.1), rgba(200,200,210,0.2))",
          }}
        >
          <div className="relative z-0 h-full w-full rounded-[10px] overflow-hidden bg-[#171717]">
            <img
              src={image}
              alt={title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 block w-full h-full object-cover object-center opacity-100
              transition-transform duration-700 ease-out
              group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
            <div
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                boxShadow: "inset 0 0 30px rgba(192,192,192,0.06)",
              }}
            />
          </div>
        </div>

        <div className="relative z-10">
          <h3 className="text-white/90 text-base font-semibold tracking-tight">
            {title}
          </h3>
          <p className="text-white/40 text-xs mt-0.5">{subtitle}</p>
        </div>

        <div
          className="absolute bottom-0 left-[15%] right-[15%] h-[1px] z-10"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(192,192,192,0.15), transparent)",
          }}
        />
      </div>
    </div>
  );
}

/* ─── Marquee Panel ─── */
export function MarqueePanel() {
  return (
    <div className="relative h-full overflow-hidden" style={{ backgroundColor: "#0b0b0b" }}>
      <div className="absolute inset-0 opacity-[0.03]">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="absolute inset-0 z-10 pointer-events-none" style={{ background: "linear-gradient(to bottom, #0b0b0b 0%, transparent 14%, transparent 86%, #0b0b0b 100%)" }} />

      <div className="relative z-20 h-full">
        <div
          className="flex flex-col p-6 will-change-transform"
          style={{
            animation: "marqueeScroll 25s linear infinite",
          }}
        >
          {[...marqueeData, ...marqueeData].map((card, idx) => (
            <MarqueeCard key={idx} {...card} />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marqueeScroll {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
      `}</style>
    </div>
  );
}

/* ─── Animated Border (Google AI multicolor OR rich silver) ─── */
export function AnimatedBorder({ children, variant = "multicolor" }) {
  const { isDark } = useTheme();
  const isSilver = variant === "silver";

  // Silver uses a rich platinum conic gradient; multicolor uses Google AI colors
  const borderGradient = isSilver
    ? "conic-gradient(from 0deg, #9ca3af, #e5e7eb, #6b7280, #d1d5db, #9ca3af)"
    : "conic-gradient(from 0deg, #4f46e5, #9ca3af, #e5e7eb, #4f46e5)";

  const spinSpeed = isSilver ? "6s" : "4s";

  // Silver gets a stronger outer glow halo
  const outerGlow = isSilver
    ? `0 0 20px rgba(200,200,210,0.08),
       0 0 50px rgba(192,192,200,0.05),
       0 0 80px rgba(180,180,195,0.03),
       0 0 120px rgba(160,160,180,0.02)`
    : `0 0 25px rgba(59,130,246,0.15),
       0 0 60px rgba(99,102,241,0.08),
       0 0 100px rgba(100,140,180,0.02)`;

  return (
    <div className="relative rounded-[22px]">
      {/* Outer glow halo */}
      <div
        className="absolute -inset-[1px] rounded-[23px] pointer-events-none"
        style={{ boxShadow: outerGlow }}
      />

      {/* Rotating border - Thinner border for multicolor variant */}
      <div className={`relative rounded-[22px] ${isSilver ? "p-[2px]" : "p-[0.1px]"}`}>
        <div className="absolute inset-0 rounded-[22px] overflow-hidden">
          <div
            className="absolute inset-[-50%]"
            style={{
              background: borderGradient,
              animation: `borderSpin ${spinSpeed} linear infinite`,
            }}
          />
        </div>

        {/* Inner silver border layer */}
        <div className="relative rounded-[20px] p-[0.01px]"
          style={{
            background: isSilver
              ? "linear-gradient(160deg, rgba(210,215,225,0.25), rgba(140,140,150,0.08), rgba(210,215,225,0.2))"
              : "linear-gradient(160deg, rgba(200,210,220,0.2), rgba(100,110,120,0.05), rgba(200,210,220,0.15))",
          }}
        >
          <div
            className="relative rounded-[19px] overflow-hidden"
            style={{
              background: isDark ? "linear-gradient(165deg, rgba(22,38,46,0.97), rgba(14,24,28,0.99))" : "linear-gradient(165deg, #ffffff, #f9fafb)",
              backdropFilter: "blur(40px)",
              boxShadow: isDark ? `
                inset 0 1px 0 rgba(255,255,255,${isSilver ? "0.07" : "0.05"}),
                inset 0 -1px 0 rgba(0,0,0,0.3),
                0 25px 50px rgba(0,0,0,0.4)
              ` : `
                inset 0 1px 0 rgba(255,255,255,0.8),
                0 10px 30px rgba(0,0,0,0.05)
              `,
            }}
          >
            {/* Noise texture overlay */}
            <div
              className="absolute inset-0 opacity-[0.015] pointer-events-none mix-blend-overlay"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              }}
            />

            {/* Top silver highlight edge */}
            <div
              className="absolute top-0 left-[10%] right-[10%] h-[1px] pointer-events-none"
              style={{
                background: `linear-gradient(90deg, transparent, rgba(200,210,220,${isSilver ? "0.22" : "0.15"}), transparent)`,
              }}
            />

            {/* Silver glow accent top-left */}
            <div
              className="absolute top-0 left-0 w-[200px] h-[200px] pointer-events-none"
              style={{
                background: `radial-gradient(circle at top left, rgba(192,200,210,${isSilver ? "0.06" : "0.04"}), transparent 70%)`,
              }}
            />

            {/* Silver bottom-right accent (silver variant only) */}
            {isSilver && (
              <div
                className="absolute bottom-0 right-0 w-[150px] h-[150px] pointer-events-none"
                style={{
                  background: "radial-gradient(circle at bottom right, rgba(200,205,215,0.04), transparent 70%)",
                }}
              />
            )}

            {children}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes borderSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/* ─── Page Layout Wrapper (with optional marquee) ─── */
// borderVariant: "multicolor" (Google AI colors) or "silver" (platinum/silver)
export function AuthPageLayout({ children, showMarquee = false, borderVariant = "multicolor" }) {
  const { isDark } = useTheme();
  return (
    <div className="flex min-h-screen w-full bg-[#f8f9fa] dark:bg-[#080b10]">
      {/* LEFT MARQUEE PANEL — sticky to prevent scrolling out of view */}
      {showMarquee && (
        <div className="hidden lg:block lg:w-[40%] xl:w-[35%] border-r border-gray-200 dark:border-white/[0.08] sticky top-0 h-screen overflow-hidden">
          <MarqueePanel />
        </div>
      )}

      {/* RIGHT / CENTER SIDE — min-h-screen allows page scrolling if needed, preventing double scrollbars */}
      <div
        className={`w-full ${showMarquee ? "lg:w-[60%] xl:w-[65%]" : ""} relative flex flex-col items-center justify-center min-h-screen px-4 py-8 sm:px-6 sm:py-12 bg-[#f8f9fa] dark:bg-[#080b10]`}
      >
        {/* DECORATIVE BLOBS */}
        <div className="absolute top-0 right-0 h-[min(70vw,500px)] w-[min(70vw,500px)] rounded-full bg-indigo-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[min(55vw,300px)] w-[min(55vw,300px)] rounded-full bg-sky-400/[0.04] blur-[100px]" />

        <div className="relative z-20 w-full max-w-[520px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <AnimatedBorder variant={borderVariant}>
              <div className="p-5 sm:p-7 md:p-8">
                {children}
              </div>
            </AnimatedBorder>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ─── Shared style tokens ─── */
export const inputCls = `w-full rounded-xl
  bg-gray-50/80 dark:bg-white/[0.035]
  border border-gray-200 dark:border-white/[0.09]
  px-4 py-3 text-sm text-gray-900 dark:text-white
  placeholder:text-gray-400 dark:placeholder:text-white/20
  focus:outline-none focus:ring-2 focus:ring-indigo-500/15
  focus:border-indigo-500/60 dark:focus:border-indigo-300/50
  transition duration-200`;

export const labelCls =
  "text-[11px] uppercase tracking-[0.14em] text-gray-500 dark:text-white/55 font-semibold";
