import { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import jsPDF from "jspdf";
import { motion, AnimatePresence } from "framer-motion";
import { LuCircleCheck as CheckCircle2 } from "react-icons/lu";
import ResultPage from "./result/ResultPage";

const MotionDiv = motion.div;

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
  subjects.forEach((s, i) => {
    const g = getGrade(s.marks, s.max_marks || 100);
    const displayGrade = s.grade || g.grade;
    const credits = s.credits || 3;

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

  const latestCGPA =
    results.length > 0 ? results[results.length - 1].cgpa : null;

  const adaptedSemesters = useMemo(
    () =>
      results.map((result, semesterIndex) => {
        const semesterNumber = result.semester || semesterIndex + 1;
        return {
          ...result,
          id: String(result.batch_id ?? `result-${semesterIndex}`),
          label: `Semester ${semesterNumber}`,
          shortLabel: `Sem ${semesterNumber}`,
          term: result.year ? `Year ${result.year}` : "",
          examSession: result.course_type || "",
          publishedAt: result.publishedAt || result.published_at || "",
          publishedBy: result.publishedBy || result.published_by || "",
          status: "Published",
          subjects: (Array.isArray(result.subjects) ? result.subjects : []).map(
            (subject, subjectIndex) => {
              const isPending = subject.marks === null || subject.marks === undefined;
              const calculatedGrade = isPending
                ? null
                : getGrade(subject.marks, subject.max_marks || 100);
              return {
                ...subject,
                id: subject.id ?? `${result.batch_id ?? semesterIndex}-subject-${subjectIndex}`,
                code: subject.subject_code || `SUB-${subjectIndex + 1}`,
                title: subject.subject_name || subject.subject_code || `Subject ${subjectIndex + 1}`,
                totalMarks: subject.marks ?? null,
                maxMarks: subject.max_marks || 100,
                grade: subject.grade || calculatedGrade?.grade,
                gradePoints: calculatedGrade?.points ?? 0,
                status: isPending
                  ? "pending"
                  : calculatedGrade.grade === "F"
                    ? "fail"
                    : "pass",
              };
            }
          ),
        };
      }),
    [results]
  );

  const activeResult = results.find((result) => result.batch_id === expanded) || null;
  const numericCGPA = Number(latestCGPA);
  const studentProfile = {
    name: user?.name || "",
    rollNumber: user?.student_id || user?.email || "",
    program: activeResult?.course || "",
    branch: activeResult?.branch || "",
    courseType: activeResult?.course_type || "",
    cgpa:
      latestCGPA !== null &&
      latestCGPA !== undefined &&
      Number.isFinite(numericCGPA)
        ? numericCGPA
        : undefined,
  };

  const downloadPDF = async (batchId, semester) => {
    const result = results.find((item) => item.batch_id === batchId);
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

  const printMarksheet = (result) => {
    if (!result) return;
    const cgpa = results.length > 0 ? results[results.length - 1].cgpa : null;
    const pdf = generateMarksheetPDF(result, user, cgpa);
    pdf.autoPrint();
    window.open(pdf.output("bloburl"), "_blank");
  };

  const selectedSemesterId = String(
    expanded ??
      (adaptedSemesters.length > 0
        ? adaptedSemesters[adaptedSemesters.length - 1].id
        : "")
  );

  return (
    <>
      <div
        ref={(element) => {
          if (element && activeResult) {
            resultRefs.current[activeResult.batch_id] = element;
          }
        }}
      >
        <ResultPage
          student={studentProfile}
          semesters={adaptedSemesters}
          initialSemesterId={selectedSemesterId}
          isLoading={loading}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onSelectSemester={(semester) => {
            setExpanded(semester.batch_id);
            setSearchQuery("");
          }}
          onPrintMarksheet={printMarksheet}
          onDownloadMarksheet={(semester) =>
            downloadPDF(semester.batch_id, semester.semester)
          }
        />
      </div>

      <AnimatePresence>
        {showToast && (
          <MotionDiv
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="cp-result__toast"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-xs font-semibold">{showToast}</p>
          </MotionDiv>
        )}
      </AnimatePresence>
    </>
  );
}
