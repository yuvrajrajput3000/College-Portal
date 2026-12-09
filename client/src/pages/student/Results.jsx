import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import jsPDF from "jspdf";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuDownload as Download,
  LuPrinter as Printer,
  LuSearch as Search,
  LuBookOpen as BookOpen,
  LuCircleCheck as CheckCircle2,
  LuCircleAlert as AlertCircle,
  LuClock3 as Clock,
  LuSparkles as Sparkles,
} from "react-icons/lu";

const gradeColor = {
  O: "bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30",
  "A+": "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-500/30",
  A: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-500/30",
  "B+": "bg-cyan-100 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30",
  B: "bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 border border-teal-300 dark:border-teal-500/30",
  C: "bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30",
  F: "bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-500/30",
};

const getGrade = (marks, max = 100) => {
  const pct = (marks / max) * 100;
  if (pct >= 90) return { grade: "O", points: 10 };
  if (pct >= 80) return { grade: "A+", points: 9 };
  if (pct >= 70) return { grade: "A", points: 8 };
  if (pct >= 60) return { grade: "B+", points: 7 };
  if (pct >= 50) return { grade: "B", points: 6 };
  if (pct >= 40) return { grade: "C", points: 5 };
  return { grade: "F", points: 0 };
};

const radius = 42;
const circumference = 2 * Math.PI * radius;

