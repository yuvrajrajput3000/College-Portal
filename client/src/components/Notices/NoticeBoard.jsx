import { useEffect, useState } from "react";

export default function NoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const targetBadge = (target) => ({
    all:     "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    student: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    faculty: "bg-green-500/10 text-green-600 dark:text-green-400",
  }[target] || "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/60");

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res  = await fetch("/api/notices", {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        });
        const data = await res.json();
        if (data.success) setNotices(data.data.notices);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-10 gap-3 border-t border-gray-100 dark:border-white/[0.05]">
      <div className="w-5 h-5 border-2 border-gray-300 dark:border-white/10 border-t-cyan-500 dark:border-t-cyan-400 rounded-full animate-spin" />
      <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase">Syncing Broadcasts...</p>
    </div>
  );

  if (notices.length === 0) return (
    <div className="flex flex-col items-center justify-center py-10 gap-2 border-t border-gray-100 dark:border-white/[0.05]">
      <p className="text-2xl opacity-50 mb-1">📭</p>
      <p className="text-[10px] font-black tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase">No Active Broadcasts</p>
    </div>
  );

  return (
    <div className="space-y-0">
      {notices.map((n) => (
        <div key={n.id} className="border-t border-gray-200 dark:border-neutral-800/60 py-6 relative group">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-3">
            <span className={`px-2 py-0.5 rounded text-[8px] font-black tracking-[0.1em] uppercase ${targetBadge(n.target)}`}>
              {n.target === "all" ? "Everyone" : n.target}
            </span>
            <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/40 uppercase">
              {new Date(n.created_at).toLocaleDateString("en-IN", {
                day: "numeric", month: "short", year: "numeric",
              })}
            </p>
          </div>
          <h3 className="text-sm font-black italic tracking-tighter text-gray-800 dark:text-white/90 mb-2">
            {n.title}
          </h3>
          <p className="text-xs font-medium text-gray-500 dark:text-white/50 leading-relaxed line-clamp-3">
            {n.content}
          </p>
        </div>
      ))}
    </div>
  );
}