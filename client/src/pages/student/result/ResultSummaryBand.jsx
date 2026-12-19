import React, { useEffect, useId, useRef, useState } from 'react';

function deriveDegreeSubtitle(student, activeSemester) {
  if (student && student.degreeLabel) {
    return student.degreeLabel;
  }
  const programRaw = student && student.program ? String(student.program) : '';
  const degreeMatch = programRaw.match(/^(B\.?\s*Tech|M\.?\s*Tech|B\.?\s*E\.?|B\.?\s*Sc|M\.?\s*Sc|BCA|MCA|BBA|MBA)/i);
  const degree = degreeMatch ? degreeMatch[1].replace(/\s+/g, '') : '';
  const year = (student && student.yearLabel) || '';
  const term = (activeSemester && activeSemester.term) || '';

  const parts = [degree, year || term].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(' · ');
  }
  if (programRaw) {
    return programRaw.split('·')[0].trim();
  }
  return '';
}

function deriveCourseType(student) {
  if (student && student.courseType) {
    return String(student.courseType);
  }
  const program = String((student && student.program) || '');
  if (/\b(M\.?\s*Tech|M\.?\s*Sc|M\.?\s*E|MCA|MBA|M\.?\s*Com|M\.?\s*A)\b/i.test(program)) {
    return 'PG';
  }
  if (/\b(B\.?\s*Tech|B\.?\s*Sc|B\.?\s*E|BCA|BBA|B\.?\s*Com|B\.?\s*A)\b/i.test(program)) {
    return 'UG';
  }
  return '—';
}

function deriveBranchLabel(student) {
  if (!student) return '—';
  if (student.branch) return String(student.branch);
  if (student.department) return String(student.department);
  return '—';
}

