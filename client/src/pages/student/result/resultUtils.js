/**
 * Pure calculation and normalization helpers for the Student Result Page.
 * Zero mock data; designed to consume live database records uploaded by faculty.
 */

const GRADE_POINT_MAP = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  P: 4,
  D: 4,
  F: 0,
  AB: 0,
  I: 0,
};

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function getGradePoint(subject) {
  if (subject && typeof subject.gradePoints === 'number' && Number.isFinite(subject.gradePoints)) {
    return Math.max(0, Math.min(10, subject.gradePoints));
  }
  const key = String((subject && subject.grade) || '').trim().toUpperCase();
  return Object.prototype.hasOwnProperty.call(GRADE_POINT_MAP, key)
    ? GRADE_POINT_MAP[key]
    : 0;
}

export function normalizeSubjectStatus(subject) {
  const rawStatus = String((subject && subject.status) || '').trim().toLowerCase();
  const grade = String((subject && subject.grade) || '').trim().toUpperCase();

  if (rawStatus === 'pass' || rawStatus === 'passed' || rawStatus === 'cleared') {
    return 'pass';
  }
  if (rawStatus === 'fail' || rawStatus === 'failed' || rawStatus === 'backlog' || rawStatus === 'arrear') {
    return 'backlog';
  }
  if (rawStatus === 'absent' || grade === 'AB') {
    return 'absent';
  }
  if (rawStatus === 'pending' || rawStatus === 'withheld') {
    return 'pending';
  }
  if (grade === 'F') {
    return 'backlog';
  }
  return 'pass';
}

export function getStatusLabel(statusKey) {
  switch (statusKey) {
    case 'pass':
      return 'Pass';
    case 'backlog':
      return 'Backlog';
    case 'absent':
      return 'Absent';
    case 'pending':
      return 'Pending';
    default:
      return 'Pass';
  }
}

export function getGradeTone(grade, statusKey) {
  const normalizedStatus = statusKey || normalizeSubjectStatus({ grade });
  if (normalizedStatus === 'backlog' || normalizedStatus === 'absent') {
    return 'danger';
  }
  if (normalizedStatus === 'pending') {
    return 'warning';
  }
  const key = String(grade || '').trim().toUpperCase();
  if (key === 'O' || key === 'A+') {
    return 'success';
  }
  if (key === 'A' || key === 'B+') {
    return 'accent';
  }
  if (key === 'B' || key === 'C' || key === 'P' || key === 'D') {
    return 'neutral';
  }
  return 'neutral';
}

export function normalizeResultSubjects(subjects) {
  if (!Array.isArray(subjects)) {
    return [];
  }

  return subjects
    .filter((item) => item && typeof item === 'object' && (item.title || item.code))
    .map((item, index) => {
      const internalMarks =
        item.internalMarks !== undefined && item.internalMarks !== null
          ? toFiniteNumber(item.internalMarks, 0)
          : null;
      const internalMax =
        item.internalMax !== undefined && item.internalMax !== null
          ? Math.max(0, toFiniteNumber(item.internalMax, 0))
          : null;
      const externalMarks =
        item.externalMarks !== undefined && item.externalMarks !== null
          ? toFiniteNumber(item.externalMarks, 0)
          : null;
      const externalMax =
        item.externalMax !== undefined && item.externalMax !== null
          ? Math.max(0, toFiniteNumber(item.externalMax, 0))
          : null;

      const computedTotal =
        (internalMarks !== null ? internalMarks : 0) +
        (externalMarks !== null ? externalMarks : 0);
      const computedMax =
        (internalMax !== null ? internalMax : 0) +
        (externalMax !== null ? externalMax : 0);

      const totalMarks =
        item.totalMarks !== undefined && item.totalMarks !== null
          ? toFiniteNumber(item.totalMarks, computedTotal)
          : computedTotal;
      const maxMarks =
        item.maxMarks !== undefined && item.maxMarks !== null
          ? Math.max(0, toFiniteNumber(item.maxMarks, computedMax || 100))
          : computedMax || 100;

      const credits = Math.max(0, toFiniteNumber(item.credits, 0));
      const statusKey = normalizeSubjectStatus(item);
      const grade = item.grade ? String(item.grade).trim().toUpperCase() : statusKey === 'pending' ? '—' : 'P';
      const gradePoints = getGradePoint({ ...item, grade });

      return {
        id: item.id !== undefined && item.id !== null ? String(item.id) : `subj-${index}`,
        code: item.code ? String(item.code) : `SUB-${index + 1}`,
        title: item.title ? String(item.title) : String(item.code),
        facultyName: item.facultyName ? String(item.facultyName) : '',
        credits,
        internalMarks,
        internalMax,
        externalMarks,
        externalMax,
        totalMarks,
        maxMarks,
        grade,
        gradePoints,
        statusKey,
        statusLabel: item.statusLabel ? String(item.statusLabel) : getStatusLabel(statusKey),
        remarks: item.remarks ? String(item.remarks) : '',
        uploadedAt: item.uploadedAt ? String(item.uploadedAt) : '',
        raw: item,
      };
    });
}

