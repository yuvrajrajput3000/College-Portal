import React, { useMemo, useId } from 'react';
import { computeSemesterProgression } from './resultUtils';

function TrendIcon() {
  return (
    <svg
      className="cp-result__section-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.2 14.5 7.8 9.8l3.2 3.1 5.8-6.4" />
      <path d="M13.5 6.5h3.3v3.3" />
    </svg>
  );
}

function formatDelta(delta) {
  if (delta === null || delta === undefined) return 'Baseline';
  if (delta > 0) return `+${delta.toFixed(2)}`;
  if (delta < 0) return delta.toFixed(2);
  return '0.00';
}

function buildSmoothCurvePaths(points, baseLineY) {
  if (!points || points.length === 0) {
    return { linePath: '', areaPath: '' };
  }
  if (points.length === 1) {
    return { linePath: '', areaPath: '' };
  }

  let linePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpX = Number(((prev.x + curr.x) / 2).toFixed(2));
    linePath += ` C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x} ${baseLineY} L ${points[0].x} ${baseLineY} Z`;

  return { linePath, areaPath };
}

export default function SemesterTrendSection({
  semesters = [],
  activeSemesterId = '',
  onSelectSemester,
}) {
  const gradientId = useId().replace(/:/g, '');

  const progression = useMemo(
    () => computeSemesterProgression(semesters),
    [semesters]
  );

  if (!Array.isArray(semesters) || semesters.length === 0) {
    return null;
  }

  const {
    chronological,
    deltasById,
    peakSgpa,
    overallDelta,
    domainMin,
    domainMax,
    ticks,
  } = progression;

  const span = Math.max(0.5, domainMax - domainMin);
  const topPad = 14;
  const bottomPad = 10;
  const usableHeight = 100 - topPad - bottomPad;
  const baseLineY = 100 - bottomPad;

  const toYPct = (value) => {
    const clamped = Math.max(domainMin, Math.min(domainMax, value));
    const ratio = (clamped - domainMin) / span;
    return Number((topPad + (1 - ratio) * usableHeight).toFixed(2));
  };

  const count = chronological.length;
  const xPad = count === 1 ? 50 : count === 2 ? 24 : count <= 4 ? 14 : 7;

  const points = chronological.map((semester, index) => {
    const x =
      count === 1
        ? 50
        : Number((xPad + (index / (count - 1)) * (100 - xPad * 2)).toFixed(2));
    const y = toYPct(semester.sgpa);
    return {
      ...semester,
      x,
      y,
      isActive: semester.id === activeSemesterId,
    };
  });

  const activePoint = points.find((pt) => pt.isActive) || points[points.length - 1];
  const { linePath, areaPath } = buildSmoothCurvePaths(points, baseLineY);

  const overallTone =
    overallDelta === null
      ? 'flat'
      : overallDelta > 0
      ? 'up'
      : overallDelta < 0
      ? 'down'
      : 'flat';

  const handleSelect = (id) => {
    if (typeof onSelectSemester === 'function') {
      onSelectSemester(id);
    }
  };

  return (
    <section
      className="cp-result__section"
      aria-labelledby="cp-result-semesters-heading"
    >
      <div className="cp-result__section-header">
        <div className="cp-result__section-heading">
          <TrendIcon />
          <h2 id="cp-result-semesters-heading" className="cp-result__section-title">
            Semester Results &amp; SGPA Progression
          </h2>
        </div>
        <span className="cp-result__section-meta cp-result__tabular">
          {semesters.length} published
        </span>
      </div>

      <div className="cp-result__band cp-result__semester-band">
        <div
          className="cp-result__semester-list"
          role="tablist"
          aria-label="Select semester marksheet"
        >
          {semesters.map((semester) => {
            const isActive = semester.id === activeSemesterId;
            const deltaInfo = deltasById[String(semester.id)] || {
              delta: null,
              deltaTone: null,
            };
            const subjectCount = semester.summary.subjectCount;
            const metaLine = [
              semester.term,
              semester.examSession,
              subjectCount > 0
                ? `${subjectCount}\u00A0${subjectCount === 1 ? 'subject' : 'subjects'}`
                : '',
            ]
              .filter(Boolean)
              .join(' · ');

            return (
              <button
                key={semester.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`cp-result__semester-row${
                  isActive ? ' cp-result__semester-row--active' : ''
                }`}
                onClick={() => handleSelect(semester.id)}
              >
                <span className="cp-result__semester-row-main">
                  <span className="cp-result__semester-row-title">
                    {semester.label}
                  </span>
                  <span className="cp-result__semester-row-meta">
                    {metaLine || `${subjectCount} subjects`}
                  </span>
                </span>

                <span className="cp-result__semester-row-score">
                  <span className="cp-result__semester-row-sgpa cp-result__tabular">
                    {semester.summary.sgpa.toFixed(2)}
                  </span>
                  <span className="cp-result__semester-row-sub cp-result__tabular">
                    <span
                      className={`cp-result__delta cp-result__delta--${
                        deltaInfo.deltaTone || 'flat'
                      }`}
                    >
                      {formatDelta(deltaInfo.delta)}
                    </span>
                    {semester.summary.totalMax > 0 ? (
                      <>
                        <span className="cp-result__semester-sep" aria-hidden="true">
                          ·
                        </span>
                        <span>{semester.summary.percentage.toFixed(1)}%</span>
                      </>
                    ) : null}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="cp-result__curve-panel"
          aria-label="SGPA trajectory chart across semesters"
        >
          <div className="cp-result__curve-head">
            <span className="cp-result__curve-title">SGPA Trajectory</span>
            <div className="cp-result__curve-stats cp-result__tabular">
              <span className="cp-result__curve-stat">
                Peak <strong className="cp-result__mono">{peakSgpa.toFixed(2)}</strong>
              </span>
              {overallDelta !== null ? (
                <span className="cp-result__curve-stat">
                  Net{' '}
                  <strong
                    className={`cp-result__mono cp-result__delta cp-result__delta--${overallTone}`}
                  >
                    {formatDelta(overallDelta)}
                  </strong>
                </span>
              ) : null}
            </div>
          </div>

          <div className="cp-result__curve-stage">
            <div className="cp-result__curve-yaxis" aria-hidden="true">
              {ticks.map((tick) => (
                <span
                  key={tick}
                  className="cp-result__curve-ytick cp-result__mono"
                  style={{ top: `${toYPct(tick)}%` }}
                >
                  {tick.toFixed(1)}
                </span>
              ))}
            </div>

            <div className="cp-result__curve-plot-col">
              <div className="cp-result__curve-canvas">
                {ticks.map((tick, index) => (
                  <span
                    key={tick}
                    className={`cp-result__curve-gridline${
                      index === ticks.length - 1
                        ? ' cp-result__curve-gridline--base'
                        : ''
                    }`}
                    style={{ top: `${toYPct(tick)}%` }}
                    aria-hidden="true"
                  />
                ))}

                {activePoint ? (
                  <span
                    className="cp-result__curve-guide"
                    style={{
                      left: `${activePoint.x}%`,
                      top: `${activePoint.y}%`,
                      height: `${Math.max(0, baseLineY - activePoint.y)}%`,
                    }}
                    aria-hidden="true"
                  />
                ) : null}

                {linePath ? (
                  <svg
                    className="cp-result__curve-svg"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#9B82E0" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#9B82E0" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d={areaPath}
                      fill={`url(#${gradientId})`}
                      className="cp-result__curve-area"
                    />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#B8A4F2"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength="1"
                      vectorEffect="non-scaling-stroke"
                      className="cp-result__curve-line"
                    />
                  </svg>
                ) : null}

                {points.map((pt, idx) => (
                  <button
                    key={pt.id}
                    type="button"
                    className={`cp-result__curve-node${
                      pt.isActive ? ' cp-result__curve-node--active' : ''
                    }`}
                    style={{
                      left: `${pt.x}%`,
                      top: `${pt.y}%`,
                      animationDelay: `${180 + idx * 140}ms`,
                    }}
                    aria-label={`${pt.label}, SGPA ${pt.sgpa.toFixed(2)}${
                      pt.delta !== null ? `, change ${formatDelta(pt.delta)}` : ''
                    }`}
                    aria-pressed={pt.isActive}
                    onClick={() => handleSelect(pt.id)}
                  >
                    <span className="cp-result__curve-node-label cp-result__mono">
                      {pt.sgpa.toFixed(2)}
                    </span>
                    <span className="cp-result__curve-node-dot" aria-hidden="true" />
                  </button>
                ))}
              </div>

              <div className="cp-result__curve-xaxis">
                {points.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    className={`cp-result__curve-xtick${
                      pt.isActive ? ' cp-result__curve-xtick--active' : ''
                    }`}
                    style={{ left: `${pt.x}%` }}
                    onClick={() => handleSelect(pt.id)}
                  >
                    {pt.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
