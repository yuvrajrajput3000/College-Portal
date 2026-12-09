import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  LuGraduationCap as GraduationCap,
  LuCreditCard as CreditCard,
  LuCalendar as Calendar,
  LuBell as Bell,
  LuClock3 as Clock3,
  LuBookOpen as BookOpen,
  LuBus as Bus,
  LuCircleCheck as CheckCircle,
  LuUser as User,
  LuChevronLeft as ChevronLeft,
  LuChevronRight as ChevronRight,
  LuTerminal as Terminal,
  LuShield as Shield,
  LuMail as Mail,
  LuPhone as Phone,
  LuMapPin as MapPin,
  LuExternalLink as ExternalLink
} from "react-icons/lu";

import { useAuth } from "../../context/AuthContext";
import NoticeBoard from "../../components/Notices/NoticeBoard";

const StatCardBadge = ({ text }) => (
  <span className="px-3 py-1 bg-gray-200 dark:bg-white/[0.04] rounded-full text-[9px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase">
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
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black overflow-y-auto px-4 pt-28 pb-20 lg:px-10 custom-scrollbar">
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>

      <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">

        {/* TOP HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-neutral-800/60 pb-8"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gray-100 dark:bg-[#e2e2e2] rounded-[1.25rem] flex items-center justify-center text-gray-900 dark:text-[#111] font-black text-3xl shadow-[0_0_30px_rgba(0,0,0,0.05)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              <GraduationCap size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
                College Portal <span className="text-gray-400 dark:text-white/40 font-medium tracking-normal text-xl">/ Student Oracle</span>
              </h1>
              <p className="text-[9px] font-bold text-gray-500 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                Identity Protocol Active: {user?.name || "Student"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-8 mt-6 md:mt-0">
            <div className="text-right hidden sm:block">
              <h3 className="text-[13px] font-bold text-gray-900 dark:text-white tracking-wide">Winter Semester 2024</h3>
              <p className="text-[9px] font-bold text-cyan-600 dark:text-cyan-400 tracking-[0.2em] uppercase mt-1">
                B.TECH COMPUTER SCIENCE • YEAR 3
              </p>
            </div>
            <div className="w-px h-8 bg-gray-200 dark:bg-white/10 hidden sm:block" />
            <button className="w-12 h-12 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] transition-colors">
              <Bell size={20} className="text-gray-500 dark:text-white/60" />
            </button>
          </div>
        </motion.div>

        {/* PROFILE */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr] gap-12">

          {/* Profile */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                  <User size={14} className="text-gray-600 dark:text-white/60" />
                </div>
                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Profile</h3>
              </div>
              <button className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase hover:text-gray-900 dark:hover:text-white transition-colors">Edit</button>
            </div>

            <div className="border-t border-gray-200 dark:border-neutral-800/60 py-6 flex items-center gap-5">
              <div className="w-20 h-20 bg-gray-100 dark:bg-white rounded-2xl relative overflow-hidden flex-shrink-0 border border-gray-200 dark:border-white/10">
                {/* Mock image fallback to initials if no image */}
                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-white dark:to-gray-400 flex items-center justify-center text-gray-900 dark:text-black font-black text-3xl">
                  {(user?.name || "A").charAt(0)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-[#111]" />
              </div>
              <div>
                <h3 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white leading-none">
                  {user?.name || "Alex Rivers"}
                </h3>
                <p className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mt-3">
                  CS • YEAR 3
                </p>
                <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">
                  {user?.email || "alex@collegeportal.edu"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3 STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={idx}
                className="border-t border-gray-200 dark:border-neutral-800/60 py-8 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900/[0.01] dark:from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="flex justify-between items-start mb-12">
                  <div className="w-10 h-10 rounded-full border border-gray-200 dark:border-white/[0.08] flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                    <Icon size={16} className="text-gray-400 dark:text-white/40" />
                  </div>
                  <StatCardBadge text={stat.badge} />
                </div>

                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mb-2">
                    {stat.label}
                  </p>
                  <h2 className="text-[3.5rem] font-black italic tracking-tighter text-gray-900 dark:text-white/90 leading-none">
                    {stat.value}
                  </h2>
                  <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-4">
                    {stat.desc}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* MIDDLE GRID: Calendar, Timeline, Library, Daily Oracle */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr_1fr] gap-8 pt-8">

          {/* Academic Oracle (Calendar) */}
          <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/[0.05] rounded-[2rem] p-6 md:p-8 space-y-6 shadow-sm dark:shadow-none hover:border-gray-300 dark:hover:border-white/[0.1] transition-colors duration-300">
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <Calendar size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Academic Oracle</h3>
            </div>

            <div className="flex items-center justify-between border border-gray-200 dark:border-white/[0.04] rounded-full p-1 bg-gray-50 dark:bg-white/[0.02] w-full">
              <button onClick={handlePrevMonth} className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-gray-900 dark:hover:text-white"><ChevronLeft size={14} /></button>
              <span className="text-[10px] font-bold tracking-[0.2em] text-gray-700 dark:text-white/80 uppercase">{currentMonth}</span>
              <button onClick={handleNextMonth} className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-gray-900 dark:hover:text-white"><ChevronRight size={14} /></button>
            </div>

            <div className="border-t border-gray-200 dark:border-neutral-800/60 py-8">
              <div className="grid grid-cols-7 gap-y-6 text-center">
                {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(d => (
                  <div key={d} className="text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">{d}</div>
                ))}

                {/* Dynamic Calendar Grid */}
                {Array(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()).fill("").map((_, i) => <div key={`empty-${i}`} />)}
                {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate() }, (_, i) => i + 1).map(day => {
                  const isToday = new Date().getFullYear() === currentDate.getFullYear() && new Date().getMonth() === currentDate.getMonth() && new Date().getDate() === day;
                  // Fallback for demo: if we are in May 2026, highlight the 15th to match the mock data
                  const isDemoHighlight = currentDate.getFullYear() === 2026 && currentDate.getMonth() === 4 && day === 15;
                  const isHighlighted = isToday || isDemoHighlight;

                  return (
                    <div
                      key={`day-${day}`}
                      className={isHighlighted
                        ? "w-8 h-8 mx-auto bg-gray-900 dark:bg-white rounded-full flex items-center justify-center text-white dark:text-black font-black text-xs shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.4)]"
                        : "text-xs font-bold text-gray-400 dark:text-white/60 flex items-center justify-center h-8"}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-8 pt-2">
            <div>
              <p className="text-[9px] font-black tracking-[0.3em] text-gray-300 dark:text-white/20 uppercase border-b border-gray-100 dark:border-white/[0.05] pb-3 mb-6">Timeline</p>

              <div className="space-y-8 border-l border-gray-200 dark:border-white/[0.05] ml-2">
                {upcoming.map((item, i) => (
                  <div key={i} className="relative pl-6">
                    <div className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-gray-400 dark:bg-white/40" />
                    <h4 className="text-lg font-bold text-gray-800 dark:text-white/90 mb-1">{item.event}</h4>
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase">{item.date}</span>
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/[0.08] rounded text-[8px] font-black tracking-[0.1em] text-gray-500 dark:text-white/60 uppercase">{item.tag}</span>
                    </div>
                  </div>
                ))}
                {/* Padding item to match image */}
                <div className="relative pl-6">
                  <div className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-gray-400 dark:bg-white/40" />
                  <h4 className="text-lg font-bold text-gray-800 dark:text-white/90 mb-1">Annual Tech Symposium</h4>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase">NOV 28</span>
                    <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/[0.08] rounded text-[8px] font-black tracking-[0.1em] text-gray-500 dark:text-white/60 uppercase">EVENT</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Library & Daily Oracle */}
          {/* CUSTOMIZE GAP HERE: Change gap-20 to gap-16 (smaller), gap-24 (larger), etc. */}
          <div className="flex flex-col gap-24">
            {/* Library */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full border border-cyan-200 dark:border-cyan-500/20 flex items-center justify-center bg-cyan-50 dark:bg-cyan-500/10">
                  <BookOpen size={14} className="text-cyan-600 dark:text-cyan-400" />
                </div>
                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Library</h3>
              </div>

              <div className="space-y-4 pl-2">
                <div className="flex items-start gap-4">
                  <p className="text-[9px] font-black tracking-[0.1em] text-cyan-600/80 dark:text-cyan-400/80 uppercase w-16 pt-3.5">Active</p>
                  <div className="w-4 border-t border-cyan-200 dark:border-cyan-500/30 mt-4" />
                  
                  <div className="flex-1 space-y-3 bg-emerald-50/50 dark:bg-emerald-500/[0.02] border border-emerald-100/50 dark:border-emerald-500/10 rounded-xl p-3 shadow-sm dark:shadow-none">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                         <BookOpen size={12} className="text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black italic text-emerald-900 dark:text-emerald-100 leading-tight">Modern OS<br/><span className="text-[9px] text-emerald-600/70 dark:text-emerald-400/60 font-bold tracking-widest not-italic">TANENBAUM</span></h4>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[8px] font-black tracking-[0.2em] text-emerald-600/60 dark:text-emerald-400/50 uppercase">3 cycles left</p>
                      <div className="w-12 h-1 bg-emerald-200/50 dark:bg-emerald-500/20 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 dark:bg-emerald-400 w-[70%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Today's Classes */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full border border-amber-200 dark:border-amber-500/20 flex items-center justify-center bg-amber-50 dark:bg-amber-500/10">
                  <Clock3 size={14} className="text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Today's Classes</h3>
              </div>

              <div className="space-y-4 pl-2">
                <div className="flex items-start gap-4">
                  <p className="text-[9px] font-black tracking-[0.1em] text-amber-600/80 dark:text-amber-400/80 uppercase w-16 pt-3.5">09:00 AM</p>
                  <div className="w-4 border-t border-amber-200 dark:border-amber-500/30 mt-4" />
                  
                  <div className="flex items-center gap-3 bg-amber-50/50 dark:bg-amber-500/[0.02] border border-amber-100/50 dark:border-amber-500/10 rounded-xl p-2.5 pr-4 flex-1 shadow-sm dark:shadow-none">
                    <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center">
                       <Terminal size={12} className="text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <h4 className="text-[13px] font-black italic text-amber-900 dark:text-amber-100">Machine Learning</h4>
                      <p className="text-[9px] font-bold tracking-[0.1em] text-amber-600/60 dark:text-amber-400/50 uppercase mt-0.5">LHC-102</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <p className="text-[9px] font-black tracking-[0.1em] text-gray-400 dark:text-white/30 uppercase w-16 pt-3.5">11:30 AM</p>
                  <div className="w-4 border-t border-gray-200 dark:border-white/10 mt-4" />
                  
                  <div className="flex items-center gap-3 bg-sky-50/50 dark:bg-sky-500/[0.02] border border-sky-100/50 dark:border-sky-500/10 rounded-xl p-2.5 pr-4 flex-1 shadow-sm dark:shadow-none">
                    <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-500/20 flex items-center justify-center">
                       <BookOpen size={12} className="text-sky-600 dark:text-sky-400" />
                    </div>
                    <div>
                      <h4 className="text-[13px] font-black italic text-sky-900 dark:text-sky-100">Cloud Computing</h4>
                      <p className="text-[9px] font-bold tracking-[0.1em] text-sky-600/60 dark:text-sky-400/50 uppercase mt-0.5">HALL 201</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTIONS: Financial Gate & Notice Board */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-12 pt-12 border-t border-gray-100 dark:border-white/[0.05] mt-12">

          <div className="space-y-6 lg:order-last border-l border-gray-100 dark:border-white/[0.05] pl-12">
            <div className="flex items-center justify-end gap-3 px-2">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <CreditCard size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Financial Gate</h3>
            </div>

            <div className="text-right mt-8">
              <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase mb-2">Outstanding Account</p>
              <h2 className="text-5xl font-black italic tracking-tighter text-gray-900 dark:text-white/90 mb-8">₹1,82,450</h2>

              <button className="w-full bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 text-white dark:text-black rounded-xl py-4 text-[10px] font-black tracking-[0.2em] uppercase flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                Sync Transaction <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="space-y-6 pr-6">
            <div className="pt-2">
              <NoticeBoard />
            </div>
          </div>

        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-100 dark:border-white/[0.05] mt-12 pt-16 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1.5fr] gap-12">

            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-gray-900 dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-black font-black text-lg">
                  <GraduationCap size={20} />
                </div>
                <h2 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">College Portal</h2>
              </div>
              <p className="text-[10px] font-bold tracking-[0.15em] text-gray-500 dark:text-white/20 uppercase leading-relaxed mb-6 max-w-xs">
                The central intelligence protocol for the modern academic experience. Empowering over 45k students through real-time data sync and architectural excellence.
              </p>
              <div className="flex items-center gap-4 text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase">
                <a href="#" className="hover:text-gray-900 dark:hover:text-white">Twitter</a>
                <a href="#" className="hover:text-gray-900 dark:hover:text-white">Github</a>
                <a href="#" className="hover:text-gray-900 dark:hover:text-white">LinkedIn</a>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase mb-8">Academic Support</p>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full border border-gray-100 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                    <User size={12} className="text-gray-400 dark:text-white/40" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-800 dark:text-white/80">IT Helpdesk</h5>
                    <p className="text-[7px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">Support Node</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full border border-gray-100 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                    <BookOpen size={12} className="text-gray-400 dark:text-white/40" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-800 dark:text-white/80">Library Services</h5>
                    <p className="text-[7px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">Digital Arch</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full border border-gray-100 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                    <Shield size={12} className="text-gray-400 dark:text-white/40" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-800 dark:text-white/80">Registrar Office</h5>
                    <p className="text-[7px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">Identity Ver.</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase mb-8">Direct Contact</p>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Mail size={12} className="text-gray-400 dark:text-white/40" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-800 dark:text-white/80">support@collegeportal.edu</h5>
                    <p className="text-[7px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">Primary Response Node</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Phone size={12} className="text-gray-400 dark:text-white/40" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-800 dark:text-white/80">+1 (888) 123-4567</h5>
                    <p className="text-[7px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">Emergency Uplink Available</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <MapPin size={12} className="text-gray-400 dark:text-white/40" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-800 dark:text-white/80">Silicon Forest, SF-A12</h5>
                    <p className="text-[7px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-1">Campus Core Coordinates</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <div className="bg-white dark:bg-[#111111]/80 border border-gray-200 dark:border-white/[0.04] rounded-3xl p-6 w-full max-w-[300px] shadow-sm dark:shadow-none">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] dark:bg-emerald-400 dark:shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                  <h5 className="text-[10px] font-black tracking-[0.1em] text-gray-600 dark:text-white/80 uppercase">System Status: Optimal</h5>
                </div>
                <p className="text-[9px] font-bold tracking-[0.1em] text-gray-500 dark:text-white/40 uppercase leading-relaxed mb-6">
                  Dashboard synchronized with campus mainframe. All protocols operating at 99.9% efficiency.
                </p>
                <button className="w-full bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.05] hover:bg-gray-100 dark:hover:bg-white/[0.08] transition-colors text-gray-700 dark:text-white rounded-xl py-3 text-[9px] font-black tracking-[0.2em] uppercase flex items-center justify-center gap-2">
                  System Diagnostics <ExternalLink size={10} />
                </button>
              </div>
            </div>

          </div>

          <div className="flex flex-col md:flex-row items-center justify-between mt-16 pt-8 border-t border-gray-100 dark:border-white/[0.02]">
            <p className="text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
              © 2024 College Portal Intelligence Protocol
            </p>
            <div className="flex items-center gap-6 mt-4 md:mt-0 text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
              <a href="#" className="hover:text-gray-900 dark:hover:text-white">Privacy Encryption</a>
              <a href="#" className="hover:text-gray-900 dark:hover:text-white">Access Agreement</a>
              <a href="#" className="hover:text-gray-900 dark:hover:text-white">Student Codex</a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}