export function computeSemesterSummary(semester) {
  const subjects = normalizeResultSubjects(semester && semester.subjects);
  let totalCredits = 0;
  let earnedCredits = 0;
  let weightedPoints = 0;
  let totalObtained = 0;
  let totalMax = 0;
  let passedCount = 0;
  let backlogCount = 0;
  let pendingCount = 0;

  for (const subject of subjects) {
    totalCredits += subject.credits;
    totalObtained += subject.totalMarks;
    totalMax += subject.maxMarks;

    if (subject.statusKey === 'pass') {
      earnedCredits += subject.credits;
      passedCount += 1;
      weightedPoints += subject.gradePoints * subject.credits;
    } else if (subject.statusKey === 'backlog' || subject.statusKey === 'absent') {
      backlogCount += 1;
    } else if (subject.statusKey === 'pending') {
      pendingCount += 1;
    }
  }

  const providedSgpa =
    semester && semester.sgpa !== undefined && semester.sgpa !== null && Number.isFinite(Number(semester.sgpa))
      ? Number(semester.sgpa)
      : null;

  const computedSgpa =
    totalCredits > 0 && pendingCount < subjects.length
      ? Number((weightedPoints / totalCredits).toFixed(2))
      : 0;

  const sgpa = providedSgpa !== null ? Number(providedSgpa.toFixed(2)) : computedSgpa;
  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(1)) : 0;

  let standing = 'Pass';
  if (pendingCount === subjects.length && subjects.length > 0) {
    standing = 'Pending';
  } else if (backlogCount > 0) {
    standing = `${backlogCount} Backlog${backlogCount > 1 ? 's' : ''}`;
  } else if (sgpa >= 8.5) {
    standing = 'Distinction';
  } else if (sgpa >= 7.5) {
    standing = 'First Class';
  } else if (sgpa >= 6.0) {
    standing = 'Second Class';
  }

  return {
    subjectCount: subjects.length,
    totalCredits,
    earnedCredits,
    totalObtained,
    totalMax,
    percentage,
    sgpa,
    passedCount,
    backlogCount,
    pendingCount,
    standing,
  };
}

export function normalizeResultSemesters(semesters) {
  if (!Array.isArray(semesters)) {
    return [];
  }

  return semesters
    .filter((item) => item && typeof item === 'object' && (item.id || item.label))
    .map((item, index) => {
      const subjects = normalizeResultSubjects(item.subjects);
      const summary = computeSemesterSummary({ ...item, subjects });
      return {
        id: item.id !== undefined && item.id !== null ? String(item.id) : `sem-${index}`,
        label: item.label ? String(item.label) : `Semester ${index + 1}`,
        shortLabel: item.shortLabel ? String(item.shortLabel) : (item.label ? String(item.label) : `Sem ${index + 1}`),
        term: item.term ? String(item.term) : '',
        examSession: item.examSession ? String(item.examSession) : '',
        publishedBy: item.publishedBy ? String(item.publishedBy) : '',
        publishedAt: item.publishedAt ? String(item.publishedAt) : '',
        verificationId: item.verificationId ? String(item.verificationId) : '',
        remarks: item.remarks ? String(item.remarks) : '',
        status: item.status ? String(item.status) : 'Published',
        subjects,
        summary,
        raw: item,
      };
    });
}

export function computeCumulativeSummary(semesters) {
  const list = Array.isArray(semesters) ? semesters : [];
  if (list.length === 0) {
    return {
      cgpa: 0,
      totalCredits: 0,
      earnedCredits: 0,
      overallPercentage: 0,
      semesterCount: 0,
      totalBacklogs: 0,
      standing: 'Awaiting Results',
    };
  }

  let totalCredits = 0;
  let earnedCredits = 0;
  let weightedSgpa = 0;
  let totalObtained = 0;
  let totalMax = 0;
  let totalBacklogs = 0;

  for (const sem of list) {
    const summary = sem.summary || computeSemesterSummary(sem);
    totalCredits += summary.totalCredits;
    earnedCredits += summary.earnedCredits;
    weightedSgpa += summary.sgpa * summary.totalCredits;
    totalObtained += summary.totalObtained;
    totalMax += summary.totalMax;
    totalBacklogs += summary.backlogCount;
  }

  const cgpa = totalCredits > 0 ? Number((weightedSgpa / totalCredits).toFixed(2)) : 0;
  const overallPercentage =
    totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(1)) : 0;

  let standing = 'Good Standing';
  if (totalBacklogs > 0) {
    standing = `${totalBacklogs} Active Backlog${totalBacklogs > 1 ? 's' : ''}`;
  } else if (cgpa >= 8.5) {
    standing = 'Distinction';
  } else if (cgpa >= 7.5) {
    standing = 'First Class';
  } else if (cgpa >= 6.0) {
    standing = 'Second Class';
  }

  return {
    cgpa,
    totalCredits,
    earnedCredits,
    overallPercentage,
    semesterCount: list.length,
    totalBacklogs,
    standing,
  };
}