function useAnimatedNumber(target, { delayMs = 0, enabled = true } = {}) {
  const safeTarget = Number.isFinite(Number(target)) ? Number(target) : 0;
  const [animatedValue, setAnimatedValue] = useState(0);
  const prevValueRef = useRef(0);
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldAnimate = enabled && !prefersReduced;

  useEffect(() => {
    if (!shouldAnimate) {
      prevValueRef.current = safeTarget;
      return undefined;
    }

    const fromValue = prevValueRef.current;
    const toValue = safeTarget;
    const durationMs = fromValue === 0 ? 1100 : 620;
    let rafId = null;
    let timerId = null;
    let cancelled = false;

    const runAnimation = () => {
      const startTime = performance.now();

      const step = (now) => {
        if (cancelled) return;
        const elapsed = Math.max(0, now - startTime);
        const t = Math.max(0, Math.min(1, elapsed / durationMs));
        const eased = 1 - Math.pow(1 - t, 4);
        const current = fromValue + (toValue - fromValue) * eased;
        setAnimatedValue(current);

        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          prevValueRef.current = toValue;
          setAnimatedValue(toValue);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    if (delayMs > 0 && fromValue === 0) {
      timerId = window.setTimeout(runAnimation, delayMs);
    } else {
      rafId = window.requestAnimationFrame(runAnimation);
    }

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [safeTarget, delayMs, shouldAnimate]);

  return shouldAnimate ? animatedValue : safeTarget;
}

function ScoreRing({
  value,
  max = 10,
  label,
  tone = 'lavender',
  displayText,
  delayMs = 0,
}) {
  const gradId = useId().replace(/:/g, '');
  const numeric = Number.isFinite(Number(value)) ? Number(value) : 0;
  const clamped = Math.max(0, Math.min(max, numeric));
  const hasNumericDisplay = displayText !== '—';

  const animatedValue = useAnimatedNumber(clamped, {
    delayMs,
    enabled: hasNumericDisplay,
  });

  const ratio = max > 0 ? Math.max(0, Math.min(1, animatedValue / max)) : 0;
  const liveDisplayText = hasNumericDisplay ? animatedValue.toFixed(2) : displayText;

  const size = 126;
  const strokeWidth = 8.5;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const stops =
    tone === 'emerald'
      ? { start: '#8B7AE8', end: '#4ADE80' }
      : { start: '#6D50B5', end: '#C4B5FD' };

  return (
    <div
      className={`cp-result__ring cp-result__ring--${tone}`}
      role="img"
      aria-label={`${label}: ${displayText} out of ${max}`}
    >
      <svg
        className="cp-result__ring-svg"
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stops.start} />
            <stop offset="100%" stopColor={stops.end} />
          </linearGradient>
        </defs>
        <circle
          className="cp-result__ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className="cp-result__ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="cp-result__ring-center">
        <span className="cp-result__ring-value cp-result__tabular">{liveDisplayText}</span>
        <span className="cp-result__ring-label">{label}</span>
      </div>
    </div>
  );
}

export default function ResultSummaryBand({
  student = null,
  activeSemester = null,
  cumulative = null,
}) {
  const semSummary = activeSemester ? activeSemester.summary : null;
  const cgpaNumeric =
    student && typeof student.cgpa === 'number' && Number.isFinite(student.cgpa)
      ? student.cgpa
      : cumulative
      ? cumulative.cgpa
      : 0;
  const sgpaNumeric = semSummary ? semSummary.sgpa : 0;

  const cgpaDisplay = cumulative || (student && Number.isFinite(student.cgpa))
    ? cgpaNumeric.toFixed(2)
    : '—';
  const sgpaDisplay = semSummary ? sgpaNumeric.toFixed(2) : '—';

  const hasPercentage = Boolean(semSummary && semSummary.totalMax > 0);
  const animatedPercentage = useAnimatedNumber(hasPercentage ? semSummary.percentage : 0, {
    delayMs: 220,
    enabled: hasPercentage,
  });
  const percentageDisplay = hasPercentage ? `${animatedPercentage.toFixed(1)}%` : '—%';

  const subjectCount = semSummary ? semSummary.subjectCount : 0;
  const totalMax = semSummary ? semSummary.totalMax : 0;
  const totalObtained = semSummary ? semSummary.totalObtained : 0;
  const earnedCredits = semSummary ? semSummary.earnedCredits : 0;
  const totalCredits = semSummary ? semSummary.totalCredits : 0;

  const animatedSubjects = useAnimatedNumber(subjectCount, { delayMs: 80 });
  const animatedMax = useAnimatedNumber(totalMax, { delayMs: 120 });
  const animatedObtained = useAnimatedNumber(totalObtained, { delayMs: 170 });
  const animatedCredits = useAnimatedNumber(earnedCredits, { delayMs: 220 });

  const degreeSubtitle = deriveDegreeSubtitle(student, activeSemester);
  const branchLabel = deriveBranchLabel(student);
  const courseType = deriveCourseType(student);
  const totalSemesters = cumulative ? cumulative.semesterCount : 0;
  const hasBacklogs = cumulative && cumulative.totalBacklogs > 0;

  return (
    <section
      className="cp-result__overview"
      aria-label="Current semester academic overview"
    >
      <div className="cp-result__overview-main">
        <div className="cp-result__overview-left">
          <span className="cp-result__eyebrow">Current Semester</span>
          <div className="cp-result__sem-title-row">
            <h2 className="cp-result__sem-title">
              {activeSemester ? activeSemester.label : 'No Semester'}
            </h2>
            {degreeSubtitle ? (
              <span className="cp-result__sem-degree">— {degreeSubtitle}</span>
            ) : null}
          </div>

          <dl className="cp-result__info-grid">
            <div className="cp-result__info-item">
              <dt className="cp-result__eyebrow">Branch</dt>
              <dd className="cp-result__info-value">{branchLabel}</dd>
            </div>
            <div className="cp-result__info-item">
              <dt className="cp-result__eyebrow">Course Type</dt>
              <dd className="cp-result__info-value">{courseType}</dd>
            </div>
            <div className="cp-result__info-item">
              <dt className="cp-result__eyebrow">Overall CGPA</dt>
              <dd
                className={`cp-result__info-value cp-result__tabular ${
                  hasBacklogs ? 'cp-result__tone--warning' : 'cp-result__tone--success'
                }`}
              >
                {cgpaDisplay}
              </dd>
            </div>
            <div className="cp-result__info-item">
              <dt className="cp-result__eyebrow">Total Semesters</dt>
              <dd className="cp-result__info-value cp-result__tabular">
                {totalSemesters}
              </dd>
            </div>
          </dl>
        </div>

        <div className="cp-result__overview-gauges">
          <ScoreRing
            value={sgpaNumeric}
            max={10}
            label="SGPA"
            tone="lavender"
            displayText={sgpaDisplay}
            delayMs={40}
          />
          <ScoreRing
            value={cgpaNumeric}
            max={10}
            label="CGPA"
            tone="emerald"
            displayText={cgpaDisplay}
            delayMs={160}
          />
          <div className="cp-result__percentage-block">
            <span className="cp-result__eyebrow">Percentage</span>
            <p className="cp-result__percentage-value cp-result__tabular">
              {percentageDisplay}
            </p>
          </div>
        </div>
      </div>

      <dl className="cp-result__stats-strip" aria-label="Semester score summary">
        <div className="cp-result__stat-cell">
          <dt className="cp-result__eyebrow">Subjects</dt>
          <dd className="cp-result__stat-val cp-result__tabular">
            {Math.round(animatedSubjects)}
          </dd>
        </div>
        <div className="cp-result__stat-cell">
          <dt className="cp-result__eyebrow">Max Marks</dt>
          <dd className="cp-result__stat-val cp-result__tabular">
            {Math.round(animatedMax)}
          </dd>
        </div>
        <div className="cp-result__stat-cell">
          <dt className="cp-result__eyebrow">Obtained</dt>
          <dd className="cp-result__stat-val cp-result__tabular">
            {animatedObtained.toFixed(2)}
          </dd>
        </div>
        <div className="cp-result__stat-cell">
          <dt className="cp-result__eyebrow">Credits</dt>
          <dd className="cp-result__stat-val cp-result__tabular">
            {Math.round(animatedCredits)}
            {totalCredits > 0 && earnedCredits !== totalCredits ? (
              <span className="cp-result__stat-denom"> / {totalCredits}</span>
            ) : null}
          </dd>
        </div>
      </dl>
    </section>
  );
}
