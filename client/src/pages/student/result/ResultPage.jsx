import React, { useMemo, useState } from 'react';
import ResultSummaryBand from './ResultSummaryBand.jsx';
import SemesterTrendSection from './SemesterTrendSection.jsx';
import MarksTableSection from './MarksTableSection.jsx';
import {
  computeCumulativeSummary,
  normalizeResultSemesters,
} from './resultUtils.js';
import './result.css';

function DownloadIcon() {
  return (
    <svg
      className="cp-result__btn-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 3.5v9.2" />
      <path d="m6.5 9.6 3.5 3.5 3.5-3.5" />
      <path d="M3.5 14.2v1.6a1.4 1.4 0 0 0 1.4 1.4h10.2a1.4 1.4 0 0 0 1.4-1.4v-1.6" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg
      className="cp-result__btn-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 7.2V3.8h8v3.4" />
      <path d="M5.5 13.4H4a1.5 1.5 0 0 1-1.5-1.5V8.8A1.6 1.6 0 0 1 4.1 7.2h11.8a1.6 1.6 0 0 1 1.6 1.6v3.1a1.5 1.5 0 0 1-1.5 1.5h-1.5" />
      <rect x="6" y="11.4" width="8" height="5.2" rx="1" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      className="cp-result__footer-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 2.8 11.7 8.3 17.2 10l-5.5 1.7L10 17.2l-1.7-5.5L2.8 10l5.5-1.7Z" />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg
      className="cp-result__btn-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.5 5 7.5 10l5 5" />
    </svg>
  );
}

function ResultLoadingSkeleton() {
  return (
    <div
      className="cp-result__layout"
      role="status"
      aria-live="polite"
      aria-label="Loading academic results"
    >
      <div className="cp-result__skeleton-overview">
        <div className="cp-result__skeleton-stack">
          <div className="cp-result__skeleton-line cp-result__skeleton-line--sm" />
          <div className="cp-result__skeleton-line cp-result__skeleton-line--md" />
          <div className="cp-result__skeleton-line cp-result__skeleton-line--lg" />
        </div>
        <div className="cp-result__skeleton-rings">
          <div className="cp-result__skeleton-ring" />
          <div className="cp-result__skeleton-ring" />
        </div>
      </div>
      <div className="cp-result__skeleton-block cp-result__skeleton-block--sm" />
      <div className="cp-result__skeleton-block cp-result__skeleton-block--lg" />
    </div>
  );
}

