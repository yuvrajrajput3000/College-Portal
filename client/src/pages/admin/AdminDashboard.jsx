import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LuShield as Shield,
  LuUsers as Users,
  LuGraduationCap as GraduationCap,
  LuBookOpen as Chalkboard,
  LuClock as Clock,
  LuCircleCheck as CircleCheck,
  LuBell as Bell,
  LuChevronRight as ChevronRight,
  LuTrendingUp as TrendingUp,
  LuUserPlus as UserPlus,
  LuFileText as FileText,
  LuMegaphone as Megaphone,
  LuExternalLink as ExternalLink,
} from "react-icons/lu";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const StatCardBadge = ({ text }) => (
  <span className="px-3 py-1 bg-gray-200 dark:bg-white/[0.04] rounded-full text-[9px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase">
    {text}
  </span>
);

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ students: 0, faculty: 0, pending: 0 });
  const [recentUsers, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const res = await fetch("/api/admin/users", { headers });
        const data = await res.json();

        if (data.success) {
          const users = data.data.users;
          const students = users.filter((u) => u.role === "student").length;
          const faculty = users.filter((u) => u.role === "faculty").length;
          const pending = users.filter((u) => !u.is_verified).length;
          setStats({ students, faculty, pending });
          setRecent(users.slice(0, 6));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: "Total Students", value: stats.students, icon: GraduationCap, badge: "ENROLLED" },
    { label: "Total Faculty", value: stats.faculty, icon: Chalkboard, badge: "ACTIVE" },
    { label: "Total Users", value: stats.students + stats.faculty, icon: Users, badge: "COMBINED" },
    { label: "Pending Verifications", value: stats.pending, icon: Clock, badge: "REVIEW" },
  ];

  const quickActions = [
    { label: "Manage Students", icon: GraduationCap, path: "/admin/students", desc: "View, add & verify students" },
    { label: "Manage Faculty", icon: Chalkboard, path: "/admin/faculty", desc: "View, add & verify faculty" },
    { label: "Review Results", icon: FileText, path: "/admin/review-results", desc: "Approve or reject submissions" },
    { label: "Post Notice", icon: Megaphone, path: "/admin/notices", desc: "Broadcast to students/faculty" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans overflow-y-auto px-4 pt-28 pb-20 lg:px-10">

      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none blur-2xl" />

      <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">

        {/* ── HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-neutral-800/60 pb-8"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gray-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.1)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              <Shield size={24} className="text-white dark:text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
                Admin Panel <span className="text-gray-400 dark:text-white/40 font-medium tracking-normal text-xl">/ Control Center</span>
              </h1>
              <p className="text-[9px] font-bold text-gray-500 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                Logged in as: {user?.name || "Administrator"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 mt-6 md:mt-0">
            <div className="text-right hidden sm:block">
              <h3 className="text-[13px] font-bold text-gray-900 dark:text-white tracking-wide">System Active</h3>
              <p className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 tracking-[0.2em] uppercase mt-1">
                COLLEGE MANAGEMENT PORTAL
              </p>
            </div>
            <div className="w-px h-8 bg-gray-200 dark:bg-white/10 hidden sm:block" />
            <button className="w-12 h-12 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] transition-colors relative">
              <Bell size={20} className="text-gray-500 dark:text-white/60" />
              {stats.pending > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
          </div>
        </motion.div>

        {/* ── 4 STAT CARDS ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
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
                    {loading ? "—" : stat.value}
                  </h2>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── QUICK ACTIONS + RECENT USERS ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-12">

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <TrendingUp size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Quick Actions</h3>
            </div>

            <div className="space-y-3">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                    onClick={() => navigate(action.path)}
                    className="w-full border-t border-gray-200 dark:border-neutral-800/60 pt-4 pb-2 flex items-center justify-between group hover:border-gray-400 dark:hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 rounded-full border border-gray-200 dark:border-white/[0.08] flex items-center justify-center bg-gray-50 dark:bg-white/[0.02] group-hover:bg-gray-100 dark:group-hover:bg-white/[0.05] transition-colors">
                        <Icon size={14} className="text-gray-500 dark:text-white/50" />
                      </div>
                      <div className="text-left">
                        <p className="text-[12px] font-bold text-gray-800 dark:text-white/80 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                          {action.label}
                        </p>
                        <p className="text-[9px] font-bold tracking-[0.15em] text-gray-400 dark:text-white/20 uppercase mt-0.5">
                          {action.desc}
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-gray-300 dark:text-white/20 group-hover:text-gray-600 dark:group-hover:text-white/60 transition-colors" />
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Recent Users */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                  <UserPlus size={14} className="text-gray-600 dark:text-white/60" />
                </div>
                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Recent Users</h3>
              </div>
              <button
                onClick={() => navigate("/admin/students")}
                className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-1"
              >
                View All <ExternalLink size={10} />
              </button>
            </div>

            <div className="border-t border-gray-200 dark:border-neutral-800/60">
              {loading ? (
                <div className="space-y-4 pt-6">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center gap-4 animate-pulse">
                      <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-white/[0.05]" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-white/[0.05] rounded w-1/3" />
                        <div className="h-2 bg-gray-100 dark:bg-white/[0.03] rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentUsers.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">No users yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-neutral-800/40">
                  {recentUsers.map((u, i) => (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.1 + i * 0.06 }}
                      className="flex items-center gap-4 py-4 group"
                    >
                      {/* Avatar */}
                      <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.08] flex items-center justify-center text-[11px] font-black text-gray-600 dark:text-white/60 flex-shrink-0">
                        {(u.name || "U").charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-bold text-gray-800 dark:text-white/80 truncate">{u.name}</p>
                        <p className="text-[9px] font-bold tracking-[0.1em] text-gray-400 dark:text-white/20 uppercase truncate mt-0.5">{u.email}</p>
                      </div>

                      {/* Role Badge */}
                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black tracking-[0.15em] uppercase flex-shrink-0
                        ${u.role === "student"
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                          : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                        }`}>
                        {u.role}
                      </span>

                      {/* Verified Badge */}
                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black tracking-[0.15em] uppercase flex-shrink-0
                        ${u.is_verified
                          ? "bg-gray-100 text-gray-500 dark:bg-white/[0.04] dark:text-white/30"
                          : "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
                        }`}>
                        {u.is_verified ? "Verified" : "Pending"}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SYSTEM STATUS FOOTER ── */}
        <div className="border-t border-gray-100 dark:border-white/[0.05] pt-12 pb-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]" />
              <p className="text-[9px] font-black tracking-[0.25em] text-gray-500 dark:text-white/30 uppercase">
                System Status: Operational
              </p>
            </div>

            <div className="flex items-center gap-8 text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
              <span>{stats.students + stats.faculty} Total Users</span>
              <span className="w-px h-4 bg-gray-200 dark:bg-white/10" />
              <span>{stats.pending} Pending Reviews</span>
              <span className="w-px h-4 bg-gray-200 dark:bg-white/10" />
              <span className="text-emerald-600 dark:text-emerald-400">All Systems Active</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}