/* ─── University Marksheet PDF Generator ─────────────────────── */
const generateMarksheetPDF = (result, user, latestCGPA) => {
  const pdf = new jsPDF("p", "mm", "a4");
  const pageW = 210;
  const pageH = 297;
  const margin = 15;
  const innerW = pageW - margin * 2;
  let y = margin;

  // Colors
  const navy = [15, 32, 75];
  const darkGray = [55, 55, 55];
  const medGray = [120, 120, 120];
  const lightBorder = [180, 180, 180];
  const headerBg = [15, 32, 75];
  const lightBg = [245, 247, 250];
  const passGreen = [22, 120, 70];
  const failRed = [180, 30, 30];

  // ── Double Border Frame ──────────────────────────────────────
  pdf.setDrawColor(...navy);
  pdf.setLineWidth(0.8);
  pdf.rect(8, 8, pageW - 16, pageH - 16);
  pdf.setLineWidth(0.3);
  pdf.rect(11, 11, pageW - 22, pageH - 22);

  // ── University Header ────────────────────────────────────────
  y += 10;

  // University name
  pdf.setTextColor(...navy);
  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.text("COLLEGE PORTAL", pageW / 2, y, { align: "center" });
  y += 6;

  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(...medGray);
  pdf.text("Official Academic Transcript", pageW / 2, y, { align: "center" });
  y += 8;

  // Title bar
  pdf.setFillColor(...headerBg);
  pdf.rect(margin, y, innerW, 9, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "bold");
  pdf.text("SEMESTER EXAMINATION — GRADE CARD", pageW / 2, y + 6.2, { align: "center" });
  y += 14;

  // ── Student Information Grid ──────────────────────────────────
  const infoStartY = y;
  const col1X = margin + 3;
  const col2X = margin + innerW / 2 + 3;
  const labelStyle = () => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7);
    pdf.setTextColor(...medGray);
  };
  const valueStyle = () => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(...darkGray);
  };

  // Background
  pdf.setFillColor(...lightBg);
  pdf.rect(margin, y, innerW, 28, "F");
  pdf.setDrawColor(...lightBorder);
  pdf.setLineWidth(0.2);
  pdf.rect(margin, y, innerW, 28);
  // Vertical divider
  pdf.line(margin + innerW / 2, y, margin + innerW / 2, y + 28);

  y += 5;

  // Left column
  labelStyle(); pdf.text("STUDENT NAME", col1X, y);
  valueStyle(); pdf.text((user?.name || "—").toUpperCase(), col1X, y + 5);

  labelStyle(); pdf.text("PROGRAMME", col1X, y + 12);
  valueStyle(); pdf.text(`${result.course || "—"} — ${result.branch || "—"}`, col1X, y + 17);

  // Right column
  labelStyle(); pdf.text("ENROLLMENT NO.", col2X, y);
  valueStyle(); pdf.text(user?.student_id || user?.email || "—", col2X, y + 5);

  labelStyle(); pdf.text("SEMESTER / YEAR", col2X, y + 12);
  valueStyle(); pdf.text(`Semester ${result.semester}  |  Year ${result.year}  |  ${result.course_type || "UG"}`, col2X, y + 17);

  y = infoStartY + 33;

  // ── Subject Table ─────────────────────────────────────────────
  const colWidths = [12, 22, 60, 18, 20, 16, 16, 16];
  const headers = ["S.No", "Code", "Subject Name", "Credits", "Max Marks", "Obtained", "Grade", "Points"];
  const tableX = margin;
  const rowH = 8;

  // Table header
  pdf.setFillColor(...headerBg);
  pdf.rect(tableX, y, innerW, rowH + 1, "F");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.setTextColor(255, 255, 255);

  let cx = tableX;
  headers.forEach((h, i) => {
    pdf.text(h, cx + colWidths[i] / 2, y + 5.8, { align: "center" });
    cx += colWidths[i];
  });
  y += rowH + 1;

  // Table rows
  const subjects = result.subjects || [];
  let totalCredits = 0;
  let totalMaxMarks = 0;
  let totalObtained = 0;
  let totalGradePoints = 0;

  subjects.forEach((s, i) => {
    const g = getGrade(s.marks, s.max_marks || 100);
    const displayGrade = s.grade || g.grade;
    const credits = s.credits || 3;
    totalCredits += credits;
    totalMaxMarks += (s.max_marks || 100);
    totalObtained += (s.marks || 0);
    totalGradePoints += g.points * credits;

    // Alternating row bg
    if (i % 2 === 0) {
      pdf.setFillColor(250, 250, 252);
      pdf.rect(tableX, y, innerW, rowH, "F");
    }

    // Row border
    pdf.setDrawColor(...lightBorder);
    pdf.setLineWidth(0.15);
    pdf.line(tableX, y + rowH, tableX + innerW, y + rowH);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...darkGray);

    const rowData = [
      String(i + 1),
      s.subject_code || "—",
      s.subject_name || "—",
      String(credits),
      String(s.max_marks || 100),
      String(s.marks ?? "—"),
      displayGrade,
      String(g.points),
    ];

    let rx = tableX;
    rowData.forEach((val, j) => {
      if (j === 2) {
        // Left-align subject name
        pdf.text(val, rx + 2, y + 5.5, { maxWidth: colWidths[j] - 4 });
      } else {
        // Bold the grade column
        if (j === 6) {
          pdf.setFont("helvetica", "bold");
          const isFail = displayGrade === "F";
          pdf.setTextColor(...(isFail ? failRed : passGreen));
        }
        pdf.text(val, rx + colWidths[j] / 2, y + 5.5, { align: "center" });
        if (j === 6) {
          pdf.setFont("helvetica", "normal");
          pdf.setTextColor(...darkGray);
        }
      }
      rx += colWidths[j];
    });

    y += rowH;
  });

  // Table outer border
  const tableEndY = y;
  pdf.setDrawColor(...navy);
  pdf.setLineWidth(0.3);
  const tableStartY = y - (subjects.length * rowH) - rowH - 1;
  pdf.rect(tableX, tableStartY, innerW, tableEndY - tableStartY);

  // Vertical column lines
  pdf.setDrawColor(...lightBorder);
  pdf.setLineWidth(0.15);
  let lx = tableX;
  colWidths.forEach((w, i) => {
    if (i > 0) {
      pdf.line(lx, tableStartY, lx, tableEndY);
    }
    lx += w;
  });

  y += 3;

  y += 6;

  // ── Result Summary Box ────────────────────────────────────────
  const summaryH = 24;
  pdf.setDrawColor(...navy);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, y, innerW, summaryH);

  // Split into 3 columns
  const sumColW = innerW / 3;
  for (let i = 1; i < 3; i++) {
    pdf.setDrawColor(...lightBorder);
    pdf.setLineWidth(0.15);
    pdf.line(margin + sumColW * i, y, margin + sumColW * i, y + summaryH);
  }

  const summaryItems = [
    { label: "SGPA", value: result.sgpa?.toFixed(2) ?? "—" },
    { label: "CGPA", value: latestCGPA?.toFixed?.(2) ?? String(latestCGPA ?? "—") },
    { label: "RESULT", value: result.result_status === "fail" ? "FAIL" : "PASS" },
  ];

  summaryItems.forEach((item, i) => {
    const cx = margin + sumColW * i + sumColW / 2;
    labelStyle();
    pdf.text(item.label, cx, y + 7, { align: "center" });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    if (item.label === "RESULT") {
      pdf.setTextColor(...(result.result_status === "fail" ? failRed : passGreen));
    } else {
      pdf.setTextColor(...navy);
    }
    pdf.text(item.value, cx, y + 18, { align: "center" });
  });

  y += summaryH + 8;

  // ── Disclaimer ────────────────────────────────────────────────
  pdf.setDrawColor(...lightBorder);
  pdf.setLineWidth(0.15);
  pdf.line(margin, y, margin + innerW, y);
  y += 5;

  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(6);
  pdf.setTextColor(...medGray);
  pdf.text(
    "This is a computer-generated grade card. The result is subject to verification by the Controller of Examinations.",
    pageW / 2, y, { align: "center" }
  );
  pdf.text(
    "Any discrepancy should be reported to the Examination Branch within 15 days of the publication of the result.",
    pageW / 2, y + 4, { align: "center" }
  );

  y += 14;

  // ── Signature Lines ───────────────────────────────────────────
  const sigY = Math.max(y, pageH - 45);
  const sigLineW = 50;

  // Fake Signatures & Stamps
  // Left stamp & sign
  pdf.setDrawColor(200, 50, 50); // Red
  pdf.setLineWidth(0.5);
  pdf.circle(margin + 10 + 10, sigY - 8, 8); // Stamp circle left
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(4);
  pdf.setTextColor(200, 50, 50);
  pdf.text("HOD", margin + 10 + 10, sigY - 7.5, { align: "center" });
  pdf.text("VERIFIED", margin + 10 + 10, sigY - 5.5, { align: "center" });

  pdf.setFont("times", "italic");
  pdf.setFontSize(14);
  pdf.setTextColor(...navy);
  pdf.text("Dept. Head", margin + 10 + 35, sigY - 2, { align: "center" });

  // Right stamp & sign
  pdf.setDrawColor(200, 50, 50);
  pdf.circle(pageW - margin - 10 - 10, sigY - 8, 8);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(4);
  pdf.setTextColor(200, 50, 50);
  pdf.text("COE", pageW - margin - 10 - 10, sigY - 7.5, { align: "center" });
  pdf.text("APPROVED", pageW - margin - 10 - 10, sigY - 5.5, { align: "center" });

  pdf.setFont("times", "italic");
  pdf.setFontSize(14);
  pdf.setTextColor(...navy);
  pdf.text("Exam. Controller", pageW - margin - 10 - 35, sigY - 2, { align: "center" });

  pdf.setDrawColor(...darkGray);
  pdf.setLineWidth(0.3);

  // Left signature line
  pdf.line(margin + 10, sigY, margin + 10 + sigLineW, sigY);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(...darkGray);
  pdf.text("Head of Department", margin + 10 + sigLineW / 2, sigY + 5, { align: "center" });

  // Right signature line
  pdf.line(pageW - margin - 10 - sigLineW, sigY, pageW - margin - 10, sigY);
  pdf.text("Controller of Examinations", pageW - margin - 10 - sigLineW / 2, sigY + 5, { align: "center" });

  // Date
  const pubDate = result.published_at
    ? new Date(result.published_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  pdf.setFontSize(6.5);
  pdf.setTextColor(...medGray);
  pdf.text(`Date of Issue: ${pubDate}`, pageW / 2, sigY + 5, { align: "center" });

  // Footer
  pdf.setFontSize(5.5);
  pdf.text("© College Portal — Confidential Academic Record", pageW / 2, pageH - 12, { align: "center" });

  return pdf;
};

