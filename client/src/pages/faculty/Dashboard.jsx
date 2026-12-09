import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import NoticeBoard from "../../components/Notices/NoticeBoard";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";
import {
  LuLayoutDashboard as DashboardIcon,
  LuFileText as FileText,
  LuCircleCheck as CheckCircle,
  LuCircleX as XCircle,
  LuSend as Send,
  LuRefreshCw as RefreshCw,
  LuPlus as Plus,
  LuUser as User,
  LuActivity as Activity,
  LuDatabase as Database
} from "react-icons/lu";

const statusConfig = {
  draft: { color: "text-slate-500 dark:text-slate-400", badge: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300 dark:border-white/10", icon: FileText },
  submitted: { color: "text-amber-500 dark:text-amber-400", badge: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20", icon: Send },
  approved: { color: "text-blue-500 dark:text-blue-400", badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20", icon: CheckCircle },
  rejected: { color: "text-red-500 dark:text-red-400", badge: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20", icon: XCircle },
  published: { color: "text-emerald-500 dark:text-emerald-400", badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20", icon: CheckCircle },
};

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const { token: authToken, user } = useAuth();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const stats = useMemo(() => ({
    total: batches.length,
    draft: batches.filter((b) => b.status === "draft").length,
    submitted: batches.filter((b) => b.status === "submitted").length,
    approved: batches.filter((b) => b.status === "approved").length,
    published: batches.filter((b) => b.status === "published").length,
    rejected: batches.filter((b) => b.status === "rejected").length,
  }), [batches]);

  const fetchBatches = async (silent = false) => {
    const liveToken = authToken || sessionStorage.getItem("token");

    if (!liveToken) {
      setError("Token not found. Please login again.");
      setBatches([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const res = await axios.get(`/api/faculty/results/batches`, {
        headers: { Authorization: `Bearer ${liveToken}` },
      });
      const list = res?.data?.data?.batches || [];
      setBatches(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Faculty dashboard fetch error:", err?.response?.data || err.message);
      setError(err?.response?.data?.message || "Failed to load batches");
      setBatches([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchBatches(); }, []);

  const firstLetter = (user?.name || "F").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black px-4 pt-28 pb-20 lg:px-10 overflow-y-auto custom-scrollbar">
      
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>
      
      <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">

        {/* ── HEADER ── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 dark:border-neutral-800/60 pb-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gray-100 dark:bg-[#e2e2e2] rounded-[1.5rem] flex items-center justify-center text-gray-900 dark:text-[#111] font-black text-4xl shadow-[0_0_30px_rgba(0,0,0,0.05)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)] relative">
                {firstLetter}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#f8f9fa] dark:bg-[#0b0b0b] rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)] dark:shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                </div>
            </div>
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase mb-3">
                Faculty Dashboard
              </p>
              <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">
                {user?.name || "Faculty Member"}
              </h1>
              <p className="mt-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-[0.2em] uppercase">
                {user?.department || "Academic"} • ID: {user?.faculty_id || "FAC-000"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchBatches(true)}
              disabled={refreshing}
              className="flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-white dark:bg-white/[0.04] border border-[#e2e8f0] dark:border-white/[0.06] hover:bg-[#f8f9fa] dark:hover:bg-white/[0.08] text-[10px] font-black tracking-[0.2em] uppercase text-slate-700 dark:text-white/80 transition-all shadow-sm dark:shadow-none disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => navigate("/faculty/upload")}
              className="flex items-center justify-center gap-2 h-10 px-6 bg-slate-900 dark:bg-white text-white dark:text-black rounded-xl text-[10px] font-black tracking-[0.2em] uppercase hover:opacity-90 active:scale-95 transition-all shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              <Plus className="w-3.5 h-3.5" /> Upload Results
            </button>
          </div>
        </motion.div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 font-medium">
            ⚠️ {error}
          </div>
        )}

        <div className="space-y-16">
          
          {/* ── STATS ── */}
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <Activity size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Overview</h3>
            </div>
            
            <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8 grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-6">
              {[
                { label: "Total Uploads", value: stats.total, color: "text-slate-900 dark:text-white", border: "border-slate-300 dark:border-slate-700" },
                { label: "Draft", value: stats.draft, color: "text-slate-500 dark:text-slate-400", border: "border-slate-300 dark:border-slate-700" },
                { label: "Submitted", value: stats.submitted, color: "text-amber-500 dark:text-amber-400", border: "border-amber-500/30" },
                { label: "Approved", value: stats.approved, color: "text-blue-500 dark:text-blue-400", border: "border-blue-500/30" },
                { label: "Published", value: stats.published, color: "text-emerald-500 dark:text-emerald-400", border: "border-emerald-500/30" },
                { label: "Rejected", value: stats.rejected, color: "text-red-500 dark:text-red-400", border: "border-red-500/30" },
              ].map((stat) => (
                <div key={stat.label} className={`border-l-2 ${stat.border} pl-4 flex flex-col min-h-[60px] justify-center`}>
                  <p className="text-[9px] font-black tracking-[0.2em] text-[#94a3b8] uppercase mb-1">{stat.label}</p>
                  <p className={`text-2xl font-black italic tracking-tighter ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── BATCH LIST ── */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                  <Database size={14} className="text-gray-600 dark:text-white/60" />
                </div>
                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Uploaded Results</h3>
              </div>
            </div>

            <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-4 relative min-h-[300px]">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase">Loading...</p>
                </div>
              ) : batches.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 mb-6 rounded-full bg-slate-50 dark:bg-[#0f1115]/80 border border-[#e2e8f0] dark:border-white/[0.04] flex items-center justify-center">
                    <Database className="w-6 h-6 text-slate-400 opacity-50" />
                  </div>
                  <p className="text-lg font-black italic tracking-tight text-slate-900 dark:text-white mb-2">NO RESULTS UPLOADED</p>
                  <p className="text-[11px] font-bold tracking-[0.1em] text-slate-500 dark:text-slate-400 uppercase mb-6">
                    Your saved, submitted, and published results will appear here.
                  </p>
                  <button
                    onClick={() => navigate("/faculty/upload")}
                    className="px-6 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-[9px] font-black tracking-[0.2em] uppercase text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Upload Results
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pt-4">
                  {batches.map((b, i) => {
                    const cfg = statusConfig[b.status] || statusConfig.draft;
                    const Icon = cfg.icon;

                    return (
                      <div key={b.id} className="group relative border-b border-[#e2e8f0] dark:border-white/[0.04] pb-6 mb-6 last:border-0 last:mb-0 last:pb-0 transition-all duration-300" style={{ animationDelay: `${i * 50}ms` }}>
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-50 to-transparent dark:from-white/[0.02] dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -mx-4 rounded-xl" />
                        
                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="mt-1 w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-white dark:bg-[#0b0b0b] shrink-0">
                              <Icon size={14} className={cfg.color.split(" ")[0]} />
                            </div>

                            <div>
                              <div className="flex items-center gap-3 mb-2">
                                <span className={`px-2.5 py-0.5 rounded border text-[8px] font-black tracking-[0.1em] uppercase ${cfg.badge}`}>
                                  {String(b.status || "draft")}
                                </span>
                                <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase">
                                  UPLOAD #{b.id}
                                </span>
                              </div>

                              <h4 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1">
                                {b.course} — {b.branch}
                              </h4>
                              <p className="text-[10px] font-bold tracking-[0.1em] text-slate-500 dark:text-slate-400 uppercase">
                                Year {b.year} · Sem {b.semester} · {b.course_type}
                              </p>

                              {b.status === "rejected" && b.rejection_reason && (
                                <div className="mt-3 text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-3 py-2 rounded-lg inline-block">
                                  Rejection Note: {b.rejection_reason}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col sm:items-end gap-1 shrink-0 ml-12 sm:ml-0">
                            <p className="text-[8px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase">
                              {b.submitted_at ? "Submitted" : "Created"}
                            </p>
                            <p className="text-xs font-bold text-slate-700 dark:text-white/80">
                              {new Date(b.submitted_at || b.created_at).toLocaleDateString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric",
                              })}
                            </p>
                            {b.published_at && (
                              <p className="text-[9px] font-black tracking-[0.1em] text-emerald-500 dark:text-emerald-400 uppercase mt-2 border border-emerald-200 dark:border-emerald-500/20 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10">
                                Published
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
          
          {/* ── NOTICES ── */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <FileText size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Notices</h3>
            </div>
            <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8">
              <NoticeBoard />
            </div>
          </motion.div>

        </div>
        
        {/* ── FOOTER ── */}
        <div className="border-t border-gray-100 dark:border-white/[0.05] mt-16 pt-8 pb-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
                © 2024 College Portal
            </p>
            <div className="flex items-center gap-6 text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
                <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Secure Session</span>
                <a href="#" className="hover:text-gray-900 dark:hover:text-white hidden sm:block">Privacy Encryption</a>
            </div>
        </div>

      </div>
    </div>
  );
}