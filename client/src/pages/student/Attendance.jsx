import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
    LuBell as Bell,
    LuCalendar as Calendar,
    LuCircleCheck as CheckCircle,
    LuCircleX as XCircle,
    LuClock3 as Clock3,
    LuTrendingUp as TrendingUp,
    LuUser as User,
    LuBookOpen as BookOpen,
    LuTriangleAlert as AlertTriangle,
    LuChevronLeft as ChevronLeft,
    LuChevronRight as ChevronRight,
    LuActivity as Activity,
} from "react-icons/lu";

import { useAuth } from "../../context/AuthContext";

const Badge = ({ text }) => (
    <span className="px-3 py-1 bg-gray-200 dark:bg-white/[0.04] rounded-full text-[9px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase">
        {text}
    </span>
);

export default function Attendance() {
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date(2026, 4)); // 4 represents May (0-indexed)
    const [selectedDate, setSelectedDate] = useState(22);
    const currentMonthStr = currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();

    const handlePrevMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1));
        setSelectedDate(null);
    };

    const handleNextMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1));
        setSelectedDate(null);
    };

    const handleDateClick = (day) => {
        setSelectedDate(day);
    };

    const festivals = useMemo(() => ({
        "2026-4-15": "Spring Fest",
        "2026-4-22": "Tech Symposium",
        "2026-4-25": "Cultural Night",
        "2026-5-5": "Environment Day",
        "2026-7-15": "Independence Day",
        "2026-9-31": "Halloween",
        "2026-11-25": "Christmas",
    }), []);

    const stats = [
        {
            label: "Overall Attendance",
            value: "92.4%",
            desc: "+2.5% From Last Month",
            icon: CheckCircle,
            badge: "GOOD",
        },
        {
            label: "Present Classes",
            value: "148",
            desc: "Total attended lectures",
            icon: BookOpen,
            badge: "PRESENT",
        },
        {
            label: "Absent Classes",
            value: "12",
            desc: "Missed academic sessions",
            icon: XCircle,
            badge: "ABSENT",
        },
        {
            label: "Required Attendance",
            value: "75%",
            desc: "Minimum exam eligibility",
            icon: TrendingUp,
            badge: "TARGET",
        },
    ];

    const subjects = useMemo(
        () => [
            { name: "Data Structures", percent: 94, present: 32, total: 34 },
            { name: "Operating System", percent: 88, present: 28, total: 32 },
            { name: "DBMS", percent: 91, present: 30, total: 33 },
            { name: "Computer Networks", percent: 76, present: 25, total: 33 },
            { name: "Mathematics", percent: 68, present: 21, total: 31 },
        ],
        []
    );

    const weekly = [
        { day: "MON", value: 85 },
        { day: "TUE", value: 92 },
        { day: "WED", value: 78 },
        { day: "THU", value: 95 },
        { day: "FRI", value: 88 },
        { day: "SAT", value: 60 },
    ];

    const logs = [
        { time: "09:00 AM", subject: "Data Structures", status: "Present" },
        { time: "11:00 AM", subject: "Operating System", status: "Present" },
        { time: "01:30 PM", subject: "Mathematics", status: "Absent" },
        { time: "03:00 PM", subject: "DBMS", status: "Present" },
    ];

    const getStatus = (percent) => {
        if (percent >= 85) return { text: "Excellent", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" };
        if (percent >= 75) return { text: "Safe", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" };
        return { text: "Critical", color: "text-rose-500 bg-rose-500/10 border-rose-500/20" };
    };

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const presentDays = [1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 16, 18, 19, 20, 22, 23, 25, 26, 27, 29, 30];
    const absentDays = [3, 10, 17, 24, 31];

    return (
        <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black overflow-y-auto px-4 pt-28 pb-20 lg:px-10">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
            <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>
            
            <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">

                {/* HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-white/[0.04] pb-8"
                >
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-gray-100 dark:bg-[#e2e2e2] rounded-[1.25rem] flex items-center justify-center text-gray-900 dark:text-[#111] font-black text-3xl">
                            A
                        </div>
                        <div>
                            <h1 className="text-2xl font-black italic tracking-tighter">
                                Attendance Oracle
                            </h1>
                            <p className="text-[9px] font-bold text-gray-500 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                                Real-time academic presence protocol: {user?.name || "Student"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-8 mt-6 md:mt-0">
                        <div className="text-right hidden sm:block">
                            <h3 className="text-[13px] font-bold">{user?.email || "student@collegeportal.edu"}</h3>
                            <p className="text-[9px] font-bold text-cyan-600 dark:text-cyan-400 tracking-[0.2em] uppercase mt-1">
                                B.Tech Computer Science
                            </p>
                        </div>
                        <button className="w-12 h-12 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                            <Bell size={20} className="text-gray-500 dark:text-white/60" />
                        </button>
                    </div>
                </motion.div>

                {/* STATS */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, idx) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="border-t border-gray-200 dark:border-white/[0.04] py-8"
                            >
                                <div className="flex justify-between items-start mb-12">
                                    <div className="w-10 h-10 rounded-full border border-gray-200 dark:border-white/[0.08] flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                        <Icon size={16} className="text-gray-400 dark:text-white/40" />
                                    </div>
                                    <Badge text={stat.badge} />
                                </div>

                                <p className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mb-2">
                                    {stat.label}
                                </p>
                                <h2 className="text-[3.5rem] font-black italic tracking-tighter leading-none">
                                    {stat.value}
                                </h2>
                                <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mt-4">
                                    {stat.desc}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>

                {/* SUBJECT ATTENDANCE */}
                <section className="space-y-6">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                            <Activity size={14} />
                        </div>
                        <h3 className="text-xl font-black italic tracking-tighter">
                            Subject Attendance
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {subjects.map((sub, idx) => {
                            const status = getStatus(sub.percent);
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.08 }}
                                    className="border-t border-gray-200 dark:border-white/[0.04] py-6 flex flex-col sm:flex-row items-center gap-6 group"
                                >
                                    <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="40" cy="40" r="36" stroke="currentColor" className="text-gray-100 dark:text-white/[0.03]" strokeWidth="6" fill="none" />
                                            <circle
                                                cx="40"
                                                cy="40"
                                                r="36"
                                                stroke="currentColor"
                                                className={sub.percent >= 85 ? "text-emerald-500" : sub.percent >= 75 ? "text-amber-500" : "text-rose-500"}
                                                strokeWidth="6"
                                                fill="none"
                                                strokeLinecap="round"
                                                strokeDasharray="226"
                                                strokeDashoffset={226 - (226 * sub.percent) / 100}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                                            <span className="text-[13px] font-black italic tracking-tighter text-gray-900 dark:text-white">{sub.percent}%</span>
                                        </div>
                                    </div>

                                    <div className="flex-1 w-full text-center sm:text-left">
                                        <div className="flex flex-col sm:flex-row items-center justify-between mb-4 sm:mb-2 gap-3 sm:gap-0">
                                            <h4 className="text-lg font-black italic tracking-tighter text-gray-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                                                {sub.name}
                                            </h4>
                                            <span className={`px-2.5 py-1 rounded-lg border text-[8px] font-black tracking-[0.2em] uppercase ${status.color}`}>
                                                {status.text}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-center sm:justify-start gap-4 sm:gap-6 mt-4">
                                            <div>
                                                <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-1">Attended</p>
                                                <p className="text-sm font-bold text-gray-800 dark:text-white/90">{sub.present}</p>
                                            </div>
                                            <div className="w-px h-6 bg-gray-200 dark:bg-white/10" />
                                            <div>
                                                <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-1">Total</p>
                                                <p className="text-sm font-bold text-gray-800 dark:text-white/90">{sub.total}</p>
                                            </div>
                                            <div className="w-px h-6 bg-gray-200 dark:bg-white/10" />
                                            <div>
                                                <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-1">Absent</p>
                                                <p className="text-sm font-bold text-gray-800 dark:text-white/90">{sub.total - sub.present}</p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>

                {/* WARNING */}
                <section className="border-t border-gray-200 dark:border-white/[0.04] py-8 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center shrink-0">
                        <AlertTriangle className="text-rose-500" size={18} />
                    </div>
                    <div>
                        <h3 className="text-lg font-black italic tracking-tighter text-rose-500">
                            Attendance Warning
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-white/50 mt-1">
                            Mathematics is below the required 75% attendance. You need to attend next 4 classes to reach safe zone.
                        </p>
                    </div>
                </section>

                {/* WEEKLY + CALENDAR */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-12">
                    <section className="space-y-6">
                        <div className="flex items-center gap-3 px-2">
                            <Clock3 size={16} />
                            <h3 className="text-xl font-black italic tracking-tighter">
                                Weekly Metrics
                            </h3>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {weekly.map((item) => (
                                <div
                                    key={item.day}
                                    className="border-t border-gray-200 dark:border-white/[0.04] flex flex-col items-center py-6"
                                >
                                    <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-4">
                                        {item.day}
                                    </p>
                                    <div className="relative w-16 h-16 flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="32" cy="32" r="28" stroke="currentColor" className="text-gray-100 dark:text-white/[0.05]" strokeWidth="3" fill="none" />
                                            <circle
                                                cx="32"
                                                cy="32"
                                                r="28"
                                                stroke="currentColor"
                                                className="text-gray-900 dark:text-white/60"
                                                strokeWidth="3"
                                                fill="none"
                                                strokeDasharray="175"
                                                strokeDashoffset={175 - (175 * item.value) / 100}
                                            />
                                        </svg>
                                        <span className="absolute text-[10px] font-black">
                                            {item.value}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-3">
                                <Calendar size={16} />
                                <h3 className="text-xl font-black italic tracking-tighter">
                                    Monthly Calendar
                                </h3>
                            </div>

                            <div className="flex items-center gap-3 border border-gray-200 dark:border-white/[0.04] rounded-full p-1 bg-gray-50 dark:bg-white/[0.02]">
                                <button onClick={handlePrevMonth} className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-gray-900 dark:hover:text-white transition-colors">
                                    <ChevronLeft size={14} />
                                </button>
                                <span className="text-[10px] font-bold tracking-[0.2em] text-gray-700 dark:text-white/80 uppercase">
                                    {currentMonthStr}
                                </span>
                                <button onClick={handleNextMonth} className="w-8 h-8 flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-gray-900 dark:hover:text-white transition-colors">
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 dark:border-white/[0.04] py-8">
                            <div className="grid grid-cols-7 gap-y-5 text-center">
                                {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                                    <div key={d} className="text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
                                        {d}
                                    </div>
                                ))}

                                {Array(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()).fill("").map((_, i) => (
                                    <div key={`empty-${i}`} />
                                ))}

                                {calendarDays.map((day) => {
                                    // For months other than May 2026, let's just make it look somewhat populated
                                    const isCurrentDemoMonth = currentDate.getFullYear() === 2026 && currentDate.getMonth() === 4;
                                    
                                    const isPresent = isCurrentDemoMonth ? presentDays.includes(day) : (day % 3 !== 0 && day % 7 !== 0);
                                    const isAbsent = isCurrentDemoMonth ? absentDays.includes(day) : (day % 3 === 0 && day % 7 !== 0);
                                    const isSelected = day === selectedDate;

                                    return (
                                        <button
                                            key={day}
                                            onClick={() => handleDateClick(day)}
                                            className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-black relative transition-all ${isSelected
                                                    ? "bg-gray-900 dark:bg-white text-white dark:text-black shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.4)]"
                                                    : "text-gray-500 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/[0.05]"
                                                }`}
                                        >
                                            {day}
                                            {!isSelected && (
                                                <span
                                                    className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${isPresent
                                                            ? "bg-emerald-500"
                                                            : isAbsent
                                                                ? "bg-rose-500"
                                                                : "bg-gray-300 dark:bg-white/20"
                                                        }`}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Festival Info section */}
                            {selectedDate && festivals[`${currentDate.getFullYear()}-${currentDate.getMonth()}-${selectedDate}`] && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-6 pt-6 border-t border-gray-200 dark:border-white/[0.04] flex items-center gap-4"
                                >
                                    <div className="w-10 h-10 rounded-full border border-fuchsia-200 dark:border-fuchsia-500/20 bg-fuchsia-50 dark:bg-fuchsia-500/10 flex items-center justify-center shrink-0">
                                        <span className="text-[16px]">🎉</span>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black tracking-[0.2em] text-fuchsia-600/80 dark:text-fuchsia-400/80 uppercase">Festival</p>
                                        <h4 className="text-[15px] font-black italic text-fuchsia-900 dark:text-fuchsia-100">
                                            {festivals[`${currentDate.getFullYear()}-${currentDate.getMonth()}-${selectedDate}`]}
                                        </h4>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </section>
                </div>

                {/* RECENT LOGS */}
                <section className="space-y-6 pt-8 border-t border-gray-100 dark:border-white/[0.05]">
                    <div className="flex items-center gap-3 px-2">
                        <Clock3 size={16} />
                        <h3 className="text-xl font-black italic tracking-tighter">
                            Recent Attendance Logs
                        </h3>
                    </div>

                    <div className="space-y-6 pl-2 border-l border-gray-200 dark:border-white/[0.05] ml-2">
                        {logs.map((log, idx) => (
                            <div key={idx} className="relative pl-6">
                                <div className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full ${log.status === "Present" ? "bg-emerald-500" : "bg-rose-500"
                                    }`} />
                                <h4 className="text-lg font-bold text-gray-800 dark:text-white/90 mb-1">
                                    {log.subject}
                                </h4>
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase">
                                        {log.time}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded text-[8px] font-black tracking-[0.1em] uppercase ${log.status === "Present"
                                            ? "bg-emerald-500/10 text-emerald-500"
                                            : "bg-rose-500/10 text-rose-500"
                                        }`}>
                                        {log.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    );
}