export default function Results() {
  const { token, user } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showToast, setShowToast] = useState(null);
  const resultRefs = useRef({});

  useEffect(() => {
    axios
      .get("/api/students/results", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const data = res.data.data.results;
        setResults(data);
        if (data.length > 0) {
          setExpanded(data[data.length - 1].batch_id);
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const downloadPDF = async (batchId, semester) => {
    const result = results.find((r) => r.batch_id === batchId);
    if (!result) return;

    const cgpa = results.length > 0 ? results[results.length - 1].cgpa : null;
    const pdf = generateMarksheetPDF(result, user, cgpa);
    pdf.save(`Marksheet_Sem_${semester}.pdf`);
    triggerToast(`Sem ${semester} marksheet downloaded!`);
  };

  const triggerToast = (msg) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  const latestCGPA =
    results.length > 0 ? results[results.length - 1].cgpa : null;

  const activeResult = results.find((r) => r.batch_id === expanded) || null;

  const filteredSubjects = activeResult
    ? activeResult.subjects.filter(
      (s) =>
        s.subject_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.subject_code || "").toLowerCase().includes(searchQuery.toLowerCase())
    )
    : [];

  const totalObtained = activeResult
    ? activeResult.subjects.reduce((sum, s) => sum + (s.marks || 0), 0)
    : 0;

  const totalMax = activeResult ? activeResult.subjects.length * 100 : 0;

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black relative overflow-x-hidden pb-16">
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>
      
      <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/[0.03] dark:bg-blue-600/[0.05] blur-[140px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-cyan-600/[0.03] dark:bg-cyan-600/[0.04] blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 flex flex-col gap-0">
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3 pb-8">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.28em] text-gray-400 dark:text-white/40 mb-2">
              Student Performance Portal
            </p>
            <h1 className="text-5xl sm:text-6xl font-black italic tracking-tighter uppercase leading-none text-gray-900 dark:text-white">
              Academic Results
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-white/40">
              Semester-wise academic overview and subject performance
            </p>
          </div>

          {latestCGPA && (
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Published
              </span>
            </div>
          )}
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/40">
              Loading Results...
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-gray-300 dark:text-white/20" />
            </div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/40">
              No Published Results
            </p>
            <p className="text-sm text-gray-400 dark:text-white/30 max-w-xs text-center">
              Your results will appear here once published by faculty
            </p>
          </div>
        ) : (
          <>
            <nav className="flex flex-wrap gap-2 pb-6 border-b border-gray-200 dark:border-white/[0.04]">
              {results.map((r) => {
                const isActive = expanded === r.batch_id;
                return (
                  <button
                    key={r.batch_id}
                    onClick={() => {
                      setExpanded(r.batch_id);
                      setSearchQuery("");
                    }}
                    className={`relative px-5 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer outline-none ${isActive
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-400 dark:text-white/40 hover:text-gray-700 dark:hover:text-white/70"
                      }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 rounded-full border-2 border-gray-300 dark:border-white/30 bg-gray-100 dark:bg-white/[0.03] shadow-[0_0_14px_rgba(0,0,0,0.04)] dark:shadow-[0_0_14px_rgba(255,255,255,0.06)]"
                        transition={{
                          type: "spring",
                          stiffness: 450,
                          damping: 32,
                        }}
                      />
                    )}
                    <span className="relative z-10">Sem {r.semester}</span>
                  </button>
                );
              })}
            </nav>

            {activeResult && (
              <div ref={(el) => (resultRefs.current[activeResult.batch_id] = el)}>
                <section className="flex flex-col md:flex-row gap-8 py-8 border-b border-gray-200 dark:border-white/[0.04]">
                  <div className="flex-1 flex flex-col justify-center gap-5">
                    <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/30 mb-1">
                        Current Semester
                      </p>
                      <p className="text-2xl font-black text-gray-900 dark:text-white">
                        Semester {activeResult.semester}
                        <span className="ml-3 text-sm font-normal text-gray-400 dark:text-white/40">
                          — {activeResult.course} · Year {activeResult.year}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                      <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/30 mb-1">
                          Branch
                        </p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {activeResult.branch}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/30 mb-1">
                          Course Type
                        </p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {activeResult.course_type || "UG"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/30 mb-1">
                          Overall CGPA
                        </p>
                        <p className="text-sm font-black text-emerald-500 dark:text-emerald-400">
                          {latestCGPA}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/30 mb-1">
                          Total Semesters
                        </p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {results.length}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-around gap-6 flex-1">
                    <div className="flex flex-col items-center gap-2">
                      <div className="relative w-28 h-28 rounded-full" style={{ boxShadow: "inset 0 0 30px rgba(56, 189, 248, 0.1)" }}>
                        <svg className="w-full h-full -rotate-90" style={{ filter: "drop-shadow(0 0 6px #38bdf8) drop-shadow(0 0 20px #38bdf8) drop-shadow(0 0 40px #38bdf8)" }}>
                          <circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="transparent"
                            stroke="rgba(0,0,0,0.08)"
                            className="dark:stroke-[rgba(255,255,255,0.05)]"
                            strokeWidth="7"
                          />
                          <motion.circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="transparent"
                            stroke="#3b82f6"
                            strokeWidth="7"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{
                              strokeDashoffset:
                                circumference -
                                (activeResult.sgpa / 10) * circumference,
                            }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white leading-none">
                            {activeResult.sgpa?.toFixed(2) ?? "--"}
                          </span>
                          <span className="text-[8px] font-extrabold uppercase tracking-[0.15em] text-gray-400 dark:text-white/40 mt-1">
                            SGPA
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <div className="relative w-28 h-28 rounded-full" style={{ boxShadow: "inset 0 0 30px rgba(56, 189, 248, 0.1)" }}>
                        <svg className="w-full h-full -rotate-90" style={{ filter: "drop-shadow(0 0 6px #38bdf8) drop-shadow(0 0 20px #38bdf8) drop-shadow(0 0 40px #38bdf8)" }}>
                          <circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="transparent"
                            stroke="rgba(0,0,0,0.08)"
                            className="dark:stroke-[rgba(255,255,255,0.05)]"
                            strokeWidth="7"
                          />
                          <motion.circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="transparent"
                            stroke="#06b6d4"
                            strokeWidth="7"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{
                              strokeDashoffset:
                                circumference -
                                (activeResult.cgpa / 10) * circumference,
                            }}
                            transition={{ duration: 0.9, ease: "easeOut" }}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-2xl font-black italic tracking-tighter text-cyan-600 dark:text-cyan-400 leading-none">
                            {activeResult.cgpa?.toFixed(2) ?? "--"}
                          </span>
                          <span className="text-[8px] font-extrabold uppercase tracking-[0.15em] text-gray-400 dark:text-white/40 mt-1">
                            CGPA
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <p className="text-[8px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-white/40">
                        Percentage
                      </p>
                      <p className="text-2xl font-black text-gray-900 dark:text-white">
                        {activeResult.percentage?.toFixed(1) ?? "--"}%
                      </p>
                    </div>
                  </div>
                </section>

                <div className="flex flex-wrap md:flex-nowrap items-center justify-between py-6 gap-y-4 border-b border-gray-200 dark:border-white/[0.04]">
                  {[
                    {
                      label: "Subjects",
                      value: activeResult.subjects?.length ?? "--",
                    },
                    { label: "Max Marks", value: totalMax },
                    { label: "Obtained", value: totalObtained },
                    {
                      label: "Credits",
                      value:
                        activeResult.subjects?.reduce(
                          (s, x) => s + (x.credits || 0),
                          0
                        ) ?? "--",
                    },
                  ].map((stat, i, arr) => (
                    <div key={stat.label} className="flex items-center gap-6">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-white/40">
                          {stat.label}
                        </span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                          {stat.value}
                        </span>
                      </div>
                      {i < arr.length - 1 && (
                        <div className="hidden md:block w-px h-6 bg-gray-200 dark:bg-white/[0.05]" />
                      )}
                    </div>
                  ))}
                </div>

                <section className="py-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-gray-200 dark:border-white/[0.04]">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-500" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white">
                        Subject-Wise Breakdown
                      </h3>
                    </div>

                    <div className="relative max-w-xs w-full">
                      <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search subject or code..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full py-2 pl-9 pr-4 text-xs rounded-full border bg-gray-100 dark:bg-white/[0.03] border-gray-200 dark:border-white/[0.06] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 outline-none focus:border-cyan-500/40 transition-all"
                      />
                    </div>
                  </div>

                  <motion.div
                    key={activeResult.batch_id}
                    initial={{ opacity: 0.6, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-x-auto"
                  >
                    <table className="w-full text-left border-collapse min-w-[640px]">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-white/[0.04]">
                          {[
                            "#",
                            "Code",
                            "Subject Name",
                            "Max",
                            "Obtained",
                            "Grade",
                            "Status",
                          ].map((h) => (
                            <th
                              key={h}
                              className="py-3 px-4 text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-white/40"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100 dark:divide-white/[0.04]">
                        {filteredSubjects.length > 0 ? (
                          filteredSubjects.map((s, i) => {
                            const g = getGrade(s.marks, s.max_marks);
                            const displayGrade = s.grade || g.grade;
                            const isPending = !s.marks && s.marks !== 0;

                            return (
                              <tr
                                key={i}
                                className="group hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors"
                              >
                                <td className="py-3.5 px-4 text-xs text-gray-400 dark:text-white/30 font-mono">
                                  {String(i + 1).padStart(2, "0")}
                                </td>

                                <td className="py-3.5 px-4 text-xs font-mono text-gray-500 dark:text-white/50">
                                  {s.subject_code || "—"}
                                </td>

                                <td className="py-3.5 px-4 text-sm font-semibold text-gray-900 dark:text-white">
                                  {s.subject_name}
                                </td>

                                <td className="py-3.5 px-4 text-sm text-gray-400 dark:text-white/40">
                                  {s.max_marks || 100}
                                </td>

                                <td className="py-3.5 px-4 text-sm font-bold text-gray-900 dark:text-white">
                                  {isPending ? (
                                    <span className="text-gray-300 dark:text-white/20">—</span>
                                  ) : (
                                    s.marks
                                  )}
                                </td>

                                <td className="py-3.5 px-4">
                                  <span
                                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${gradeColor[displayGrade] ||
                                      "bg-gray-100 dark:bg-white/[0.05] text-gray-500 dark:text-white/50 border border-gray-200 dark:border-white/[0.06]"
                                      }`}
                                  >
                                    {displayGrade}
                                  </span>
                                </td>

                                <td className="py-3.5 px-4">
                                  {isPending ? (
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-400 flex items-center gap-1.5">
                                      <Clock
                                        className="w-3 h-3 animate-spin"
                                        style={{ animationDuration: "3s" }}
                                      />
                                      Pending
                                    </span>
                                  ) : g.grade === "F" ? (
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400 flex items-center gap-1.5">
                                      <AlertCircle className="w-3 h-3" />
                                      Fail
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                                      <CheckCircle2 className="w-3 h-3" />
                                      Pass
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td
                              colSpan={7}
                              className="py-10 text-center text-sm text-gray-400 dark:text-white/30"
                            >
                              No subjects matched your search.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </motion.div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-gray-200 dark:border-white/[0.04]">
                    <p className="text-xs text-gray-500 dark:text-white/30">
                      Showing{" "}
                      <span className="font-semibold text-cyan-600 dark:text-cyan-500">
                        {filteredSubjects.length}
                      </span>{" "}
                      of {activeResult.subjects?.length} subjects
                    </p>

                    <div className="flex items-center gap-6 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-white/40">
                          SGPA:
                        </span>
                        <span className="text-sm font-black italic text-gray-900 dark:text-white">
                          {activeResult.sgpa?.toFixed(2)}
                        </span>
                      </div>

                      <div className="w-px h-4 bg-gray-200 dark:bg-white/[0.06] hidden sm:block" />

                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-white/40">
                          CGPA:
                        </span>
                        <span className="text-sm font-black italic text-emerald-500 dark:text-emerald-400">
                          {latestCGPA}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            <footer className="flex flex-col md:flex-row items-start md:items-center justify-between pt-6 border-t border-gray-200 dark:border-white/[0.04] gap-6">
              <div className="flex flex-col gap-1.5 max-w-lg">
                <div className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-500">
                  <Sparkles className="w-4 h-4" />
                  <p className="text-[9px] uppercase tracking-[0.15em] font-extrabold">
                    Result generated for student preview
                  </p>
                </div>

                <p className="text-[11px] text-gray-500 dark:text-white/30 leading-relaxed">
                  Official marksheets may vary after consolidated university
                  verification. Contact the Academic Registrar for grade
                  moderation queries.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    if (!activeResult) return;
                    const cgpa = results.length > 0 ? results[results.length - 1].cgpa : null;
                    const pdf = generateMarksheetPDF(activeResult, user, cgpa);
                    pdf.autoPrint();
                    window.open(pdf.output("bloburl"), "_blank");
                  }}
                  className="px-6 py-3 rounded-2xl text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-2 border border-gray-200 dark:border-white/[0.06] bg-gray-50 dark:bg-white/[0.03] text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/[0.05] transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Marksheet
                </button>

                {activeResult && (
                  <motion.button
                    whileHover={{
                      scale: 1.03,
                      boxShadow: "0 0 28px rgba(59,130,246,0.25)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      downloadPDF(activeResult.batch_id, activeResult.semester)
                    }
                    className="px-8 py-3 rounded-2xl text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-2 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 dark:from-[#1b1b1b] dark:via-[#111111] dark:to-[#1a1a2e] border border-gray-300 dark:border-white/[0.08] text-white shadow-[0_4px_24px_rgba(0,0,0,0.2)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.6)] transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Marksheet
                  </motion.button>
                )}
              </div>
            </footer>
          </>
        )}
      </div>

      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl border border-gray-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#0c0d10]/90 backdrop-blur-xl text-gray-900 dark:text-white flex items-center gap-3 shadow-2xl"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-xs font-semibold">{showToast}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}