export function filterAndSortSubjects(
  subjects,
  { searchQuery = '', statusFilter = 'all', sortBy = 'default' } = {}
) {
  const list = Array.isArray(subjects) ? subjects : [];
  const query = String(searchQuery || '').trim().toLowerCase();

  const filtered = list.filter((subject) => {
    if (statusFilter === 'pass' && subject.statusKey !== 'pass') {
      return false;
    }
    if (
      statusFilter === 'backlog' &&
      subject.statusKey !== 'backlog' &&
      subject.statusKey !== 'absent'
    ) {
      return false;
    }
    if (!query) {
      return true;
    }
    return (
      String(subject.code || '').toLowerCase().includes(query) ||
      String(subject.title || '').toLowerCase().includes(query) ||
      String(subject.facultyName || '').toLowerCase().includes(query)
    );
  });

  if (sortBy === 'score-desc') {
    return [...filtered].sort((a, b) => b.totalMarks - a.totalMarks);
  }
  if (sortBy === 'score-asc') {
    return [...filtered].sort((a, b) => a.totalMarks - b.totalMarks);
  }
  if (sortBy === 'credits-desc') {
    return [...filtered].sort((a, b) => b.credits - a.credits);
  }
  if (sortBy === 'code-asc') {
    return [...filtered].sort((a, b) => a.code.localeCompare(b.code));
  }
  return filtered;
}

function extractSemesterNumber(semester) {
  const candidates = [semester && semester.label, semester && semester.shortLabel, semester && semester.id];
  for (const raw of candidates) {
    if (!raw) continue;
    const match = String(raw).match(/\b(?:semester|sem)\s*[-_]?\s*(\d+)\b/i) || String(raw).match(/\b(\d+)\b/);
    if (match) {
      return Number(match[1]);
    }
  }
  return null;
}

export function computeSemesterProgression(semesters) {
  const list = Array.isArray(semesters) ? semesters.filter(Boolean) : [];
  if (list.length === 0) {
    return {
      chronological: [],
      deltasById: {},
      peakSgpa: 0,
      lowSgpa: 0,
      overallDelta: null,
      domainMin: 6,
      domainMax: 10,
      ticks: [10, 8, 6],
    };
  }

  const indexed = list.map((semester, index) => ({
    semester,
    index,
    number: extractSemesterNumber(semester),
    sgpa: toFiniteNumber(semester.summary && semester.summary.sgpa, toFiniteNumber(semester.sgpa, 0)),
  }));

  const allHaveNumbers = indexed.every((item) => item.number !== null);
  const ordered = allHaveNumbers
    ? [...indexed].sort((a, b) => a.number - b.number || a.index - b.index)
    : [...indexed].reverse();

  /** @type {Record<string, { delta: number | null, deltaTone: 'up' | 'down' | 'flat' | null }>} */
  const deltasById = {};
  const chronological = ordered.map((entry, idx) => {
    const prev = idx > 0 ? ordered[idx - 1] : null;
    const delta = prev ? Number((entry.sgpa - prev.sgpa).toFixed(2)) : null;
    let deltaTone = null;
    if (delta !== null) {
      if (delta > 0) deltaTone = 'up';
      else if (delta < 0) deltaTone = 'down';
      else deltaTone = 'flat';
    }
    const id = String(entry.semester.id);
    deltasById[id] = { delta, deltaTone };
    return {
      ...entry.semester,
      sgpa: entry.sgpa,
      delta,
      deltaTone,
    };
  });

  const sgpas = chronological.map((item) => item.sgpa);
  const peakSgpa = Math.max(...sgpas);
  const lowSgpa = Math.min(...sgpas);
  const overallDelta =
    chronological.length > 1
      ? Number((chronological[chronological.length - 1].sgpa - chronological[0].sgpa).toFixed(2))
      : null;

  let domainMax = Math.min(10, Math.ceil((peakSgpa + 0.35) * 2) / 2);
  let domainMin = Math.max(0, Math.floor((lowSgpa - 0.55) * 2) / 2);
  if (domainMax - domainMin < 2) {
    if (domainMax < 10) {
      domainMax = Math.min(10, domainMin + 2);
    }
    if (domainMax - domainMin < 2) {
      domainMin = Math.max(0, domainMax - 2);
    }
  }
  const midTick = Number(((domainMax + domainMin) / 2).toFixed(1));
  const ticks = [
    Number(domainMax.toFixed(1)),
    midTick,
    Number(domainMin.toFixed(1)),
  ];

  return {
    chronological,
    deltasById,
    peakSgpa: Number(peakSgpa.toFixed(2)),
    lowSgpa: Number(lowSgpa.toFixed(2)),
    overallDelta,
    domainMin,
    domainMax,
    ticks,
  };
}
