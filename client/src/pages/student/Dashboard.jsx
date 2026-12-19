import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  LuGraduationCap as GraduationCap,
  LuCreditCard as CreditCard,
  LuCalendar as Calendar,
  LuBell as Bell,
  LuClock3 as Clock3,
  LuBookOpen as BookOpen,
  LuCircleCheck as CheckCircle,
  LuUser as User,
  LuChevronLeft as ChevronLeft,
  LuChevronRight as ChevronRight,
  LuTerminal as Terminal,
  LuShield as Shield,
  LuMail as Mail,
  LuPhone as Phone,
  LuMapPin as MapPin,
  LuExternalLink as ExternalLink,
} from "react-icons/lu";

import { useAuth } from "../../context/AuthContext";
import NoticeBoard from "../../components/Notices/NoticeBoard";

const StatCardBadge = ({ text }) => (
  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">
    {text}
  </span>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4)); // 4 represents May (0-indexed)
  const currentMonth = currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();

  const handlePrevMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1));
  };
  const upcoming = useMemo(
    () => [
      {
        date: "15 May",
        event: "Exam form deadline",
        subject: "Exam",
        tag: "EXAMS",
      },
      {
        date: "18 May",
        event: "Assignment submission (DSA)",
        subject: "DSA",
        tag: "ACADEMIC",
      },
      {
        date: "22 May",
        event: "Unit test 2",
        subject: "Test",
        tag: "EVENT",
      },
    ],
    []
  );

  const pending = useMemo(
    () => [
      {
        title: "DSA Assignment 3",
        status: "Overdue 1D",
        due: "17 May",
        color: "text-rose-300",
        dot: "bg-rose-500",
        badge: "bg-rose-500/10 text-rose-300 border border-rose-500/20",
      },
      {
        title: "MA201 Homework Set 4",
        status: "Due Today",
        due: "18 May",
        color: "text-amber-300",
        dot: "bg-amber-500",
        badge: "bg-amber-500/10 text-amber-300 border border-amber-500/20",
      },
      {
        title: "OS Lab Record",
        status: "Pending",
        due: "20 May",
        color: "text-sky-300",
        dot: "bg-sky-500",
        badge: "bg-sky-500/10 text-sky-300 border border-sky-500/20",
      },
    ],
    []
  );

  const stats = [
    {
      label: "Yearly Attendance",
      value: "92.4%",
      desc: "+2.5% From Last Month",
      icon: CheckCircle,
      badge: "GOOD"
    },
    {
      label: "Current CGPA",
      value: "3.86",
      desc: "Science/CS Stream",
      icon: GraduationCap,
      badge: "TOP 5%"
    },

    {
      label: "Fee Status",
      value: "Paid",
      desc: "Next Due: Aug 15",
      icon: CreditCard,
      badge: "CLEARED"
    },
  ];

  return (
    <div className="min-h-screen overflow-y-auto bg-[#0b0b0b] px-4 pb-20 pt-28 font-sans text-neutral-50 transition-colors duration-500 selection:bg-cyan-500 selection:text-black lg:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#1f2937_1px,transparent_1px)] opacity-30 [background-size:24px_24px]" />
      <div className="pointer-events-none absolute left-0 right-0 top-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent blur-2xl" />

      <main className="relative z-10 mx-auto max-w-[1400px] space-y-8">
        <header className="flex flex-col justify-between gap-6 border-b border-neutral-800/70 pb-7 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-neutral-950">
              <GraduationCap size={26} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-400">
                Identity protocol active: {user?.name || "Student"}
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                Student Dashboard
              </h1>
            </div>
          </div>
          <div className="flex items-center justify-between gap-6 md:justify-end">
            <div className="md:text-right">
              <p className="text-sm font-bold">Winter Semester 2024</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                B.Tech Computer Science · Year 3
              </p>
            </div>
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/60 transition hover:bg-white/[0.08]"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.1fr_2fr]">
          <div className="rounded-3xl border border-white/[0.08] bg-[#111] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                  <User size={15} className="text-white/60" />
                </span>
                <h2 className="text-lg font-bold">Student Profile</h2>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
                Year 3
              </span>
            </div>
            <div className="flex items-center gap-4 border-t border-white/[0.07] pt-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-200 to-slate-400 text-2xl font-black text-slate-950">
                {(user?.name || "A").charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xl font-black">{user?.name || "Alex Rivers"}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white/45">
                  Computer Science
                </p>
                <p className="mt-1 truncate text-xs text-white/35">
                  {user?.email || "alex@collegeportal.edu"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={idx}
                  className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6"
                >
                  <div className="mb-8 flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03]">
                      <Icon size={16} className="text-cyan-300" />
                    </span>
                    <StatCardBadge text={stat.badge} />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-black tracking-tight">{stat.value}</p>
                  <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.12em] text-white/30">
                    {stat.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1fr_1.2fr_1fr]">
          <div className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                <Calendar size={15} className="text-cyan-300" />
              </span>
              <h2 className="text-lg font-bold">Academic Calendar</h2>
            </div>
            <div className="mb-5 flex items-center justify-between rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={handlePrevMonth}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition hover:bg-white/[0.08] hover:text-white"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                {currentMonth}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={handleNextMonth}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition hover:bg-white/[0.08] hover:text-white"
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-y-3 text-center">
              {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
                <span key={day} className="text-[8px] font-black tracking-wider text-white/30">
                  {day}
                </span>
              ))}
              {Array(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay())
                .fill("")
                .map((_, index) => <span key={`empty-${index}`} />)}
              {Array.from(
                { length: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate() },
                (_, index) => index + 1
              ).map((day) => {
                const isToday =
                  new Date().getFullYear() === currentDate.getFullYear() &&
                  new Date().getMonth() === currentDate.getMonth() &&
                  new Date().getDate() === day;
                const isDemoHighlight =
                  currentDate.getFullYear() === 2026 &&
                  currentDate.getMonth() === 4 &&
                  day === 15;
                const isHighlighted = isToday || isDemoHighlight;

                return (
                  <span
                    key={`day-${day}`}
                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      isHighlighted ? "bg-white text-black" : "text-white/60"
                    }`}
                  >
                    {day}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.24em] text-white/35">
                  Stay ahead
                </p>
                <h2 className="mt-1 text-lg font-bold">Upcoming Timeline</h2>
              </div>
              <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-cyan-300">
                {upcoming.length + 1} events
              </span>
            </div>
            <div className="space-y-5 border-l border-white/10 pl-5">
              {upcoming.map((item, index) => (
                <div key={index} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-cyan-300" />
                  <h3 className="font-bold text-white/90">{item.event}</h3>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/40">
                      {item.date}
                    </span>
                    <span className="rounded bg-white/[0.06] px-2 py-1 text-[8px] font-black tracking-wider text-white/55">
                      {item.tag}
                    </span>
                  </div>
                </div>
              ))}
              <div className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-white/40" />
                <h3 className="font-bold text-white/90">Annual Tech Symposium</h3>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/40">
                    Nov 28
                  </span>
                  <span className="rounded bg-white/[0.06] px-2 py-1 text-[8px] font-black tracking-wider text-white/55">
                    EVENT
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
                  <Clock3 size={15} />
                </span>
                <h2 className="text-lg font-bold">Today’s Classes</h2>
              </div>
              <div className="space-y-3">
                {[
                  { time: "09:00 AM", subject: "Machine Learning", room: "LHC-102", icon: Terminal },
                  { time: "11:30 AM", subject: "Cloud Computing", room: "HALL 201", icon: BookOpen },
                ].map((course) => {
                  const Icon = course.icon;
                  return (
                    <div key={course.subject} className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
                      <Icon size={16} className="shrink-0 text-amber-300" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{course.subject}</p>
                        <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/35">
                          {course.time} · {course.room}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <BookOpen size={16} className="text-emerald-300" />
                <h2 className="text-lg font-bold">Library</h2>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.03] p-3">
                <div>
                  <p className="text-sm font-bold">Modern OS</p>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/35">
                    Tanenbaum · 3 cycles left
                  </p>
                </div>
                <span className="h-1.5 w-12 overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full w-[70%] rounded-full bg-emerald-400" />
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.24em] text-white/35">
                  Coursework
                </p>
                <h2 className="mt-1 text-lg font-bold">Pending Assignments</h2>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-white/35">
                {pending.length} tasks
              </span>
            </div>
            <div className="space-y-3">
              {pending.map((item) => (
                <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} />
                  <p className="min-w-0 flex-1 truncate text-sm font-bold">{item.title}</p>
                  <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[8px] font-bold uppercase tracking-wide ${item.badge}`}>
                    {item.status}
                  </span>
                  <span className="hidden text-[9px] font-bold uppercase tracking-wider text-white/35 sm:block">
                    {item.due}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-cyan-400/10 bg-gradient-to-br from-cyan-500/[0.08] to-[#111] p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-300/10 bg-cyan-300/[0.06]">
                <CreditCard size={15} className="text-cyan-300" />
              </span>
              <h2 className="text-lg font-bold">Financial Gate</h2>
            </div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
              Outstanding Account
            </p>
            <p className="mt-2 text-4xl font-black tracking-tight">₹1,82,450</p>
            <p className="mt-2 text-xs text-white/40">
              Tuition balance, fee ledger, and transaction sync
            </p>
            <button
              type="button"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-[9px] font-black uppercase tracking-[0.18em] text-black transition hover:bg-cyan-100"
            >
              Sync Transaction <ChevronRight size={14} />
            </button>
          </div>
        </section>

        <section className="rounded-3xl border border-white/[0.08] bg-[#111] p-5 sm:p-6" aria-label="Notices">
          <NoticeBoard />
        </section>

        <footer className="grid gap-8 border-t border-white/[0.07] pt-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-black">
                <GraduationCap size={19} />
              </span>
              <h2 className="font-black">College Portal</h2>
            </div>
            <p className="mt-4 max-w-sm text-[10px] font-medium uppercase leading-relaxed tracking-wider text-white/35">
              Unified academic workspace for schedules, library records, and semester finances.
            </p>
          </div>
          <div>
            <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-white/35">
              Academic Support
            </h3>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/65">
              <span className="flex items-center gap-2"><Shield size={13} /> IT Helpdesk</span>
              <span className="flex items-center gap-2"><BookOpen size={13} /> Library Services</span>
            </div>
          </div>
          <div>
            <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-white/35">
              Direct Contact
            </h3>
            <div className="mt-4 space-y-2 text-xs text-white/65">
              <p className="flex items-center gap-2"><Mail size={13} /> support@collegeportal.edu</p>
              <p className="flex items-center gap-2"><Phone size={13} /> +1 (888) 123-4567</p>
              <p className="flex items-center gap-2"><MapPin size={13} /> Campus Center, Block A</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-5 text-[8px] font-bold uppercase tracking-[0.15em] text-white/30 md:col-span-3">
            <span>© 2024 College Portal</span>
            <span className="flex items-center gap-2">System Status: Optimal <ExternalLink size={10} /></span>
          </div>
        </footer>
      </main>
    </div>
  );
}
