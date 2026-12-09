import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import {
    LuUser as User,
    LuMail as Mail,
    LuFingerprint as Fingerprint,
    LuCpu as Cpu,
    LuClock as Clock,
    LuPhone as Phone,
    LuBookOpen as BookOpen,
    LuActivity as Activity,
    LuCheck as Check,
    LuInfo as Info,
    LuArrowLeft as ArrowLeft,
    LuLock as Lock,
    LuEye as Eye,
    LuEyeOff as EyeOff
} from "react-icons/lu";

export default function FacultyProfile() {
    const { user, token } = useAuth();

    // ── UI States ──────────────────────────────────────────────
    const [editing, setEditing] = useState(false);
    const [showPwd, setShowPwd] = useState(false);
    const [activeScreen, setActiveScreen] = useState("profile");

    // ── Message States ─────────────────────────────────────────
    const [infoMsg, setInfoMsg] = useState(null);
    const [pwdMsg, setPwdMsg] = useState(null);
    const [otpFeedback, setOtpFeedback] = useState(null);

    // ── Form States ────────────────────────────────────────────
    const [formProfile, setFormProfile] = useState({
        name: "", email: "", faculty_id: "", department: "", phone: "",
    });

    const [pwdForm, setPwdForm] = useState({
        current_password: "", new_password: "", confirm_password: "",
    });

    useEffect(() => {
        if (user) {
            setFormProfile({
                name: user.name || "",
                email: user.email || "",
                faculty_id: user.faculty_id || "",
                department: user.department || "Academic",
                phone: user.phone || "",
            });
        }
    }, [user, editing]);

    useEffect(() => { if (infoMsg) { const t = setTimeout(() => setInfoMsg(null), 3000); return () => clearTimeout(t); } }, [infoMsg]);
    useEffect(() => { if (pwdMsg) { const t = setTimeout(() => setPwdMsg(null), 3000); return () => clearTimeout(t); } }, [pwdMsg]);
    useEffect(() => { if (otpFeedback) { const t = setTimeout(() => setOtpFeedback(null), 4000); return () => clearTimeout(t); } }, [otpFeedback]);

    // ── Handlers ───────────────────────────────────────────────
    const handleSaveInfo = (e) => {
        e.preventDefault();
        setInfoMsg({ type: "info", text: "Profile saving coming soon." });
        setEditing(false);
    };

    const handleChangePwd = (e) => {
        e.preventDefault();
        if (pwdForm.new_password !== pwdForm.confirm_password) {
            return setPwdMsg({ type: "error", text: "Passwords don't match." });
        }
        setPwdMsg({ type: "info", text: "Password change coming soon." });
    };

    const handleRequestOTP = (e) => {
        e.preventDefault();
        setOtpFeedback({ type: "info", text: "OTP service coming soon." });
    };

    const firstLetter = (user?.name || "F").charAt(0).toUpperCase();

    const Msg = ({ msg }) => !msg ? null : (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                <div className={`flex items-start gap-3 p-4 rounded-xl text-xs font-semibold border
          ${msg.type === "success"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : msg.type === "info" ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400"
                        : "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400"}`}>
                    {msg.type === "success" ? <Check className="w-4 h-4 shrink-0 pt-0.5" /> : <Info className="w-4 h-4 shrink-0 pt-0.5" />}
                    <span>{msg.text}</span>
                </div>
            </motion.div>
        </AnimatePresence>
    );

    const inputClass = "w-full text-xs font-bold p-3.5 pl-11 rounded-xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.03] focus:outline-none focus:border-cyan-400 dark:focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/10 text-gray-800 dark:text-gray-100 transition-all duration-200";
    const labelClass = "text-[9px] font-black tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mb-2 block ml-0.5";
    const submitClass = "w-full sm:w-auto px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl text-[10px] font-black tracking-[0.2em] uppercase hover:opacity-90 active:scale-95 disabled:opacity-50 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)]";

    const subjects = user?.subjects || [
        { code: "CS-301", name: "Data Structures & Algorithms" },
        { code: "CS-302", name: "Operating Systems" },
    ];

    const activityLog = [
        { dot: "bg-cyan-500", title: "Result batch uploaded", time: "2 hours ago", sub: "Semester V · CS-301", tag: "ACADEMIC" },
        { dot: "bg-emerald-500", title: "Session logged in", time: "Today 9:00 AM", sub: "Portal accessed from verified device", tag: "SYSTEM" },
    ];

    if (!user) {
        return (
            <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0b0b0b] flex items-center justify-center">
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
                <div className="relative z-10 flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-[10px] font-black tracking-[0.2em] uppercase text-gray-400 dark:text-gray-500">Initializing secure session...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans px-4 pt-28 pb-20 lg:px-10 selection:bg-cyan-500 selection:text-black overflow-y-auto custom-scrollbar">

            {/* Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />
            <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl" />

            <div className="relative z-10 max-w-[1000px] mx-auto space-y-12">

                {activeScreen === "profile" ? (
                    <>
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
                                        Faculty Profile
                                    </p>
                                    <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">
                                        {user.name}
                                    </h1>
                                    <p className="mt-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-[0.2em] uppercase">
                                        {user.department || "Academic"} • ID: {user.faculty_id || "FAC-000"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button onClick={() => setActiveScreen("password-otp")} className="h-10 px-6 rounded-xl border border-gray-200 dark:border-white/10 text-[10px] font-black tracking-[0.2em] text-gray-600 dark:text-white/70 uppercase hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors flex items-center gap-2">
                                    <Lock className="w-3.5 h-3.5" /> Security
                                </button>
                            </div>
                        </motion.div>

                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 pt-4">

                            {/* ── LEFT COLUMN: FORMS ── */}
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">

                                {/* Personal Information */}
                                <section>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                                <User className="w-4 h-4 text-gray-600 dark:text-white/60" />
                                            </div>
                                            <h2 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Personal Information</h2>
                                        </div>
                                        {!editing && (
                                            <button type="button" onClick={() => setEditing(true)}
                                                className="h-8 px-4 border border-[#e2e8f0] dark:border-white/10 text-[9px] font-black tracking-[0.2em] uppercase rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.04] transition-colors text-gray-700 dark:text-white/80">
                                                Edit Profile
                                            </button>
                                        )}
                                    </div>

                                    <Msg msg={infoMsg} />

                                    {editing ? (
                                        <form onSubmit={handleSaveInfo} className="space-y-5 border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <div className="relative">
                                                    <label className={labelClass}>Full Name</label>
                                                    <User className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                                    <input type="text" value={formProfile.name} onChange={e => setFormProfile({ ...formProfile, name: e.target.value })} className={inputClass} />
                                                </div>
                                                <div className="relative">
                                                    <label className={labelClass}>Email Address</label>
                                                    <Mail className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                                    <input type="email" value={formProfile.email} onChange={e => setFormProfile({ ...formProfile, email: e.target.value })} className={inputClass} />
                                                </div>
                                                <div className="relative">
                                                    <label className={labelClass}>Faculty ID</label>
                                                    <Fingerprint className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                                    <input type="text" value={formProfile.faculty_id} onChange={e => setFormProfile({ ...formProfile, faculty_id: e.target.value })} disabled className={inputClass + " opacity-70 cursor-not-allowed"} />
                                                </div>
                                                <div className="relative">
                                                    <label className={labelClass}>Phone Number</label>
                                                    <Phone className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                                    <input type="text" value={formProfile.phone} onChange={e => setFormProfile({ ...formProfile, phone: e.target.value })} className={inputClass} />
                                                </div>
                                                <div className="relative">
                                                    <label className={labelClass}>Department</label>
                                                    <Cpu className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                                    <input type="text" value={formProfile.department} onChange={e => setFormProfile({ ...formProfile, department: e.target.value })} disabled className={inputClass + " opacity-70 cursor-not-allowed"} />
                                                </div>
                                            </div>

                                            <div className="pt-4 flex justify-end gap-3">
                                                <button type="button" onClick={() => setEditing(false)} className="px-6 py-3 bg-transparent text-gray-500 dark:text-white/40 text-[10px] font-black tracking-[0.2em] uppercase hover:text-gray-900 dark:hover:text-white transition-colors">Cancel</button>
                                                <button type="submit" className={submitClass}>Save Changes</button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8">
                                            <div>
                                                <span className={labelClass}>Full Name</span>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white">{formProfile.name}</div>
                                            </div>
                                            <div>
                                                <span className={labelClass}>Email Address</span>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white">{formProfile.email}</div>
                                            </div>
                                            <div>
                                                <span className={labelClass}>Faculty ID</span>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white">{formProfile.faculty_id}</div>
                                            </div>
                                            <div>
                                                <span className={labelClass}>Phone Number</span>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white">{formProfile.phone || "Not Set"}</div>
                                            </div>
                                            <div>
                                                <span className={labelClass}>Department</span>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white">{formProfile.department}</div>
                                            </div>
                                        </div>
                                    )}
                                </section>

                            </motion.div>

                            {/* ── RIGHT COLUMN: INFO CARDS ── */}
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                                
                                {/* Assigned Subjects */}
                                <div>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                            <BookOpen className="w-4 h-4 text-gray-600 dark:text-white/60" />
                                        </div>
                                        <h2 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Assigned Subjects</h2>
                                    </div>
                                    <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-6 space-y-3">
                                        {subjects.length > 0 ? subjects.map((sub, idx) => (
                                            <div key={idx} className="p-4 rounded-xl border border-gray-100 dark:border-white/[0.05] bg-white dark:bg-[#111] flex items-center justify-between group hover:border-cyan-500/30 transition-colors">
                                                <div>
                                                    <p className="text-[11px] font-bold text-gray-900 dark:text-white uppercase tracking-wide">{sub.name}</p>
                                                    <p className="text-[9px] font-black tracking-[0.2em] text-cyan-600 dark:text-cyan-400 uppercase mt-1">{sub.code}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <p className="text-[10px] font-black tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">No subjects assigned.</p>
                                        )}
                                    </div>
                                </div>

                                {/* Activity Log */}
                                <div>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                            <Activity className="w-4 h-4 text-gray-600 dark:text-white/60" />
                                        </div>
                                        <h2 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Activity Log</h2>
                                    </div>
                                    <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-6 relative border-l border-gray-200 dark:border-white/[0.05] ml-4 space-y-8 pb-4">
                                        {activityLog.map((log, idx) => (
                                            <div key={idx} className="relative pl-6">
                                                <div className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${log.dot} ring-4 ring-[#f8f9fa] dark:ring-[#0b0b0b]`} />
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase flex items-center gap-1.5"><Clock className="w-2.5 h-2.5" /> {log.time}</span>
                                                    <span className="px-1.5 py-0.5 rounded text-[7px] font-black tracking-[0.2em] uppercase bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-white/40">{log.tag}</span>
                                                </div>
                                                <p className="text-[11px] font-bold text-gray-900 dark:text-white tracking-wide uppercase">{log.title}</p>
                                                <p className="text-[9px] font-bold tracking-[0.1em] text-gray-500 dark:text-gray-400 uppercase mt-0.5">{log.sub}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                            </motion.div>
                        </div>
                    </>
                ) : (
                    // ── SECURITY & PASSWORD SCREEN ──
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto pt-10">
                        <button onClick={() => setActiveScreen("profile")} className="mb-8 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase hover:text-gray-900 dark:hover:text-white transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Return to Profile
                        </button>

                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                <Lock className="w-5 h-5 text-gray-600 dark:text-white/60" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white">Security Settings</h2>
                                <p className="text-[10px] font-black tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase mt-1">Manage your password</p>
                            </div>
                        </div>

                        <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8 space-y-12">
                            
                            {/* Standard Password Change */}
                            <section>
                                <h3 className="text-[10px] font-black tracking-[0.2em] text-cyan-600 dark:text-cyan-400 uppercase mb-6">Change Password</h3>
                                <Msg msg={pwdMsg} />
                                <form onSubmit={handleChangePwd} className="space-y-5">
                                    <div className="relative">
                                        <label className={labelClass}>Current Password</label>
                                        <Lock className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                        <input type={showPwd ? "text" : "password"} value={pwdForm.current_password} onChange={e => setPwdForm({ ...pwdForm, current_password: e.target.value })} required className={inputClass} />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="relative">
                                            <label className={labelClass}>New Password</label>
                                            <Lock className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                            <input type={showPwd ? "text" : "password"} value={pwdForm.new_password} onChange={e => setPwdForm({ ...pwdForm, new_password: e.target.value })} required className={inputClass} />
                                        </div>
                                        <div className="relative">
                                            <label className={labelClass}>Confirm Password</label>
                                            <Lock className="absolute left-4 top-[38px] w-4 h-4 text-gray-400 dark:text-white/20" />
                                            <input type={showPwd ? "text" : "password"} value={pwdForm.confirm_password} onChange={e => setPwdForm({ ...pwdForm, confirm_password: e.target.value })} required className={inputClass} />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between pt-2">
                                        <button type="button" onClick={() => setShowPwd(!showPwd)} className="text-[9px] font-black tracking-[0.2em] text-gray-500 hover:text-gray-900 dark:text-white/40 dark:hover:text-white uppercase flex items-center gap-2 transition-colors">
                                            {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />} {showPwd ? "Hide Password" : "Show Password"}
                                        </button>
                                        <button type="submit" className={submitClass}>Update Password</button>
                                    </div>
                                </form>
                            </section>

                            {/* OTP Password Recovery */}
                            <section className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8">
                                <h3 className="text-[10px] font-black tracking-[0.2em] text-cyan-600 dark:text-cyan-400 uppercase mb-6">Reset Password (OTP)</h3>
                                <p className="text-[10px] font-bold tracking-[0.1em] text-gray-500 dark:text-gray-400 uppercase mb-6 leading-relaxed">
                                    Forgot your password? Request an OTP to your email to reset it.
                                </p>
                                <Msg msg={otpFeedback} />
                                <button onClick={handleRequestOTP} className={submitClass + " w-full bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/[0.05] shadow-none"}>
                                    Request OTP
                                </button>
                            </section>
                        </div>
                    </motion.div>
                )}

                {/* ── FOOTER ── */}
                <div className="border-t border-gray-100 dark:border-white/[0.05] mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
                        © 2024 College Portal
                    </p>
                    <div className="flex items-center gap-6 text-[8px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
                        <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Secure Connection</span>
                    </div>
                </div>

            </div>
        </div>
    );
}