export default function ResultPage({
  header = null,
  student = null,
  semesters = [],
  initialSemesterId = '',
  isLoading = false,
  error = null,
  onRetry,
  onBackToHome,
  onSelectSemester,
  onPrintMarksheet,
  onDownloadMarksheet,
  onRequestReview,
  searchQuery = '',
  onSearchQueryChange,
  className = '',
}) {
  const normalizedSemesters = useMemo(
    () => normalizeResultSemesters(semesters),
    [semesters]
  );

  const cumulative = useMemo(
    () => computeCumulativeSummary(normalizedSemesters),
    [normalizedSemesters]
  );

  const [storedActiveSemesterId, setStoredActiveSemesterId] = useState(() => {
    if (
      initialSemesterId &&
      normalizedSemesters.some((item) => item.id === initialSemesterId)
    ) {
      return initialSemesterId;
    }
    return normalizedSemesters.length > 0 ? normalizedSemesters[0].id : '';
  });

  const activeSemesterId = normalizedSemesters.some(
    (item) => item.id === storedActiveSemesterId
  )
    ? storedActiveSemesterId
    : initialSemesterId &&
        normalizedSemesters.some((item) => item.id === initialSemesterId)
      ? initialSemesterId
      : normalizedSemesters[0]?.id || '';

  const activeSemester = useMemo(
    () =>
      normalizedSemesters.find((item) => item.id === activeSemesterId) ||
      normalizedSemesters[0] ||
      null,
    [normalizedSemesters, activeSemesterId]
  );

  const handleSelectSemester = (semesterId) => {
    setStoredActiveSemesterId(semesterId);
    if (typeof onSelectSemester === 'function') {
      const found = normalizedSemesters.find((s) => s.id === semesterId);
      onSelectSemester(found ? found.raw : semesterId);
    }
  };

  const handleDownload = () => {
    if (typeof onDownloadMarksheet === 'function' && activeSemester) {
      onDownloadMarksheet(activeSemester.raw, student);
    }
  };

  const handlePrint = () => {
    if (typeof onPrintMarksheet === 'function' && activeSemester) {
      onPrintMarksheet(activeSemester.raw, student);
      return;
    }
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const rootClassName = className ? `cp-result ${className}` : 'cp-result';
  const hasResults = normalizedSemesters.length > 0;
  const activeStatus = (activeSemester && activeSemester.status) || 'Published';
  const statusTone =
    /pending|draft|withheld/i.test(activeStatus) ? 'warning' : 'success';

  const verificationMetaLine = activeSemester
    ? [
        activeSemester.publishedBy ? `Published by ${activeSemester.publishedBy}` : '',
        activeSemester.publishedAt || '',
        activeSemester.verificationId ? `ID: ${activeSemester.verificationId}` : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <div className={rootClassName}>
      <div className="cp-result__inner">
        <header className="cp-result__hero">
          <div className="cp-result__hero-top">
            <div className="cp-result__hero-title-group">
              {typeof onBackToHome === 'function' ? (
                <button
                  type="button"
                  className="cp-result__back-link"
                  onClick={onBackToHome}
                >
                  <ArrowLeftIcon />
                  <span>Back to Dashboard</span>
                </button>
              ) : null}

              <span className="cp-result__eyebrow cp-result__hero-eyebrow">
                {(header && header.eyebrow) || 'Student Performance Portal'}
              </span>

              <h1 className="cp-result__page-title">
                {(header && header.title) || 'Academic Results'}
              </h1>
            </div>

            {student && student.name ? (
              <div className="cp-result__student-tag">
                <span className="cp-result__student-tag-name">{student.name}</span>
                {student.rollNumber ? (
                  <span className="cp-result__student-tag-roll cp-result__mono">
                    {student.rollNumber}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="cp-result__hero-subrow">
            <p className="cp-result__page-subtitle">
              {(header && header.subtitle) ||
                (isLoading
                  ? 'Fetching published marksheets from database...'
                  : 'Semester-wise academic overview and subject performance')}
            </p>

            {hasResults ? (
              <span
                className={`cp-result__pub-status cp-result__tone--${statusTone}`}
                aria-label={`Result status: ${activeStatus}`}
              >
                <span className="cp-result__pub-dot" aria-hidden="true" />
                <span>{activeStatus.toUpperCase()}</span>
              </span>
            ) : null}
          </div>

          {hasResults ? (
            <div
              className="cp-result__sem-pills"
              role="tablist"
              aria-label="Select semester results"
            >
              {normalizedSemesters.map((semester) => {
                const isActive = semester.id === activeSemesterId;
                return (
                  <button
                    key={semester.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`cp-result__sem-pill${
                      isActive ? ' cp-result__sem-pill--active' : ''
                    }`}
                    onClick={() => handleSelectSemester(semester.id)}
                  >
                    {semester.shortLabel.toUpperCase()}
                  </button>
                );
              })}
            </div>
          ) : null}
        </header>

        {isLoading && !hasResults ? (
          <ResultLoadingSkeleton />
        ) : error && !hasResults ? (
          <section className="cp-result__state-panel" role="alert">
            <h2 className="cp-result__state-title">Unable to load results</h2>
            <p className="cp-result__state-message">{error}</p>
            {typeof onRetry === 'function' ? (
              <button
                type="button"
                className="cp-result__primary-btn"
                onClick={onRetry}
              >
                Retry Connection
              </button>
            ) : null}
          </section>
        ) : !hasResults ? (
          <section className="cp-result__state-panel">
            <h2 className="cp-result__state-title">No results published yet</h2>
            <p className="cp-result__state-message">
              Once faculty uploads and publishes semester marks, your SGPA, CGPA, and subject-wise breakdown will appear here automatically.
            </p>
            {typeof onRetry === 'function' ? (
              <button
                type="button"
                className="cp-result__primary-btn"
                onClick={onRetry}
              >
                Check for Updates
              </button>
            ) : null}
          </section>
        ) : (
          <div className="cp-result__layout">
            {error ? (
              <div className="cp-result__inline-alert" role="alert">
                <span>{error}</span>
                {typeof onRetry === 'function' ? (
                  <button
                    type="button"
                    className="cp-result__text-action"
                    onClick={onRetry}
                  >
                    Refresh
                  </button>
                ) : null}
              </div>
            ) : null}

            <ResultSummaryBand
              student={student}
              activeSemester={activeSemester}
              cumulative={cumulative}
            />

            <MarksTableSection
              semester={activeSemester}
              cumulative={cumulative}
              onRequestReview={onRequestReview}
              searchQuery={searchQuery}
              onSearchQueryChange={onSearchQueryChange}
            />

            {normalizedSemesters.length > 1 ? (
              <SemesterTrendSection
                semesters={normalizedSemesters}
                activeSemesterId={activeSemester ? activeSemester.id : ''}
                onSelectSemester={handleSelectSemester}
              />
            ) : null}

            {activeSemester ? (
              <footer
                className="cp-result__footer"
                aria-label="Result verification and export actions"
              >
                <div className="cp-result__footer-copy">
                  <div className="cp-result__footer-heading">
                    <SparkleIcon />
                    <span>
                      {(header && header.footerHeading) ||
                        'Result Generated for Student Preview'}
                    </span>
                  </div>
                  <p className="cp-result__footer-desc">
                    {activeSemester.remarks ||
                      'Official marksheets may vary after consolidated university verification. Contact the Academic Registrar for grade moderation queries.'}
                  </p>
                  {verificationMetaLine ? (
                    <p className="cp-result__footer-meta cp-result__tabular">
                      {verificationMetaLine}
                    </p>
                  ) : null}
                </div>

                <div className="cp-result__footer-actions">
                  <button
                    type="button"
                    className="cp-result__ghost-btn"
                    onClick={handlePrint}
                  >
                    <PrintIcon />
                    <span>Print Marksheet</span>
                  </button>
                  {typeof onDownloadMarksheet === 'function' ? (
                    <button
                      type="button"
                      className="cp-result__primary-btn cp-result__download-btn"
                      onClick={handleDownload}
                    >
                      <DownloadIcon />
                      <span>Download Marksheet</span>
                    </button>
                  ) : null}
                </div>
              </footer>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
