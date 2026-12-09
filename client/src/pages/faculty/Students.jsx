import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuUsers as Users, LuSearch as Search, LuFilter as Filter, LuCircleAlert as AlertCircle, LuChevronDown } from "react-icons/lu";

function CustomSelect({ value, onChange, options, placeholder, disabled }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOutsideClick = () => setIsOpen(false);
    if (isOpen) {
      document.addEventListener("click", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [isOpen]);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!disabled) setIsOpen(!isOpen);
  };

  const handleSelect = (val, e) => {
    e.stopPropagation();
    onChange(val);
    setIsOpen(false);
  };

  const displayValue = options.find((opt) => opt.value === value)?.label || placeholder;

  return (
    <div className="relative w-full text-xs font-bold">
      <div 
        onClick={handleToggle}
        className={`w-full p-3.5 rounded-xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#111] flex justify-between items-center transition-all duration-200 ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-cyan-400 dark:hover:border-cyan-500/60"} ${isOpen ? "border-cyan-400 dark:border-cyan-500/60 ring-1 ring-cyan-500/10" : ""}`}
      >
        <span className={value ? "text-gray-800 dark:text-gray-100" : "text-slate-400 dark:text-white/30 tracking-[0.1em] uppercase text-[10px]"}>
          {displayValue}
        </span>
        <LuChevronDown className={`w-4 h-4 text-slate-400 dark:text-white/40 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-2 py-2 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/[0.08] rounded-xl shadow-xl max-h-60 overflow-y-auto custom-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {options.length === 0 ? (
              <div className="px-4 py-3 text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-[0.1em]">No options available</div>
            ) : (
              options.map((opt, idx) => (
                <div
                  key={idx}
                  onClick={(e) => handleSelect(opt.value, e)}
                  className={`px-4 py-3 text-[11px] font-bold cursor-pointer transition-colors ${value === opt.value ? "bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400" : "text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/[0.02]"}`}
                >
                  {opt.label}
                </div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FacultyStudents() {
  const [filters, setFilters] = useState({
    branch: "", year: "", semester: ""
  });
  
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Mocking branches and semesters since we don't have the global COURSE_DATA here 
  // (In a real app, this might come from a config or API)
  const branches = ["CSE", "ECE", "ME", "CE", "EE", "Physics", "Chemistry", "Maths", "General"];
  const years = [1, 2, 3, 4];
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

  const filtersComplete = filters.branch && filters.year && filters.semester;

  const fetchStudents = async () => {
    if (!filtersComplete) return;
    setLoading(true);
    setError("");
    setHasSearched(true);
    try {
      const params = new URLSearchParams(filters);
      const res = await fetch(`/api/faculty/results/students?${params}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        }
      });
      const data = await res.json();
      if (data.success) {
        setStudents(data.data.students || []);
      } else {
        setError(data.message || "Failed to locate students.");
      }
    } catch {
      setError("Network fault. Unable to establish connection to Oracle.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-transparent border-b border-[#e2e8f0] dark:border-white/[0.06] rounded-none px-0 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-slate-900 dark:focus:border-white/40 transition-colors disabled:opacity-50 appearance-none";
  const labelClass = "block text-[10px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase mb-1";

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black pb-20">
      
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>
      
      <div className="max-w-[1200px] mx-auto px-4 pt-28 lg:px-8 space-y-12 relative z-10">

        {/* ── HEADER ── */}
        <div className="flex flex-col gap-6 border-b border-[#e2e8f0] dark:border-white/[0.04] pb-8">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 dark:bg-[#e2e2e2] rounded-xl flex items-center justify-center text-gray-900 dark:text-[#111] font-black text-xl shadow-[0_0_30px_rgba(0,0,0,0.05)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)] relative">
                    <Users size={20} />
                </div>
                <div>
                    <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase mb-1">
                        Student Database
                    </p>
                    <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">
                        Students
                    </h1>
                </div>
            </div>
            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-[0.2em] uppercase">
                Search and filter student profiles by class.
            </p>
        </div>

        {error && (
            <div className="p-4 border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center gap-3 text-[10px] font-bold tracking-[0.1em] uppercase rounded-xl">
                <AlertCircle size={16} /> {error}
                <button onClick={() => setError("")} className="ml-auto opacity-50 hover:opacity-100">✕</button>
            </div>
        )}

        {/* ── FILTER MATRIX ── */}
        <div className="space-y-8">
            <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                    <Filter size={10} className="text-gray-600 dark:text-white/60" />
                </div>
                <h3 className="text-sm font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">Search Filters</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-8">
                <div>
                    <label className={labelClass}>Branch</label>
                    <CustomSelect
                        value={filters.branch}
                        placeholder="SELECT BRANCH"
                        options={branches.map(b => ({ label: b, value: b }))}
                        onChange={(val) => setFilters(p => ({ ...p, branch: val }))}
                    />
                </div>
                <div>
                    <label className={labelClass}>Year</label>
                    <CustomSelect
                        value={filters.year}
                        placeholder="SELECT YEAR"
                        options={years.map(y => ({ label: `Year ${y}`, value: y }))}
                        onChange={(val) => setFilters(p => ({ ...p, year: val }))}
                    />
                </div>
                <div>
                    <label className={labelClass}>Semester</label>
                    <CustomSelect
                        value={filters.semester}
                        placeholder="SELECT SEMESTER"
                        options={semesters.map(s => ({ label: `Semester ${s}`, value: s }))}
                        onChange={(val) => setFilters(p => ({ ...p, semester: val }))}
                    />
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button
                    disabled={!filtersComplete || loading}
                    onClick={fetchStudents}
                    className="h-12 px-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-black tracking-[0.2em] uppercase transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                >
                    {loading ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Search size={14} />}
                    Search Students
                </button>
            </div>
        </div>

        {/* ── RESULTS MATRIX ── */}
        {hasSearched && (
            <AnimatePresence mode="wait">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-8 border-t border-[#e2e8f0] dark:border-white/[0.04]">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">Search Results</h3>
                        <span className="text-[9px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase bg-slate-100 dark:bg-white/[0.03] px-3 py-1 rounded border border-slate-200 dark:border-white/10">
                            {students.length} Found
                        </span>
                    </div>

                    {loading ? (
                        <div className="py-20 flex flex-col items-center justify-center gap-4">
                            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase">Loading Students...</p>
                        </div>
                    ) : students.length === 0 ? (
                        <div className="py-20 text-center flex flex-col items-center justify-center">
                            <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-[#0f1115]/80 border border-[#e2e8f0] dark:border-white/[0.04] flex items-center justify-center mb-6">
                                <Users size={24} className="text-slate-400 opacity-50" />
                            </div>
                            <p className="text-lg font-black italic tracking-tight text-slate-900 dark:text-white mb-2">NO STUDENTS FOUND</p>
                            <p className="text-[11px] font-bold tracking-[0.1em] text-slate-500 dark:text-slate-400 uppercase">
                                Change your filters to find students.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto pb-10 custom-scrollbar">
                            <table className="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-white/10">
                                        <th className="py-4 px-2 text-[9px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30 sticky left-0 bg-[#f8f9fa] dark:bg-[#0b0b0b] z-10 w-[300px]">
                                            Student
                                        </th>
                                        <th className="py-4 px-2 text-[9px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30 w-[150px]">
                                            Class Details
                                        </th>
                                        <th className="py-4 px-2 text-[9px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30 text-right">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map((student, i) => (
                                        <motion.tr 
                                            key={student.student_id} 
                                            initial={{ opacity: 0, x: -10 }} 
                                            animate={{ opacity: 1, x: 0 }} 
                                            transition={{ delay: i * 0.05 }}
                                            className="border-b border-slate-100 dark:border-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.01] transition-colors group"
                                        >
                                            <td className="py-4 px-2 sticky left-0 bg-[#f8f9fa] dark:bg-[#0b0b0b] group-hover:bg-slate-50 dark:group-hover:bg-[#0d0d0d] transition-colors z-10">
                                                <div className="text-[12px] font-bold tracking-[0.1em] text-slate-900 dark:text-white uppercase">{student.name}</div>
                                                <div className="text-[9px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 mt-0.5">{student.roll_no}</div>
                                            </td>
                                            <td className="py-4 px-2">
                                                <div className="text-[10px] font-bold tracking-[0.1em] text-slate-600 dark:text-white/60 uppercase">
                                                    {filters.branch} • {filters.year} • {filters.semester}
                                                </div>
                                            </td>
                                            <td className="py-4 px-2 text-right">
                                                <span className="px-3 py-1 rounded border border-emerald-200 dark:border-emerald-500/20 text-[9px] font-black tracking-[0.2em] uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 inline-flex items-center gap-1.5">
                                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Active
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        )}

      </div>
    </div>
  );
}
