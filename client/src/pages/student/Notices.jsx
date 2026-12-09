// D:\College-Portal\client\src\pages\student\Notices.jsx

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

const TRUNCATE_LENGTH = 200;

export default function Notices() {
  const [notices,  setNotices]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [filter,   setFilter]   = useState("all"); // "all" | "student" | "faculty"
  const [expandedNotices, setExpandedNotices] = useState({}); // { [noticeId]: true/false }

  const token = sessionStorage.getItem("token");
  const payload = JSON.parse(atob(token.split(".")[1]));
  console.log(payload);

  const toggleExpand = (id) => {
    setExpandedNotices((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchNotices = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/notices", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setNotices(data.data.notices);
      else setError(data.message || "Failed to load notices");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotices(); }, []);

  const targetBadge = (target) => ({
    all:     "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300 dark:border dark:border-purple-500/20",
    student: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 dark:border dark:border-blue-500/20",
    faculty: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-300 dark:border dark:border-green-500/20",
  }[target] || "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-white/60 dark:border dark:border-white/10");

  const targetLabel = (target) => ({
    all:     "Everyone",
    student: "Students",
    faculty: "Faculty",
  }[target] || target);

  const filteredNotices = filter === "all"
    ? notices
    : notices.filter((n) => n.target === filter || n.target === "all");

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black">
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>
      
      <div className="mx-auto max-w-[1000px] px-4 pt-28 pb-10 lg:px-8 space-y-10 relative z-10">

        {/* ── Header Area ─────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase mb-3">
              Campus Board
            </p>
            <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white">
              STUDENT NOTICE BOARD
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              All institutional announcements for you
            </p>
          </div>
          <button
            onClick={fetchNotices}
            disabled={loading}
            className="flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-white dark:bg-white/[0.04] border border-[#e2e8f0] dark:border-white/[0.06] hover:bg-[#f8f9fa] dark:hover:bg-white/[0.08] text-xs font-bold tracking-[0.1em] uppercase text-slate-700 dark:text-white/80 transition-all shadow-sm dark:shadow-none disabled:opacity-50"
          >
            <svg className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582M20 20v-5h-.581M5.635 19A9 9 0 1 0 4.582 9" />
            </svg>
            Refresh
          </button>
        </div>

        {/* ── Filter Tabs ─────────────────────────────────────── */}
        <div className="flex items-center gap-2 flex-wrap border-b border-[#e2e8f0] dark:border-white/[0.06] pb-4">
          {["all", "student", "faculty"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-5 py-2 rounded-xl text-[11px] font-black tracking-[0.15em] uppercase transition-all ${
                filter === tab
                  ? "bg-slate-900 text-white dark:bg-white dark:text-black shadow-md"
                  : "bg-transparent text-slate-500 dark:text-white/40 hover:bg-slate-100 dark:hover:bg-white/[0.03]"
              }`}
            >
              {tab === "all" ? "All" : tab === "student" ? "For Students" : "For Faculty"}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase">
              Total Count
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#f8f9fa] dark:bg-[#0f1115]/80 border border-[#e2e8f0] dark:border-white/[0.04] text-[10px] font-bold text-slate-700 dark:text-white/70">
              {filteredNotices.length}
            </span>
          </div>
        </div>

        {/* ── States & List ─────────────────────────────────────────── */}
        <div className="relative min-h-[400px]">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="w-10 h-10 border-4 border-slate-200 dark:border-white/10 border-t-slate-800 dark:border-t-white rounded-full animate-spin" />
              <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase">Syncing Oracle...</p>
            </div>
          ) : error ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 mb-4 rounded-full bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                <span className="text-2xl">⚠️</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white mb-2">{error}</p>
              <button
                onClick={fetchNotices}
                className="mt-2 px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-black tracking-[0.1em] uppercase transition-all hover:opacity-90"
              >
                Re-establish Uplink
              </button>
            </div>
          ) : filteredNotices.length === 0 ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
               <div className="w-16 h-16 mb-6 rounded-full bg-slate-50 dark:bg-[#0f1115]/80 border border-[#e2e8f0] dark:border-white/[0.04] flex items-center justify-center">
                 <span className="text-2xl opacity-50">📭</span>
               </div>
               <p className="text-lg font-black italic tracking-tight text-slate-900 dark:text-white mb-2">NO RECORDS FOUND</p>
               <p className="text-[11px] font-bold tracking-[0.1em] text-slate-500 dark:text-slate-400 uppercase">
                 {filter !== "all"
                   ? `No active broadcasts for "${filter}" category.`
                   : "The campus board is currently empty."}
               </p>
             </div>
          ) : (
            <div className="space-y-4">
              {filteredNotices.map((n, i) => {
                const isLong = n.content && n.content.length > TRUNCATE_LENGTH;
                const isExpanded = !!expandedNotices[n.id || i];

                return (
                  <div
                    key={n.id || i}
                    className="group relative border-t border-[#e2e8f0] dark:border-white/[0.04] py-8 transition-all duration-300"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    {/* Subtle hover gradient background effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-transparent dark:from-white/[0.02] dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    
                    <div className="relative z-10">
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                            {n.title}
                          </h3>
                          {/* Timestamp */}
                          <div className="flex items-center gap-2 mt-3">
                             <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-white/20" />
                             <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase">
                               {new Date(n.created_at).toLocaleDateString("en-IN", {
                                 day: "numeric", month: "short", year: "numeric",
                               })}
                             </p>
                          </div>
                        </div>
                        <span className={`shrink-0 px-3 py-1 rounded-lg text-[9px] font-black tracking-[0.2em] uppercase border ${targetBadge(n.target)}`}>
                          {targetLabel(n.target)}
                        </span>
                      </div>

                      {/* Content with expand/collapse for long notices */}
                      {n.content && (
                        <div>
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed max-w-4xl whitespace-pre-wrap">
                            {isLong && !isExpanded
                              ? n.content.slice(0, TRUNCATE_LENGTH).trimEnd() + "..."
                              : n.content}
                          </p>

                          {isLong && (
                            <button
                              onClick={() => toggleExpand(n.id || i)}
                              className="mt-4 flex items-center gap-2 text-[11px] font-black tracking-[0.15em] uppercase text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white transition-colors duration-200"
                            >
                              {isExpanded ? "Read Less" : "Read More"}
                              <svg
                                className={`w-3.5 h-3.5 transition-transform duration-300 ${isExpanded ? "rotate-180" : "rotate-0"}`}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2.5}
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}