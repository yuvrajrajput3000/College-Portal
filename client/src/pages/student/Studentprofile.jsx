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
    LuGraduationCap as GraduationCap,
    LuBookOpen as BookOpen,
    LuCalendar as Calendar,
    LuAward as Award,
    LuLock as Lock,
    LuEye as Eye,
    LuEyeOff as EyeOff,
    LuActivity as Activity,
    LuCheck as Check,
    LuInfo as Info,
    LuArrowLeft as ArrowLeft,
    LuCreditCard as CreditCard,
} from "react-icons/lu";

export default function StudentProfile() {
    const { user, token, updateUser } = useAuth();

    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    // ── UI States ──────────────────────────────────────────────
    const [editing, setEditing] = useState(false);
    const [emergencyEditing, setEmergencyEditing] = useState(false);
    const [pwdEditing, setPwdEditing] = useState(false);
    const [pwdOtpStep, setPwdOtpStep] = useState(false);
    const [changePwdOtp, setChangePwdOtp] = useState("");
    const [showPwd, setShowPwd] = useState(false);
    const [activeScreen, setActiveScreen] = useState("profile"); // "profile" | "password-otp"

    // ── Loading States ─────────────────────────────────────────
    const [savingInfo, setSavingInfo] = useState(false);
    const [savingEmergency, setSavingEmergency] = useState(false);
    const [savingPwd, setSavingPwd] = useState(false);
    const [sendingOTP, setSendingOTP] = useState(false);
    const [verifyingOTP, setVerifyingOTP] = useState(false);

    // ── Message States ─────────────────────────────────────────
    const [infoMsg, setInfoMsg] = useState(null);
    const [emergencyMsg, setEmergencyMsg] = useState(null);
    const [pwdMsg, setPwdMsg] = useState(null);
    const [otpFeedback, setOtpFeedback] = useState(null);

    // ── OTP States ─────────────────────────────────────────────
    const [otpSent, setOtpSent] = useState(false);
    const [otpCode, setOtpCode] = useState("");
    const [otpNewPassword, setOtpNewPassword] = useState("");
    const [otpConfirmPassword, setOtpConfirmPassword] = useState("");
    const [simulatedOTP, setSimulatedOTP] = useState(null);

    // ── Form States ────────────────────────────────────────────
    const [formProfile, setFormProfile] = useState({
        name: "", email: "", student_id: "", branch: "", semester: "", phone: "",
    });

    const [guardianForm, setGuardianForm] = useState({
        guardianName: "", relation: "", guardianPhone: "", guardianEmail: "",
    });

    const [pwdForm, setPwdForm] = useState({
        current_password: "", new_password: "", confirm_password: "",
    });

    // ── Load user data into form ───────────────────────────────
    useEffect(() => {
        if (user) {
            setFormProfile({
                name: user.name || "",
                email: user.email || "",
                student_id: user.student_id || "",
                branch: user.branch || "",
                semester: user.semester || "",
                phone: user.phone || "",
            });
            setGuardianForm({
                guardianName: user.guardian_name || "",
                relation: user.relation || "",
                guardianPhone: user.guardian_phone || "",
                guardianEmail: user.guardian_email || "",
            });
        }
    }, [user, editing, emergencyEditing]);

    // ── Auto-clear messages ────────────────────────────────────
    useEffect(() => { if (infoMsg) { const t = setTimeout(() => setInfoMsg(null), 3000); return () => clearTimeout(t); } }, [infoMsg]);
    useEffect(() => { if (emergencyMsg) { const t = setTimeout(() => setEmergencyMsg(null), 3000); return () => clearTimeout(t); } }, [emergencyMsg]);
    useEffect(() => { if (pwdMsg) { const t = setTimeout(() => setPwdMsg(null), 3000); return () => clearTimeout(t); } }, [pwdMsg]);
    useEffect(() => { if (otpFeedback) { const t = setTimeout(() => setOtpFeedback(null), 4000); return () => clearTimeout(t); } }, [otpFeedback]);

    // ── Handlers ───────────────────────────────────────────────
    const handleSaveInfo = async (e) => {
        e.preventDefault();
        setSavingInfo(true); setInfoMsg(null);
        try {
            const res = await fetch("/api/student/profile", { method: "PATCH", headers, body: JSON.stringify(formProfile) });
            const data = await res.json();
            if (data.success) { 
                setInfoMsg({ type: "success", text: "Profile updated successfully." }); 
                updateUser({ name: formProfile.name, phone: formProfile.phone });
                setEditing(false); 
            }
            else setInfoMsg({ type: "error", text: data.message || "Update failed." });
        } catch { setInfoMsg({ type: "error", text: "Server error. Try again." }); }
        finally { setSavingInfo(false); }
    };

    const handleSaveEmergency = async (e) => {
        e.preventDefault();
        setSavingEmergency(true); setEmergencyMsg(null);
        try {
            const res = await fetch("/api/student/profile/emergency", { method: "PATCH", headers, body: JSON.stringify(guardianForm) });
            const data = await res.json();
            if (data.success) { 
                setEmergencyMsg({ type: "success", text: "Emergency contact updated." }); 
                updateUser({
                    guardian_name: guardianForm.guardianName,
                    relation: guardianForm.relation,
                    guardian_phone: guardianForm.guardianPhone,
                    guardian_email: guardianForm.guardianEmail
                });
                setEmergencyEditing(false); 
            }
            else setEmergencyMsg({ type: "error", text: data.message || "Update failed." });
        } catch { setEmergencyMsg({ type: "error", text: "Server error. Try again." }); }
        finally { setSavingEmergency(false); }
    };

    const handleInitiatePwdChange = async (e) => {
        e.preventDefault();
        if (pwdForm.new_password !== pwdForm.confirm_password)
            return setPwdMsg({ type: "error", text: "Passwords don't match." });
        if (pwdForm.new_password.length < 6)
            return setPwdMsg({ type: "error", text: "Password must be at least 6 characters." });
            
        setSavingPwd(true); setPwdMsg(null);
        try {
            const res = await fetch("/api/student/profile/request-otp", { method: "POST", headers, body: JSON.stringify({ email: user?.email }) });
            const data = await res.json();
            if (data.success) {
                setPwdOtpStep(true);
                if (data.otp) setSimulatedOTP(data.otp); // dev only
                setPwdMsg({ type: "success", text: "OTP sent to your email to confirm change." });
            } else setPwdMsg({ type: "error", text: data.message || "Could not send OTP." });
        } catch { setPwdMsg({ type: "error", text: "Server error. Try again." }); }
        finally { setSavingPwd(false); }
    };

    const handleVerifyPwdChange = async (e) => {
        e.preventDefault();
        setSavingPwd(true); setPwdMsg(null);
        try {
            const res = await fetch("/api/student/profile/verify-otp", { 
                method: "POST", headers, 
                body: JSON.stringify({ otp: changePwdOtp, new_password: pwdForm.new_password, confirm_password: pwdForm.confirm_password }) 
            });
            const data = await res.json();
            if (data.success) {
                setPwdMsg({ type: "success", text: "Password updated successfully!" });
                setPwdForm({ current_password: "", new_password: "", confirm_password: "" });
                setChangePwdOtp("");
                setSimulatedOTP(null);
                setTimeout(() => {
                    setPwdOtpStep(false);
                    setPwdEditing(false);
                    setPwdMsg(null);
                }, 2000);
            } else setPwdMsg({ type: "error", text: data.message || "Verification failed." });
        } catch { setPwdMsg({ type: "error", text: "Server error. Try again." }); }
        finally { setSavingPwd(false); }
    };

    const handleRequestOTP = async (e) => {
        e.preventDefault();
        setSendingOTP(true); setOtpFeedback(null);
        try {
            const res = await fetch("/api/student/profile/request-otp", { method: "POST", headers, body: JSON.stringify({ email: user?.email }) });
            const data = await res.json();
            if (data.success) {
                setOtpSent(true);
                if (data.otp) setSimulatedOTP(data.otp); // dev only
                setOtpFeedback({ type: "success", text: data.message || "OTP sent to your email." });
            } else setOtpFeedback({ type: "error", text: data.message || "Could not send OTP." });
        } catch { setOtpFeedback({ type: "error", text: "Server error. Try again." }); }
        finally { setSendingOTP(false); }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        if (otpNewPassword !== otpConfirmPassword)
            return setOtpFeedback({ type: "error", text: "Passwords don't match." });
        if (otpNewPassword.length < 6)
            return setOtpFeedback({ type: "error", text: "Password must be at least 6 characters." });
        setVerifyingOTP(true); setOtpFeedback(null);
        try {
            const res = await fetch("/api/student/profile/verify-otp", {
                method: "POST", headers,
                body: JSON.stringify({ otp: otpCode, new_password: otpNewPassword, confirm_password: otpConfirmPassword }),
            });
            const data = await res.json();
            if (data.success) {
                setOtpFeedback({ type: "success", text: "Password updated! Redirecting..." });
                setOtpCode(""); setOtpNewPassword(""); setOtpConfirmPassword(""); setOtpSent(false); setSimulatedOTP(null);
                setTimeout(() => { setActiveScreen("profile"); setOtpFeedback(null); }, 2500);
            } else setOtpFeedback({ type: "error", text: data.message || "OTP verification failed." });
        } catch { setOtpFeedback({ type: "error", text: "Server error. Try again." }); }
        finally { setVerifyingOTP(false); }
    };

    // ── Helpers ────────────────────────────────────────────────
    const firstLetter = (user?.name || "S").charAt(0).toUpperCase();

    const Msg = ({ msg }) => !msg ? null : (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                <div className={`flex items-start gap-3 p-4 rounded-xl text-xs font-semibold border
          ${msg.type === "success"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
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
        { code: "CS-301", name: "Database Management Systems" },
        { code: "CS-302", name: "Compiler Design" },
        { code: "CS-303", name: "Computer Networks" },
        { code: "CS-304", name: "Software Engineering" },
        { code: "CS-305", name: "Artificial Intelligence" },
        { code: "CS-306", name: "Web Application Dev Lab" },
        { code: "CS-351", name: "Minor Project Work Phase I" },
    ];

    const activityLog = [
        { dot: "bg-cyan-500", title: "Result for DSA uploaded", time: "2 hours ago", sub: "Semester V · Data Structures & Algorithms (CS-301)", tag: "ACADEMIC" },
        { dot: "bg-emerald-500", title: "Attendance marked present", time: "Today 9:00 AM", sub: "Morning slot: Web Application Dev Lab (CS-306)", tag: "ROUTINE" },
        { dot: "bg-amber-500", title: "Fee payment confirmed", time: "3 days ago", sub: "Tuition fee transaction ID: CMS-PAY-88210-OK", tag: "FINANCE" },
        { dot: "bg-cyan-500", title: "Profile updated", time: "1 week ago", sub: "Contact telephone and profile sync refresh", tag: "SYSTEM" },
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
                                        Identity Protocol
                                    </p>
                                    <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">
                                        {user.name}
                                    </h1>
                                    <p className="mt-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-[0.2em] uppercase">
                                        {user.branch || "CS"} • YEAR {Math.ceil((user.semester || 1) / 2)} • {user.student_id || "STU-000"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3">
                                <button onClick={() => setEditing(!editing)}
                                    className="flex items-center justify-center h-10 px-6 bg-white dark:bg-white/[0.04] border border-[#e2e8f0] dark:border-white/[0.06] hover:bg-[#f8f9fa] dark:hover:bg-white/[0.08] text-[10px] font-black tracking-[0.2em] uppercase text-slate-700 dark:text-white/80 transition-all shadow-sm dark:shadow-none rounded-xl">
                                    {editing ? "Cancel Edit" : "Edit Profile"}
                                </button>
                            </div>
                        </motion.div>

                        {/* ── PROFILE INFO ── */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="border-t border-[#e2e8f0] dark:border-white/[0.04] py-10 relative">
                            
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                    <User size={14} className="text-gray-600 dark:text-white/60" />
                                </div>
                                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Profile Information</h3>
                            </div>

                            <Msg msg={infoMsg} />

                            <form onSubmit={handleSaveInfo}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 pl-2 border-l border-gray-100 dark:border-white/[0.05] ml-2">
                                    {[
                                        { label: "Full Name", name: "name", icon: User, type: "text", placeholder: "Yuvraj Singh" },
                                        { label: "Email Address", name: "email", icon: Mail, type: "email", placeholder: "student@college.com" },
                                        { label: "Student ID", name: "student_id", icon: Fingerprint, type: "text", placeholder: "STU20248910" },
                                        { label: "Primary Branch", name: "branch", icon: Cpu, type: "text", placeholder: "Computer Science Eng" },
                                        { label: "Current Semester", name: "semester", icon: Clock, type: "text", placeholder: "6th Semester" },
                                        { label: "Phone Contact", name: "phone", icon: Phone, type: "tel", placeholder: "+91 98XXXXXXXX" },
                                    ].map((field) => {
                                        const Icon = field.icon;
                                        return (
                                            <div key={field.name}>
                                                <span className={labelClass}>{field.label}</span>
                                                {editing ? (
                                                    <div className="relative mt-2">
                                                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"><Icon className="w-4 h-4" /></div>
                                                        <input type={field.type} required value={formProfile[field.name]}
                                                            onChange={(e) => setFormProfile({ ...formProfile, [field.name]: e.target.value })}
                                                            placeholder={field.placeholder} className={inputClass} />
                                                    </div>
                                                ) : (
                                                    <p className="font-bold text-gray-900 dark:text-white italic tracking-tight text-sm mt-1">
                                                        {formProfile[field.name] || <span className="text-gray-400 dark:text-white/20 font-normal not-italic">Not specified</span>}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                {editing && (
                                    <div className="mt-10 flex justify-end">
                                        <button type="submit" disabled={savingInfo} className={submitClass}>
                                            {savingInfo ? <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Saving...</> : "Sync Changes"}
                                        </button>
                                    </div>
                                )}
                            </form>
                        </motion.div>

                        {/* ── ACADEMIC DETAILS ── */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                            className="border-t border-[#e2e8f0] dark:border-white/[0.04] py-10 relative">
                            
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                    <GraduationCap size={14} className="text-gray-600 dark:text-white/60" />
                                </div>
                                <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Academic Status</h3>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pl-2 border-l border-gray-100 dark:border-white/[0.05] ml-2">
                                {[
                                    { label: "Course", badge: "Tech", color: "border-cyan-500/30", textColor: "text-gray-900 dark:text-white/90", badgeColor: "bg-cyan-50 dark:bg-cyan-500/10 border-cyan-100 dark:border-cyan-500/20 text-cyan-600 dark:text-cyan-400", sub: "Degree Program", value: user.course || "B.Tech" },
                                    { label: "Year", badge: "Current", color: "border-emerald-500/30", textColor: "text-gray-900 dark:text-white/90", badgeColor: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400", sub: "Active Tier", value: user.year || "3rd Year" },
                                    { label: "Batch", badge: "Range", color: "border-indigo-500/30", textColor: "text-gray-900 dark:text-white/90", badgeColor: "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400", sub: "Graduation Slot", value: user.batch || "2022-2026" },
                                    { label: "Enroll Date", badge: "Registry", color: "border-amber-500/30", textColor: "text-gray-900 dark:text-white/90", badgeColor: "bg-amber-50 dark:bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400", sub: "Registration Date", value: user.enrollment_date || "Aug 2022" },
                                ].map((item) => (
                                    <div key={item.label} className={`border-l-2 ${item.color} pl-4 flex flex-col justify-between min-h-[90px]`}>
                                        <div className="flex justify-between items-start gap-2 mb-2">
                                            <span className="text-[9px] font-black tracking-[0.2em] text-[#94a3b8] uppercase">{item.label}</span>
                                        </div>
                                        <p className={`text-xl font-black italic tracking-tighter ${item.textColor} mt-2 mb-1`}>{item.value}</p>
                                        <span className="text-[9px] font-bold tracking-[0.1em] text-gray-400 dark:text-white/20 uppercase mt-auto">{item.sub}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* MIDDLE GRID: Subjects & Emergency Contact */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4">
                            
                            {/* ── ENROLLED SUBJECTS ── */}
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                                className="border-t border-[#e2e8f0] dark:border-white/[0.04] py-10 relative">
                                
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                        <BookOpen size={14} className="text-gray-600 dark:text-white/60" />
                                    </div>
                                    <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Enrolled Subjects</h3>
                                </div>
                                
                                <div className="space-y-4 pl-2 border-l border-gray-100 dark:border-white/[0.05] ml-2">
                                    {subjects.map((sub, idx) => (
                                        <div key={idx} className="flex items-center gap-4 group">
                                            <div className="w-2 h-2 rounded-full border border-gray-300 dark:border-white/20 group-hover:border-cyan-500 group-hover:bg-cyan-500 transition-colors" />
                                            <div>
                                                <h4 className="text-sm font-bold text-gray-800 dark:text-white/90">{sub.name}</h4>
                                                <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase mt-1">{sub.code}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* ── EMERGENCY CONTACT ── */}
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                                className="border-t border-[#e2e8f0] dark:border-white/[0.04] py-10 relative">
                                
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                            <Phone size={14} className="text-gray-600 dark:text-white/60" />
                                        </div>
                                        <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Emergency Contact</h3>
                                    </div>
                                    <button type="button" onClick={() => setEmergencyEditing(!emergencyEditing)}
                                        className="h-8 px-4 border border-[#e2e8f0] dark:border-white/10 text-[9px] font-black tracking-[0.2em] uppercase rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.04] transition-colors text-gray-700 dark:text-white/80">
                                        {emergencyEditing ? "Cancel" : "Edit"}
                                    </button>
                                </div>

                                <Msg msg={emergencyMsg} />

                                <form onSubmit={handleSaveEmergency}>
                                    <div className="grid grid-cols-1 gap-y-6 pl-2 border-l border-gray-100 dark:border-white/[0.05] ml-2">
                                        {[
                                            { label: "Guardian Name", name: "guardianName", icon: User, type: "text", placeholder: "Rajender Singh" },
                                            { label: "Relation", name: "relation", icon: Fingerprint, type: "text", placeholder: "Father" },
                                            { label: "Phone", name: "guardianPhone", icon: Phone, type: "tel", placeholder: "+91 98XXXXXXXX" },
                                            { label: "Email", name: "guardianEmail", icon: Mail, type: "email", placeholder: "guardian@family.com" },
                                        ].map((field) => {
                                            const Icon = field.icon;
                                            return (
                                                <div key={field.name}>
                                                    <span className={labelClass}>{field.label}</span>
                                                    {emergencyEditing ? (
                                                        <div className="relative mt-1">
                                                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"><Icon className="w-4 h-4" /></div>
                                                            <input type={field.type} required value={guardianForm[field.name]}
                                                                onChange={(e) => setGuardianForm({ ...guardianForm, [field.name]: e.target.value })}
                                                                placeholder={field.placeholder} className={inputClass} />
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white italic text-sm mt-1">
                                                            {guardianForm[field.name] || <span className="text-gray-400 dark:text-white/20 font-normal not-italic">Not specified</span>}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {emergencyEditing && (
                                        <div className="mt-8 flex justify-end">
                                            <button type="submit" disabled={savingEmergency} className={submitClass}>
                                                {savingEmergency ? <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Saving...</> : "Save Details"}
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </motion.div>
                        </div>

                        {/* BOTTOM GRID: Activity & Security */}
                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-12 pt-4 border-t border-[#e2e8f0] dark:border-white/[0.04]">
                            
                            {/* ── RECENT ACTIVITY ── */}
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                                className="py-10">
                                
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                        <Activity size={14} className="text-gray-600 dark:text-white/60" />
                                    </div>
                                    <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Activity Log</h3>
                                </div>
                                
                                <div className="space-y-8 pl-4 border-l border-gray-200 dark:border-white/[0.05] ml-2">
                                    {activityLog.map((item, i) => (
                                        <div key={i} className="relative">
                                            <div className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full ${item.dot}`} />
                                            <h4 className="text-sm font-bold text-gray-800 dark:text-white/90 mb-1">{item.title}</h4>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">{item.time}</span>
                                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 rounded text-[8px] font-black tracking-[0.1em] text-gray-500 dark:text-white/50 uppercase">{item.tag}</span>
                                            </div>
                                            <p className="text-[10px] text-gray-500 dark:text-white/40 mt-2">{item.sub}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* ── CHANGE PASSWORD ── */}
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                                className="py-10 border-l border-[#e2e8f0] dark:border-white/[0.04] pl-0 lg:pl-12">
                                
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                                            <Lock size={14} className="text-gray-600 dark:text-white/60" />
                                        </div>
                                        <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Security / Credentials</h3>
                                    </div>
                                    <button type="button" onClick={() => {
                                        setPwdEditing(!pwdEditing);
                                        setPwdOtpStep(false);
                                        setPwdForm({ current_password: "", new_password: "", confirm_password: "" });
                                        setChangePwdOtp("");
                                        setSimulatedOTP(null);
                                    }}
                                        className="h-8 px-4 border border-[#e2e8f0] dark:border-white/10 text-[9px] font-black tracking-[0.2em] uppercase rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.04] transition-colors text-gray-700 dark:text-white/80">
                                        {pwdEditing ? "Cancel" : "Update Credentials"}
                                    </button>
                                </div>

                                <Msg msg={pwdMsg} />
                                
                                {pwdEditing && simulatedOTP && (
                                    <div className="mb-6 p-4 bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-xl">
                                        <p className="text-[9px] font-black uppercase tracking-[0.2em] mb-1">Dev Sandbox — Simulated OTP:</p>
                                        <p className="font-mono font-black text-lg tracking-[0.3em] select-all">{simulatedOTP}</p>
                                    </div>
                                )}

                                {pwdEditing ? (
                                    !pwdOtpStep ? (
                                        <form onSubmit={handleInitiatePwdChange} className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {[
                                                    { label: "Current Password", name: "current_password" },
                                                    { label: "New Password", name: "new_password" },
                                                    { label: "Confirm Password", name: "confirm_password" },
                                                ].map((field) => (
                                                    <div key={field.name}>
                                                        <span className={labelClass}>{field.label}</span>
                                                        <div className="relative">
                                                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"><Lock className="w-4 h-4" /></div>
                                                            <input type={showPwd ? "text" : "password"} required
                                                                value={pwdForm[field.name]}
                                                                onChange={(e) => setPwdForm({ ...pwdForm, [field.name]: e.target.value })}
                                                                placeholder="••••••••"
                                                                className={`${inputClass} pr-11`} />
                                                            <button type="button" onClick={() => setShowPwd(!showPwd)}
                                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-cyan-500 transition-colors">
                                                                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="pt-2 flex justify-start">
                                                <button type="submit" disabled={savingPwd} className={submitClass}>
                                                    {savingPwd ? <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Verifying...</> : "Verify & Continue"}
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <form onSubmit={handleVerifyPwdChange} className="space-y-6">
                                            <div>
                                                <span className={labelClass}>Email Verification Code (OTP)</span>
                                                <div className="relative mt-2 max-w-[200px]">
                                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"><Lock className="w-4 h-4" /></div>
                                                    <input
                                                        type="text" required
                                                        value={changePwdOtp}
                                                        onChange={(e) => setChangePwdOtp(e.target.value.replace(/\D/g, ""))}
                                                        maxLength={6}
                                                        placeholder="123456"
                                                        className={`${inputClass} font-mono tracking-[0.5em] text-center`}
                                                    />
                                                </div>
                                            </div>
                                            <div className="pt-2 flex justify-start gap-4">
                                                <button type="submit" disabled={savingPwd} className={submitClass}>
                                                    {savingPwd ? <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Updating...</> : "Confirm Password Change"}
                                                </button>
                                            </div>
                                        </form>
                                    )
                                ) : (
                                    <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-white/40 font-medium">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] dark:shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                                        Your credentials are secure and up to date.
                                    </div>
                                )}

                                {/* OTP alternate flow */}
                                <div className="mt-10 pt-8 border-t border-gray-100 dark:border-white/[0.05] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-800 dark:text-white/90">Forgot Password? Use OTP Reset</h4>
                                        <p className="text-[10px] text-gray-500 dark:text-white/40 mt-1">
                                            A code will be dispatched to <span className="font-mono text-cyan-600 dark:text-cyan-400">{user.email}</span>
                                        </p>
                                    </div>
                                    <button type="button" onClick={() => setActiveScreen("password-otp")}
                                        className="h-10 px-6 border border-gray-200 dark:border-white/10 text-[9px] font-black tracking-[0.2em] uppercase rounded-xl hover:bg-gray-50 dark:hover:bg-white/[0.04] transition-colors text-gray-700 dark:text-white/80 shadow-sm dark:shadow-none">
                                        Reset via OTP
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </>
                ) : (
                    /* ── OTP SCREEN ── */
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.35 }} className="space-y-8 pt-6">
                        <div className="flex items-center justify-between border-b border-gray-200 dark:border-neutral-800/60 pb-8">
                            <div className="flex items-center gap-4">
                                <button type="button" onClick={() => { setActiveScreen("profile"); setOtpFeedback(null); setOtpSent(false); setSimulatedOTP(null); }}
                                    className="w-10 h-10 border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center hover:bg-gray-50 dark:hover:bg-white/[0.02] text-gray-600 dark:text-white/60 transition-colors">
                                    <ArrowLeft size={16} />
                                </button>
                                <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white uppercase">
                                    Password Reset Workflow
                                </h1>
                            </div>
                            <span className="text-[9px] font-black tracking-[0.2em] uppercase text-gray-400 dark:text-white/30 hidden sm:block">Security Node: OTP Request</span>
                        </div>

                        <div className="py-6 max-w-2xl">
                            <Msg msg={otpFeedback} />

                            {!otpSent ? (
                                <form onSubmit={handleRequestOTP} className="space-y-8">
                                    <div className="space-y-2">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white italic tracking-tight uppercase">1. Verify Registered Email</h3>
                                        <p className="text-[11px] text-gray-500 dark:text-white/40 leading-relaxed font-bold tracking-wide">A 6-digit code will be sent to your registered email.</p>
                                    </div>
                                    <div className="p-6 bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.05] rounded-2xl flex items-center justify-between">
                                        <div>
                                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-white/40 block mb-1">Registered Email</span>
                                            <span className="text-sm font-bold text-gray-800 dark:text-white/90 font-mono tracking-widest">{user.email}</span>
                                        </div>
                                        <Mail className="w-6 h-6 text-cyan-500/60 shrink-0" />
                                    </div>
                                    <div className="flex justify-start">
                                        <button type="submit" disabled={sendingOTP} className={submitClass}>
                                            {sendingOTP ? <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Transmitting...</> : "Send Verification Code"}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <form onSubmit={handleVerifyOTP} className="space-y-8">
                                    <div className="space-y-2">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white italic tracking-tight uppercase">2. Enter OTP & New Password</h3>
                                        <p className="text-[11px] text-gray-500 dark:text-white/40 font-bold tracking-wide">Code dispatched to your email. Enter it below with your new credentials.</p>
                                    </div>
                                    {simulatedOTP && (
                                        <div className="p-5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-2xl">
                                            <p className="text-[9px] font-black uppercase tracking-[0.2em] mb-2">Dev Sandbox — Simulated OTP:</p>
                                            <p className="font-mono font-black text-xl tracking-[0.3em] select-all">{simulatedOTP}</p>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {[
                                            { label: "Verification Code", name: "otp", val: otpCode, set: setOtpCode, ph: "123456", mono: true },
                                            { label: "New Password", name: "otpNewPassword", val: otpNewPassword, set: setOtpNewPassword, ph: "Min. 6 chars" },
                                            { label: "Confirm Password", name: "otpConfirmPwd", val: otpConfirmPassword, set: setOtpConfirmPassword, ph: "Re-type" },
                                        ].map((field) => (
                                            <div key={field.name}>
                                                <span className={labelClass}>{field.label}</span>
                                                <div className="relative mt-2">
                                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"><Lock className="w-4 h-4" /></div>
                                                    <input
                                                        type={field.mono ? "text" : (showPwd ? "text" : "password")}
                                                        required value={field.val}
                                                        onChange={(e) => field.set(field.mono ? e.target.value.replace(/\D/g, "") : e.target.value)}
                                                        maxLength={field.mono ? 6 : undefined}
                                                        placeholder={field.ph}
                                                        className={`${inputClass} ${field.mono ? "font-mono tracking-[0.5em] text-center" : ""}`}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-col-reverse sm:flex-row justify-between items-start sm:items-center gap-6 pt-4">
                                        <button type="button" onClick={() => { setOtpSent(false); setSimulatedOTP(null); setOtpFeedback(null); }}
                                            className="text-[9px] font-black tracking-[0.2em] uppercase text-gray-500 dark:text-white/40 hover:text-gray-900 dark:hover:text-white transition-colors">
                                            Request Another Code
                                        </button>
                                        <button type="submit" disabled={verifyingOTP} className={submitClass}>
                                            {verifyingOTP ? <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Verifying...</> : "Verify & Update"}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </motion.div>
                )}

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