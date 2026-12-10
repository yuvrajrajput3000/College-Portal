import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const roles = [
  {
    id: "student",
    label: "Student",
    description: "Access attendance, results, assignments, timetable, and fee status.",
    tag: "Student portal",
    accent: "indigo",
    route: "/dashboard",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422A12.083 12.083 0 0121 18.5c0 1.657-4.03 3-9 3s-9-1.343-9-3a12.083 12.083 0 012.84-7.922L12 14z" />
      </svg>
    ),
  },
  {
    id: "faculty",
    label: "Faculty",
    description: "Manage your courses, mark attendance, upload materials and grade students.",
    tag: "Faculty portal",
    accent: "emerald",
    route: "/faculty/dashboard",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    id: "admin",
    label: "Admin",
    description: "Full access to users, departments, notices, fee records and system settings.",
    tag: "Admin portal",
    accent: "rose",
    route: "/admin/dashboard",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
];

const C = {
  indigo: {
    idle:     "border-slate-200/90 bg-white/80 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10",
    active:   "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-400 dark:bg-indigo-500/15 dark:ring-indigo-500/30",
    icon:     "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    tag:      "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    btn:      "bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600",
    check:    "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  },
  emerald: {
    idle:     "border-slate-200/90 bg-white/80 hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10",
    active:   "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200 dark:border-emerald-400 dark:bg-emerald-500/15 dark:ring-emerald-500/30",
    icon:     "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    tag:      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    btn:      "bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600",
    check:    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  rose: {
    idle:     "border-slate-200/90 bg-white/80 hover:border-rose-300 hover:bg-rose-50/60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10",
    active:   "border-rose-500 bg-rose-50 ring-2 ring-rose-200 dark:border-rose-400 dark:bg-rose-500/15 dark:ring-rose-500/30",
    icon:     "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    tag:      "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    btn:      "bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600",
    check:    "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  },
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 14 },
  show: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: "spring", stiffness: 320, damping: 26 },
  },
};

export default function RoleSelect() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [selected, setSelected] = useState(null);
  const [loading,  setLoading]  = useState(false);

  const chosenRole  = roles.find((r) => r.id === selected);
  const chosenColor = chosenRole ? C[chosenRole.accent] : C.indigo;

 const handleContinue = async () => {
  if (!selected || loading) return;
  setLoading(true);

  await new Promise((res) => setTimeout(res, 650));

  // ✅ SAVE ROLE
  localStorage.setItem("role", selected);

  navigate(chosenRole.route);
};

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10 dark:bg-[#080b10] sm:px-6 sm:py-14">
      <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-500/10" />
      <div className="pointer-events-none absolute -bottom-36 -left-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-500/10" />
      <motion.div
        className="relative w-full max-w-5xl"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: "easeOut" }}
      >
        {/* Header */}
        <div className="mb-9 text-center sm:mb-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-slate-700 dark:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Who are you today?
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Welcome,{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {user?.name || user?.fullName || "there"}
            </span>
            . Pick your portal to continue.
          </p>
        </div>

        {/* Role cards */}
        <motion.div
          className="grid gap-4 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {roles.map((role) => {
            const c = C[role.accent];
            const isSelected = selected === role.id;

            return (
              <motion.button
                key={role.id}
                variants={cardVariants}
                whileHover={{ y: -3, transition: { duration: 0.16 } }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setSelected(role.id)}
                className={`group flex h-full w-full rounded-2xl border p-5 text-left shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 sm:p-6 ${
                  isSelected ? c.active : c.idle
                }`}
              >
                <div className="flex w-full items-start gap-4">
                  {/* Icon */}
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${c.icon}`}>
                    {role.icon}
                  </div>

                  {/* Body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {role.label}
                      </p>
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            key="check"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 420, damping: 22 }}
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${c.check}`}
                          >
                            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${c.tag}`}>
                      {role.tag}
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      {role.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Continue button — slides up only when a role is selected */}
        <AnimatePresence>
          {selected && (
            <motion.div
              key="continue-btn"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="mx-auto mt-6 max-w-md"
            >
              <button
                onClick={handleContinue}
                disabled={loading}
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 disabled:opacity-60 dark:focus-visible:ring-offset-[#080b10] ${chosenColor.btn}`}
              >
                {loading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Entering portal…
                  </>
                ) : (
                  <>
                    Continue as {chosenRole?.label}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Switch account */}
        <p className="mt-8 text-center text-sm text-slate-400 dark:text-slate-500">
          Not you?{" "}
          <button
            onClick={() => navigate("/login")}
            className="font-medium text-slate-600 underline-offset-2 hover:underline dark:text-slate-300"
          >
            Switch account
          </button>
        </p>
      </motion.div>
    </section>
  );
}