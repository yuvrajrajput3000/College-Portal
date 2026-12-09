import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuCircleCheck as CheckCircle, LuChevronRight as ChevronRight, LuSave as Save, LuSend as Send, LuCircleAlert as AlertCircle, LuChevronDown } from "react-icons/lu";

const COURSE_DATA = {
  UG: {
    "B.Tech": {
      branches: ["CSE", "ECE", "ME", "CE", "EE"],
      years: [1, 2, 3, 4],
      semesters: { 1: [1, 2], 2: [3, 4], 3: [5, 6], 4: [7, 8] },
    },
    "B.Sc": {
      branches: ["Physics", "Chemistry", "Maths", "CS"],
      years: [1, 2, 3],
      semesters: { 1: [1, 2], 2: [3, 4], 3: [5, 6] },
    },
    BCA: {
      branches: ["General"],
      years: [1, 2, 3],
      semesters: { 1: [1, 2], 2: [3, 4], 3: [5, 6] },
    },
  },
  PG: {
    "M.Tech": {
      branches: ["CSE", "ECE", "ME"],
      years: [1, 2],
      semesters: { 1: [1, 2], 2: [3, 4] },
    },
    MCA: {
      branches: ["General"],
      years: [1, 2],
      semesters: { 1: [1, 2], 2: [3, 4] },
    },
  },
};

const STEPS = ["Select Class", "Enter Marks", "Review & Submit"];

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

