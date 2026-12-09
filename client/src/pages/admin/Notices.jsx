import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LuMegaphone as Megaphone,
  LuPlus as Plus,
  LuX as X,
  LuTrash2 as Trash2,
  LuCircleCheck as CheckCircle,
  LuCircleAlert as AlertCircle,
  LuLoaderCircle as Loader2
} from "react-icons/lu";

export default function Notices() {
  const [notices,   setNotices]  = useState([]);
  const [loading,   setLoading]  = useState(true);
  const [showForm,  setShowForm] = useState(false);
  const [deleting,  setDeleting] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", target: "all" });
  const [formError,   setFormError]   = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting,  setSubmitting]  = useState(false);

  const token   = sessionStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/notices", { headers });
      const data = await res.json();
      if (data.success) setNotices(data.data.notices);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotices(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError(""); setFormSuccess(""); setSubmitting(true);
    try {
      const res  = await fetch("/api/admin/notices", {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setFormError(data.message);
      setFormSuccess("Notice published!");
      setForm({ title: "", content: "", target: "all" });
      fetchNotices();
      setTimeout(() => { setShowForm(false); setFormSuccess(""); }, 1500);
    } catch {
      setFormError("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notice?")) return;
    setDeleting(id);
    try {
      const res  = await fetch(`/api/admin/notices/${id}`, { method: "DELETE", headers });
      const data = await res.json();
      if (data.success) setNotices((prev) => prev.filter((n) => n.id !== id));
      else alert(data.message);
    } catch {
      alert("Delete failed.");
    } finally {
      setDeleting(null);
    }
  };

  const targetBadge = (target) => ({
    all:     "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
    student: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    faculty: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  }[target] || "bg-gray-100 text-gray-500 dark:bg-white/[0.04] dark:text-white/30");

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans overflow-y-auto px-4 pt-28 pb-20 lg:px-10">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-purple-500/10 via-transparent to-transparent pointer-events-none blur-2xl" />

      <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">
        
        {/* ── HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-neutral-800/60 pb-8"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gray-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.1)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              <Megaphone size={24} className="text-white dark:text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
                Manage Notices <span className="text-gray-400 dark:text-white/40 font-medium tracking-normal text-xl">/ Administration</span>
              </h1>
              <p className="text-[9px] font-bold text-gray-500 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                Total Published: {notices.length}
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-0">
            <button
              onClick={() => { setShowForm((p) => !p); setFormError(""); setFormSuccess(""); }}
              className="px-6 py-3 rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] text-[10px] font-black tracking-[0.2em] text-gray-900 dark:text-white uppercase transition-colors flex items-center gap-2"
            >
              {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> New Notice</>}
            </button>
          </div>
        </motion.div>

        {/* ── Add Form ── */}
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            onSubmit={handleAdd}
            className="border-t border-gray-200 dark:border-neutral-800/60 pt-8 space-y-6"
          >
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <Plus size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Create Notice</h3>
            </div>

            {formError && (
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-4 py-3 rounded-lg uppercase">
                <AlertCircle size={14} /> {formError}
              </div>
            )}
            {formSuccess && (
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-4 py-3 rounded-lg uppercase">
                <CheckCircle size={14} /> {formSuccess}
              </div>
            )}

            <div className="space-y-6 max-w-2xl">
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase ml-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Exam Schedule — May 2025"
                  className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 focus:outline-none focus:border-gray-400 dark:focus:border-white/30 transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase ml-1">
                  Content <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                  placeholder="Notice details..."
                  className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 focus:outline-none focus:border-gray-400 dark:focus:border-white/30 transition-colors resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase ml-1">
                  Target Audience
                </label>
                <select
                  value={form.target}
                  onChange={(e) => setForm((p) => ({ ...p, target: e.target.value }))}
                  className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-white/30 transition-colors appearance-none"
                >
                  <option value="all">All (Students + Faculty)</option>
                  <option value="student">Students Only</option>
                  <option value="faculty">Faculty Only</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black tracking-[0.2em] uppercase rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {submitting ? <><Loader2 size={14} className="animate-spin" /> Publishing...</> : "Publish Notice"}
            </button>
          </motion.form>
        )}

        {/* ── Notices List ── */}
        <div className="border-t border-gray-200 dark:border-neutral-800/60 pt-4">
          {loading ? (
             <div className="py-20 flex justify-center">
               <Loader2 size={32} className="text-gray-400 dark:text-white/20 animate-spin" />
             </div>
          ) : notices.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-4">No notices found</p>
              <button
                onClick={() => setShowForm(true)}
                className="text-[10px] font-bold tracking-[0.2em] text-gray-900 dark:text-white uppercase hover:opacity-70 transition-opacity"
              >
                + PUBLISH FIRST NOTICE
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {notices.map((n, i) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex flex-col p-6 rounded-2xl border border-gray-200 dark:border-neutral-800/60 bg-white dark:bg-[#0f0f0f] hover:border-gray-300 dark:hover:border-white/10 transition-colors group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-900/[0.01] dark:from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="flex items-start justify-between gap-4 mb-6 relative z-10">
                    <span className={`px-2.5 py-1 rounded-full text-[8px] font-black tracking-[0.15em] uppercase inline-block ${targetBadge(n.target)}`}>
                      {n.target === "all" ? "Everyone" : n.target}
                    </span>
                    <button
                      onClick={() => handleDelete(n.id)}
                      disabled={deleting === n.id}
                      className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-400 dark:text-white/30 hover:text-red-500 hover:border-red-500/50 dark:hover:text-red-400 dark:hover:border-red-400/50 transition-colors disabled:opacity-50"
                    >
                      {deleting === n.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                    </button>
                  </div>
                  
                  <div className="flex-1 relative z-10">
                    <h3 className="text-[15px] font-bold text-gray-900 dark:text-white/90 mb-3">{n.title}</h3>
                    <p className="text-[12px] leading-relaxed text-gray-600 dark:text-gray-400 line-clamp-4 whitespace-pre-wrap">{n.content}</p>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/[0.05] relative z-10">
                    <p className="text-[9px] font-bold tracking-[0.1em] text-gray-400 dark:text-white/20 uppercase">
                      {new Date(n.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit", month: "short", year: "numeric"
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* ── SYSTEM STATUS FOOTER ── */}
        <div className="border-t border-gray-100 dark:border-white/[0.05] pt-12 pb-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]" />
              <p className="text-[9px] font-black tracking-[0.25em] text-gray-500 dark:text-white/30 uppercase">
                Notice Board: Active
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}