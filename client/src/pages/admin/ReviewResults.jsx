import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuFileText as FileText,
  LuCheck as Check,
  LuX as X,
  LuEye as Eye,
  LuSend as Send,
  LuCircleCheck as CheckCircle,
  LuCircleAlert as AlertCircle,
  LuLoaderCircle as Loader2,
  LuRefreshCw as RefreshCw
} from "react-icons/lu";

const statusBadge = (status) => ({
  submitted: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  approved:  "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  rejected:  "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
  published: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  draft:     "bg-gray-100 text-gray-500 dark:bg-white/[0.04] dark:text-white/30",
}[status] || "bg-gray-100 text-gray-500 dark:bg-white/[0.04] dark:text-white/30");

const getToken = () => sessionStorage.getItem("token");

export default function ReviewResults() {
  const [batches,       setBatches]       = useState([]);
  const [preview,       setPreview]       = useState(null);
  const [rejectModal,   setRejectModal]   = useState(null);
  const [rejectReason,  setRejectReason]  = useState("");
  const [loading,       setLoading]       = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [msg,           setMsg]           = useState(null);

  const authHeader = () => ({ Authorization: `Bearer ${getToken()}` });

  const showMsg = (text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 3000);
  };

  const fetchBatches = async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/admin/results/pending`, {
        headers: authHeader(),
      });
      setBatches(res.data.data.batches || []);
    } catch (e) {
      showMsg("Failed to fetch batches", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBatches(); }, []);

  const openPreview = async (batch_id) => {
    try {
      const res = await axios.get(`/api/admin/results/${batch_id}/preview`, {
        headers: authHeader(),
      });
      setPreview(res.data.data);
    } catch {
      showMsg("Failed to load preview", "error");
    }
  };

  const handleApprove = async (batch_id) => {
    setActionLoading(true);
    try {
      await axios.patch(`/api/admin/results/${batch_id}/approve`, {}, {
        headers: authHeader(),
      });
      showMsg("Batch approved ✅");
      setPreview(null);
      fetchBatches();
    } catch { showMsg("Approve failed", "error"); }
    finally { setActionLoading(false); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return showMsg("Reason required", "error");
    setActionLoading(true);
    try {
      await axios.patch(`/api/admin/results/${rejectModal}/reject`,
        { reason: rejectReason },
        { headers: authHeader() }
      );
      showMsg("Batch rejected");
      setRejectModal(null);
      setRejectReason("");
      setPreview(null);
      fetchBatches();
    } catch { showMsg("Reject failed", "error"); }
    finally { setActionLoading(false); }
  };

  const handlePublish = async (batch_id) => {
    if (!window.confirm("Publish karega? Students ko result dikh jayega.")) return;
    setActionLoading(true);
    try {
      await axios.patch(`/api/admin/results/${batch_id}/publish`, {}, {
        headers: authHeader(),
      });
      showMsg("Results published 🎉");
      setPreview(null);
      fetchBatches();
    } catch { showMsg("Publish failed", "error"); }
    finally { setActionLoading(false); }
  };

  const groupByStudent = (marks) => {
    const map = {};
    for (const m of marks) {
      if (!map[m.student_name]) map[m.student_name] = [];
      map[m.student_name].push(m);
    }
    return map;
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans overflow-y-auto px-4 pt-28 pb-20 lg:px-10">
      
      <AnimatePresence>
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-8 right-8 z-50 px-6 py-3 rounded-xl text-[11px] font-bold tracking-[0.1em] uppercase flex items-center gap-2 border shadow-2xl backdrop-blur-md
              ${msg.type === "error" 
                ? "bg-red-500/90 border-red-500/20 text-white" 
                : "bg-emerald-500/90 border-emerald-500/20 text-white"}`}
          >
            {msg.type === "error" ? <AlertCircle size={14} /> : <CheckCircle size={14} />}
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-blue-500/10 via-transparent to-transparent pointer-events-none blur-2xl" />

      <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">
        
        {/* ── HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-neutral-800/60 pb-8"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gray-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.1)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              <FileText size={24} className="text-white dark:text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
                Review Results <span className="text-gray-400 dark:text-white/40 font-medium tracking-normal text-xl">/ Administration</span>
              </h1>
              <p className="text-[9px] font-bold text-gray-500 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                Batches: {batches.length}
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-0">
            <button
              onClick={fetchBatches}
              className="px-6 py-3 rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] text-[10px] font-black tracking-[0.2em] text-gray-900 dark:text-white uppercase transition-colors flex items-center gap-2"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </motion.div>

        {/* ── BATCH LIST ── */}
        <div className="border-t border-gray-200 dark:border-neutral-800/60 pt-4">
          {loading ? (
             <div className="py-20 flex justify-center">
               <Loader2 size={32} className="text-gray-400 dark:text-white/20 animate-spin" />
             </div>
          ) : batches.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-4">No pending batches</p>
              <p className="text-[9px] font-bold tracking-[0.1em] text-gray-500 dark:text-white/30 uppercase">Waiting for faculty submissions</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {batches.map((b, i) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 py-6 px-6 group hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors rounded-2xl border border-gray-200 dark:border-neutral-800/60"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black tracking-[0.15em] uppercase inline-block ${statusBadge(b.status)}`}>
                        {b.status.toUpperCase()}
                      </span>
                      <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">
                        BATCH #{b.id}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold text-gray-900 dark:text-white/90 mb-1">{b.course} — {b.branch}</h3>
                    <p className="text-[10px] font-bold tracking-[0.1em] text-gray-500 dark:text-white/40 uppercase mb-3">
                      Year {b.year} · Semester {b.semester} · {b.course_type}
                    </p>
                    <div className="flex items-center gap-4 text-[9px] font-bold tracking-[0.1em] text-gray-400 dark:text-white/30 uppercase">
                      <span>👨‍🏫 {b.faculty_name} ({b.faculty_email})</span>
                      {b.submitted_at && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                          <span>🕐 {new Date(b.submitted_at).toLocaleString("en-IN")}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                    <button
                      onClick={() => openPreview(b.id)}
                      className="px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/[0.05] transition-colors text-[9px] font-black tracking-[0.15em] uppercase flex items-center gap-1.5"
                    >
                      <Eye size={12} /> Preview
                    </button>

                    {b.status === "submitted" && (
                      <>
                        <button
                          onClick={() => handleApprove(b.id)}
                          disabled={actionLoading}
                          className="px-4 py-2 rounded-full border border-blue-200 dark:border-blue-500/20 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors text-[9px] font-black tracking-[0.15em] uppercase disabled:opacity-50 flex items-center gap-1.5"
                        >
                          <Check size={12} /> Approve
                        </button>
                        <button
                          onClick={() => { setRejectModal(b.id); setRejectReason(""); }}
                          className="px-4 py-2 rounded-full border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors text-[9px] font-black tracking-[0.15em] uppercase flex items-center gap-1.5"
                        >
                          <X size={12} /> Reject
                        </button>
                      </>
                    )}

                    {b.status === "approved" && (
                      <button
                        onClick={() => handlePublish(b.id)}
                        disabled={actionLoading}
                        className="px-4 py-2 rounded-full border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors text-[9px] font-black tracking-[0.15em] uppercase disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <Send size={12} /> Publish
                      </button>
                    )}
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
                Result System: Operational
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── PREVIEW MODAL ── */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/80 dark:bg-black/80 z-50 flex items-center justify-center p-4 md:p-10 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-[#f8f9fa] dark:bg-[#0b0b0b] rounded-3xl w-full max-w-5xl h-full max-h-full flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.2)] border border-gray-200 dark:border-neutral-800"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 md:px-10 border-b border-gray-200 dark:border-neutral-800">
                <div>
                  <h2 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white mb-1">
                    {preview.batch.course} — {preview.batch.branch}
                  </h2>
                  <div className="flex items-center gap-3 text-[9px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase">
                    <span>Year {preview.batch.year}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                    <span>Sem {preview.batch.semester}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                    <span className={`${statusBadge(preview.batch.status)} px-2 py-0.5 rounded-full`}>
                      {preview.batch.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {preview.batch.status === "submitted" && (
                    <>
                      <button onClick={() => handleApprove(preview.batch.id)} disabled={actionLoading}
                        className="w-10 h-10 rounded-full border border-blue-200 dark:border-blue-500/20 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors flex items-center justify-center disabled:opacity-50"
                        title="Approve"
                      >
                        <Check size={16} />
                      </button>
                      <button onClick={() => { setRejectModal(preview.batch.id); setRejectReason(""); }}
                        className="w-10 h-10 rounded-full border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors flex items-center justify-center"
                        title="Reject"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  {preview.batch.status === "approved" && (
                    <button onClick={() => handlePublish(preview.batch.id)} disabled={actionLoading}
                      className="w-10 h-10 rounded-full border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors flex items-center justify-center disabled:opacity-50"
                      title="Publish"
                    >
                      <Send size={16} />
                    </button>
                  )}
                  <div className="w-px h-6 bg-gray-200 dark:bg-neutral-800 mx-2" />
                  <button onClick={() => setPreview(null)}
                    className="w-10 h-10 rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] text-gray-500 dark:text-white/50 hover:bg-gray-100 dark:hover:bg-white/[0.05] transition-colors flex items-center justify-center"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-12">
                {/* Subjects */}
                <div>
                  <h3 className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mb-4">
                    Included Subjects
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {preview.subjects.map((s) => (
                      <span key={s.id}
                        className="px-4 py-2 bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 rounded-full text-[10px] font-bold tracking-[0.1em] text-gray-800 dark:text-white/80 uppercase">
                        {s.subject_code} — {s.subject_name} ({s.max_marks} marks)
                      </span>
                    ))}
                  </div>
                </div>

                {/* Students */}
                <div>
                  <h3 className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mb-4">
                    Student Marks
                  </h3>
                  <div className="grid gap-6">
                    {Object.entries(groupByStudent(preview.marks)).map(([name, subs]) => (
                      <div key={name} className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-neutral-800 bg-gray-50 dark:bg-white/[0.02]">
                          <h4 className="text-[13px] font-bold text-gray-900 dark:text-white">
                            {name}
                          </h4>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="bg-gray-50/50 dark:bg-[#111111]">
                              <tr>
                                <th className="px-6 py-3 text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Subject</th>
                                <th className="px-6 py-3 text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-center">Max</th>
                                <th className="px-6 py-3 text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-center">Marks</th>
                                <th className="px-6 py-3 text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-center">%</th>
                                <th className="px-6 py-3 text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-neutral-800/60">
                              {subs.map((s, i) => {
                                const pct  = ((s.marks / s.max_marks) * 100).toFixed(1);
                                const fail = pct < 40;
                                return (
                                  <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors">
                                    <td className="px-6 py-4 text-[11px] font-bold tracking-[0.1em] text-gray-800 dark:text-white/80 uppercase">{s.subject_name}</td>
                                    <td className="px-6 py-4 text-[11px] font-bold text-gray-500 dark:text-white/40 text-center">{s.max_marks}</td>
                                    <td className={`px-6 py-4 text-[12px] font-black text-center ${fail ? "text-red-500" : "text-gray-900 dark:text-white"}`}>
                                      {s.marks}
                                    </td>
                                    <td className="px-6 py-4 text-[11px] font-bold text-gray-500 dark:text-white/40 text-center">{pct}%</td>
                                    <td className="px-6 py-4 text-right">
                                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black tracking-[0.15em] uppercase inline-block
                                        ${fail ? "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"}`}>
                                        {fail ? "FAIL" : "PASS"}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── REJECT MODAL ── */}
      <AnimatePresence>
        {rejectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 rounded-3xl w-full max-w-md p-8 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-500/10 text-red-500 mb-6 flex items-center justify-center">
                <X size={24} />
              </div>
              <h2 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white mb-2">
                Reject Batch
              </h2>
              <p className="text-[10px] font-bold tracking-[0.1em] text-gray-500 dark:text-white/40 uppercase mb-6">
                Provide a reason for the faculty
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="E.G. MARKS ENTRY INCOMPLETE HAI..."
                rows={4}
                className="w-full bg-gray-50 dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 rounded-xl px-4 py-3 text-[11px] font-bold tracking-[0.1em] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 focus:outline-none focus:border-gray-400 dark:focus:border-white/30 transition-colors uppercase resize-none mb-8"
              />
              <div className="flex gap-3">
                <button onClick={() => setRejectModal(null)}
                  className="flex-1 py-3 rounded-full border border-gray-200 dark:border-white/10 text-[10px] font-black tracking-[0.2em] text-gray-700 dark:text-white/70 uppercase hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
                >
                  Cancel
                </button>
                <button onClick={handleReject} disabled={actionLoading}
                  className="flex-1 py-3 rounded-full bg-red-500 text-white text-[10px] font-black tracking-[0.2em] uppercase hover:bg-red-600 disabled:opacity-50 transition-colors"
                >
                  {actionLoading ? "Rejecting..." : "Confirm Reject"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}