export default function UploadResults() {
  const [step, setStep] = useState(0);

  const [filters, setFilters] = useState({
    course_type: "", course: "", branch: "", year: "", semester: "",
  });

  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [subjectError, setSubjectError] = useState("");

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentError, setStudentError] = useState("");

  const [marks, setMarks] = useState({});
  const [batchId, setBatchId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  });

  const courseTypes = Object.keys(COURSE_DATA);
  const courses = filters.course_type ? Object.keys(COURSE_DATA[filters.course_type]) : [];
  const courseInfo = filters.course_type && filters.course
    ? COURSE_DATA[filters.course_type][filters.course] : null;
  const branches = courseInfo ? courseInfo.branches : [];
  const years = courseInfo ? courseInfo.years : [];
  const semesters = courseInfo && filters.year
    ? (courseInfo.semesters[filters.year] || []) : [];

  const filtersComplete =
    filters.course_type && filters.course &&
    filters.branch && filters.year && filters.semester;

  const fetchSubjects = async () => {
    setLoadingSubjects(true);
    setSubjectError("");
    setSubjects([]);
    try {
      const params = new URLSearchParams({
        course_type: filters.course_type,
        course: filters.course,
        branch: filters.branch,
        year: filters.year,
        semester: filters.semester,
      });
      const res = await fetch(`/api/subjects?${params}`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setSubjects(data.data.subjects);
      } else {
        setSubjectError(data.message || "Failed to fetch subjects");
      }
    } catch {
      setSubjectError("Could not load subjects. Try again.");
    } finally {
      setLoadingSubjects(false);
    }
  };

  useEffect(() => {
    if (step !== 1) return;
    fetchStudentsAndInit();
  }, [step]);

  const fetchStudentsAndInit = async () => {
    setLoadingStudents(true);
    setStudentError("");
    try {
      const params = new URLSearchParams({
        branch: filters.branch,
        semester: filters.semester,
        year: filters.year,
      });
      const res = await fetch(`/api/faculty/results/students?${params}`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setStudents(data.data.students);
        const init = {};
        data.data.students.forEach((s) => {
          init[s.student_id] = {};
          subjects.forEach((sub) => { init[s.student_id][sub.id] = ""; });
        });
        setMarks(init);
      } else {
        setStudentError(data.message || "Failed to fetch students");
      }
    } catch {
      setStudentError("Something went wrong. Try again.");
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleMark = (studentId, subjectId, value, maxMarks) => {
    const num = value === "" ? "" : Math.min(Math.max(0, Number(value)), maxMarks);
    setMarks((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], [subjectId]: num },
    }));
  };

  const saveDraftAndGetId = async () => {
    setSaving(true);
    setError("");
    try {
      const marksArr = [];
      Object.entries(marks).forEach(([student_id, subs]) => {
        Object.entries(subs).forEach(([subject_id, m]) => {
          if (m !== "") {
            marksArr.push({
              student_id: Number(student_id),
              subject_id: Number(subject_id),
              marks: Number(m),
            });
          }
        });
      });

      const res = await fetch("/api/faculty/results/draft", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          batch_id: batchId,
          ...filters,
          marks: marksArr,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const newBatchId = data.data.batch_id;
        setBatchId(newBatchId);
        return newBatchId;
      } else {
        setError(data.message || "Draft save failed.");
        return null;
      }
    } catch {
      setError("Draft save failed. Check your connection.");
      return null;
    } finally {
      setSaving(false);
    }
  };

  const saveDraft = () => saveDraftAndGetId();

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const currentBatchId = await saveDraftAndGetId();
      if (!currentBatchId) {
        setError("Draft save failed. Cannot submit.");
        return;
      }
      const res = await fetch(`/api/faculty/results/${currentBatchId}/submit`, {
        method: "PATCH",
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        setError(data.message || "Submission failed.");
      }
    } catch {
      setError("Submission failed. Check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    setStep(0);
    setFilters({ course_type: "", course: "", branch: "", year: "", semester: "" });
    setSubjects([]);
    setStudents([]);
    setMarks({});
    setBatchId(null);
    setSubmitted(false);
    setError("");
  };

  const inputClass = "w-full text-xs font-bold p-3.5 rounded-xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.03] focus:outline-none focus:border-cyan-400 dark:focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/10 text-gray-800 dark:text-gray-100 transition-all duration-200 disabled:opacity-50 appearance-none";
  const labelClass = "block text-[10px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase mb-1";

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0b0b0b] flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md w-full space-y-6">
          <div className="w-24 h-24 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(16,185,129,0.15)]">
            <CheckCircle className="w-10 h-10 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">
              Batch Deployed
            </h2>
            <p className="mt-3 text-[10px] font-bold tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase">
              Results routed to admin for validation.
            </p>
          </div>
          <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-6 flex flex-col gap-3 text-left">
            <div className="flex justify-between border-b border-[#e2e8f0] dark:border-white/[0.04] pb-3">
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase">Course Target</span>
              <span className="text-[10px] font-bold tracking-[0.1em] text-slate-900 dark:text-white uppercase">{filters.course} — {filters.branch}</span>
            </div>
            <div className="flex justify-between border-b border-[#e2e8f0] dark:border-white/[0.04] pb-3">
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase">Temporal Phase</span>
              <span className="text-[10px] font-bold tracking-[0.1em] text-slate-900 dark:text-white uppercase">Yr {filters.year} · Sem {filters.semester}</span>
            </div>
            <div className="flex justify-between border-b border-[#e2e8f0] dark:border-white/[0.04] pb-3">
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase">Data Points</span>
              <span className="text-[10px] font-bold tracking-[0.1em] text-slate-900 dark:text-white uppercase">{students.length} Students · {subjects.length} Subjects</span>
            </div>
          </div>
          <button onClick={resetAll} className="w-full flex justify-center items-center h-12 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-black tracking-[0.2em] uppercase transition-all hover:opacity-90 mt-8">
            Initialize New Batch
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black pb-20">

      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>

      <div className="max-w-[1200px] mx-auto px-4 pt-28 lg:px-8 space-y-12 relative z-10">

        {/* ── HEADER ── */}
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase mb-3">
              Upload Setup
            </p>
            <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase">
              Upload Results
            </h1>
            <p className="mt-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-[0.2em] uppercase">
              Input scores and initialize batch verification
            </p>
          </div>

          {/* ── STEPPER ── */}
          <div className="flex items-center gap-2 border-b border-[#e2e8f0] dark:border-white/[0.04] pb-6">
            {STEPS.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${i === step ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white shadow-sm" :
                    i < step ? "bg-transparent text-slate-700 border-slate-300 dark:text-white/70 dark:border-white/20" :
                      "bg-transparent text-slate-400 border-transparent dark:text-white/30"
                  } transition-all`}>
                  <span className="text-[9px] font-black tracking-[0.2em]">0{i + 1}</span>
                  <span className={`text-[9px] font-black tracking-[0.1em] uppercase hidden sm:block ${i !== step && "opacity-60"}`}>{s}</span>
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 text-slate-300 dark:text-white/20 mx-1" />}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center gap-3 text-[10px] font-bold tracking-[0.1em] uppercase rounded-xl">
            <AlertCircle size={16} /> {error}
            <button onClick={() => setError("")} className="ml-auto opacity-50 hover:opacity-100">✕</button>
          </div>
        )}

        <AnimatePresence mode="wait">

          {/* ── STEP 0: CONFIGURATION ── */}
          {step === 0 && (
            <motion.div key="step0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-10">

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10">
                <div>
                  <label className={labelClass}>Course Type</label>
                  <CustomSelect
                    value={filters.course_type}
                    disabled={false}
                    placeholder="SELECT COURSE TYPE"
                    options={courseTypes.map(t => ({ label: t, value: t }))}
                    onChange={(val) => setFilters({ course_type: val, course: "", branch: "", year: "", semester: "" })}
                  />
                </div>

                <div>
                  <label className={labelClass}>Course</label>
                  <CustomSelect
                    value={filters.course}
                    disabled={!filters.course_type}
                    placeholder="SELECT COURSE"
                    options={courses.map(c => ({ label: c, value: c }))}
                    onChange={(val) => setFilters((p) => ({ ...p, course: val, branch: "", year: "", semester: "" }))}
                  />
                </div>

                <div>
                  <label className={labelClass}>Branch</label>
                  <CustomSelect
                    value={filters.branch}
                    disabled={!filters.course}
                    placeholder="SELECT BRANCH"
                    options={branches.map(b => ({ label: b, value: b }))}
                    onChange={(val) => setFilters((p) => ({ ...p, branch: val }))}
                  />
                </div>

                <div>
                  <label className={labelClass}>Year</label>
                  <CustomSelect
                    value={filters.year}
                    disabled={!filters.branch}
                    placeholder="SELECT YEAR"
                    options={years.map(y => ({ label: `Year ${y}`, value: y }))}
                    onChange={(val) => setFilters((p) => ({ ...p, year: val, semester: "" }))}
                  />
                </div>

                <div>
                  <label className={labelClass}>Semester</label>
                  <CustomSelect
                    value={filters.semester}
                    disabled={!filters.year}
                    placeholder="SELECT SEMESTER"
                    options={semesters.map(s => ({ label: `Semester ${s}`, value: s }))}
                    onChange={(val) => setFilters((p) => ({ ...p, semester: val }))}
                  />
                </div>
              </div>

              {subjectError && <p className="text-[10px] font-bold text-red-500 uppercase tracking-[0.1em]">⚠️ {subjectError}</p>}

              <div className="pt-8 border-t border-[#e2e8f0] dark:border-white/[0.04] flex justify-end">
                <button
                  disabled={!filtersComplete || loadingSubjects}
                  onClick={async () => {
                    await fetchSubjects();
                    if (!subjectError) setStep(1);
                  }}
                  className="h-12 px-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-black tracking-[0.2em] uppercase transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loadingSubjects ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
                  Proceed to Enter Marks
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 1: MARKS ENTRY ── */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#e2e8f0] dark:border-white/[0.04] pb-6">
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <span key={s.id} className="px-3 py-1.5 border border-[#e2e8f0] dark:border-white/10 rounded-lg text-[9px] font-black tracking-[0.15em] uppercase text-slate-600 dark:text-white/60 bg-white dark:bg-white/[0.02]">
                      {s.subject_code} <span className="text-slate-400 dark:text-white/30">/{s.max_marks}</span>
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setStep(0)} className="h-10 px-5 rounded-xl border border-[#e2e8f0] dark:border-white/10 text-[9px] font-black tracking-[0.2em] uppercase hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                    Reconfigure
                  </button>
                  <button onClick={saveDraft} disabled={saving} className="h-10 px-5 rounded-xl border border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-black text-[9px] font-black tracking-[0.2em] uppercase hover:opacity-90 transition-colors disabled:opacity-50 flex items-center gap-2">
                    {saving ? <span className="w-3 h-3 border-[1.5px] border-current border-t-transparent rounded-full animate-spin" /> : <Save size={12} />}
                    Save Buffer
                  </button>
                </div>
              </div>

              {loadingStudents ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4">
                  <div className="w-6 h-6 border-2 border-slate-900 dark:border-white border-t-transparent rounded-full animate-spin" />
                  <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 dark:text-white/40 uppercase">Linking Subjects...</p>
                </div>
              ) : studentError ? (
                <div className="py-20 text-center text-[10px] font-bold uppercase tracking-[0.1em] text-red-500">
                  {studentError}
                </div>
              ) : students.length === 0 ? (
                <div className="py-20 text-center text-[10px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30">
                  Zero Students in Selected Sector.
                </div>
              ) : (
                <div className="overflow-x-auto pb-10 custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10">
                        <th className="py-4 px-2 text-[9px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30 sticky left-0 bg-[#f8f9fa] dark:bg-[#0b0b0b] z-10 w-[250px]">
                          Entity Identifier
                        </th>
                        {subjects.map(s => (
                          <th key={s.id} className="py-4 px-2 text-[9px] font-black tracking-[0.2em] uppercase text-center text-slate-600 dark:text-white/50 w-[120px]">
                            {s.subject_code} <br /> <span className="text-slate-400 dark:text-white/20 font-bold tracking-normal">MAX {s.max_marks}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(student => (
                        <tr key={student.student_id} className="border-b border-slate-100 dark:border-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.01] transition-colors group">
                          <td className="py-3 px-2 sticky left-0 bg-[#f8f9fa] dark:bg-[#0b0b0b] group-hover:bg-slate-50 dark:group-hover:bg-[#0d0d0d] transition-colors z-10">
                            <div className="text-[11px] font-bold tracking-[0.1em] text-slate-900 dark:text-white uppercase">{student.name}</div>
                            <div className="text-[9px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30">{student.roll_no}</div>
                          </td>
                          {subjects.map(sub => (
                            <td key={sub.id} className="py-2 px-2 text-center">
                              <input
                                type="number" min={0} max={sub.max_marks}
                                placeholder="--"
                                value={marks[student.student_id]?.[sub.id] ?? ""}
                                onChange={(e) => handleMark(student.student_id, sub.id, e.target.value, sub.max_marks)}
                                className="w-16 h-8 text-center bg-transparent border-b border-slate-200 dark:border-white/10 focus:border-slate-900 dark:focus:border-white text-[11px] font-bold text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-white/10 focus:outline-none transition-colors appearance-none"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="pt-6 flex justify-end border-t border-[#e2e8f0] dark:border-white/[0.04]">
                <button
                  disabled={students.length === 0 || saving}
                  onClick={async () => {
                    const id = await saveDraftAndGetId();
                    if (id) setStep(2);
                  }}
                  className="h-12 px-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-black tracking-[0.2em] uppercase transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                >
                  {saving ? <span className="w-3 h-3 border-[1.5px] border-current border-t-transparent rounded-full animate-spin" /> : null}
                  Lock & Verify
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: REVIEW & SUBMIT ── */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: "Target", val: `${filters.course} ${filters.branch}` },
                  { label: "Phase", val: `Yr ${filters.year} Sem ${filters.semester}` },
                  { label: "Entities", val: `${students.length} Records` },
                  { label: "Metrics", val: `${subjects.length} Subjects` },
                ].map(item => (
                  <div key={item.label} className="border-l border-[#e2e8f0] dark:border-white/[0.06] pl-4">
                    <p className="text-[9px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30 uppercase mb-1">{item.label}</p>
                    <p className="text-sm font-black italic tracking-tighter text-slate-900 dark:text-white">{item.val}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8 overflow-x-auto">
                <h3 className="text-sm font-black italic tracking-tighter text-slate-900 dark:text-white uppercase mb-4">Marks Verification</h3>
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10">
                      <th className="py-2 px-2 text-[9px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30">Identifier</th>
                      {subjects.map(s => (
                        <th key={s.id} className="py-2 px-2 text-center text-[9px] font-black tracking-[0.2em] uppercase text-slate-400 dark:text-white/30">{s.subject_code}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(student => (
                      <tr key={student.student_id} className="border-b border-slate-100 dark:border-white/[0.02]">
                        <td className="py-3 px-2">
                          <div className="text-[10px] font-bold tracking-[0.1em] uppercase text-slate-800 dark:text-white/80">{student.name}</div>
                          <div className="text-[8px] font-black tracking-[0.2em] text-slate-400 dark:text-white/30">{student.roll_no}</div>
                        </td>
                        {subjects.map(s => {
                          const val = marks[student.student_id]?.[s.id];
                          return (
                            <td key={s.id} className="py-3 px-2 text-center">
                              {val !== "" && val !== undefined ? (
                                <span className="text-[11px] font-bold text-slate-900 dark:text-white">{val}</span>
                              ) : <span className="text-slate-300 dark:text-white/20">—</span>}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[#e2e8f0] dark:border-white/[0.04] pt-8">
                <button onClick={() => setStep(1)} className="h-10 px-5 text-[9px] font-black tracking-[0.2em] uppercase text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white transition-colors">
                  ← Go Back
                </button>
                <button onClick={handleSubmit} disabled={submitting} className="h-12 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black tracking-[0.2em] uppercase transition-all disabled:opacity-50 flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  {submitting ? <span className="w-3.5 h-3.5 border-[1.5px] border-current border-t-transparent rounded-full animate-spin" /> : <Send size={14} />}
                  Submit Results
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}