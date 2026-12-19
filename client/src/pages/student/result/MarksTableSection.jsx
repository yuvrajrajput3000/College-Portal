import React, { useEffect, useMemo, useRef, useState } from 'react';
import { filterAndSortSubjects, getGradeTone } from './resultUtils.js';

const SORT_OPTIONS = [
  { value: 'default', label: 'Default order' },
  { value: 'score-desc', label: 'Marks: High to low' },
  { value: 'score-asc', label: 'Marks: Low to high' },
  { value: 'credits-desc', label: 'Credits: High to low' },
  { value: 'code-asc', label: 'Code (A–Z)' },
];

function CheckIcon() {
  return (
    <svg
      className="cp-result__dropdown-check"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3.5 8.2 3 3 6-6.2" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg
      className="cp-result__section-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 5.4c-1.8-1.3-4.1-1.7-6.7-1.4v11.1c2.6-.3 4.9.1 6.7 1.4 1.8-1.3 4.1-1.7 6.7-1.4V4c-2.6-.3-4.9.1-6.7 1.4Z" />
      <path d="M10 5.4v11.1" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      className="cp-result__search-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9.2" cy="9.2" r="5.5" />
      <path d="m13.3 13.3 3.4 3.4" />
    </svg>
  );
}

function StatusGlyph({ statusKey }) {
  if (statusKey === 'pass') {
    return (
      <svg className="cp-result__status-glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="8" r="6" />
        <path d="m5.5 8.1 1.7 1.7 3.4-3.6" />
      </svg>
    );
  }
  if (statusKey === 'pending') {
    return (
      <svg className="cp-result__status-glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 5v3.2l2 1.4" />
      </svg>
    );
  }
  return (
    <svg className="cp-result__status-glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5.1v3.2" />
      <circle cx="8" cy="10.9" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ChevronIcon({ expanded = false }) {
  return (
    <svg
      className={`cp-result__row-chevron${expanded ? ' cp-result__row-chevron--open' : ''}`}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 8 4 4 4-4" />
    </svg>
  );
}

export default function MarksTableSection({
  semester = null,
  cumulative = null,
  onRequestReview,
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
}) {
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const searchQuery = controlledSearchQuery ?? localSearchQuery;
  const setSearchQuery = onSearchQueryChange ?? setLocalSearchQuery;
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const sortRef = useRef(null);

  useEffect(() => {
    if (!isSortOpen) return undefined;

    const handlePointerDown = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setIsSortOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsSortOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSortOpen]);

  const activeSortLabel =
    (SORT_OPTIONS.find((opt) => opt.value === sortBy) || SORT_OPTIONS[0]).label;

  const subjects = useMemo(
    () => (semester && Array.isArray(semester.subjects) ? semester.subjects : []),
    [semester]
  );

  const visibleSubjects = useMemo(
    () => filterAndSortSubjects(subjects, { searchQuery, statusFilter, sortBy }),
    [subjects, searchQuery, statusFilter, sortBy]
  );

  const backlogCount = semester ? semester.summary.backlogCount : 0;
  const sgpaDisplay = semester ? semester.summary.sgpa.toFixed(2) : '—';
  const cgpaDisplay = cumulative ? cumulative.cgpa.toFixed(2) : sgpaDisplay;

  const toggleExpand = (subjectId) => {
    setExpandedId((prev) => (prev === subjectId ? null : subjectId));
  };

  return (
    <section
      className="cp-result__breakdown"
      aria-labelledby="cp-result-marks-heading"
    >
      <div className="cp-result__breakdown-head">
        <div className="cp-result__section-heading">
          <BookIcon />
          <h2 id="cp-result-marks-heading" className="cp-result__section-title">
            Subject-Wise Breakdown
          </h2>
        </div>

        <div className="cp-result__breakdown-controls">
          {backlogCount > 0 ? (
            <div className="cp-result__filter-group" role="group" aria-label="Filter by status">
              {[
                { id: 'all', label: 'All' },
                { id: 'pass', label: 'Pass' },
                { id: 'backlog', label: `Fail (${backlogCount})` },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={statusFilter === option.id}
                  className={`cp-result__filter-btn${
                    statusFilter === option.id ? ' cp-result__filter-btn--active' : ''
                  }`}
                  onClick={() => setStatusFilter(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="cp-result__search-wrap">
            <SearchIcon />
            <input
              type="search"
              className="cp-result__search-input"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search subject or code..."
              aria-label="Search subjects"
            />
          </div>

          <div className="cp-result__dropdown" ref={sortRef}>
            <button
              type="button"
              className={`cp-result__sort-trigger${
                isSortOpen ? ' cp-result__sort-trigger--open' : ''
              }`}
              aria-haspopup="listbox"
              aria-expanded={isSortOpen}
              aria-label={`Sort subjects: ${activeSortLabel}`}
              onClick={() => setIsSortOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  const currentIdx = SORT_OPTIONS.findIndex(
                    (opt) => opt.value === sortBy
                  );
                  const step = event.key === 'ArrowDown' ? 1 : -1;
                  const nextIdx =
                    (currentIdx + step + SORT_OPTIONS.length) % SORT_OPTIONS.length;
                  setSortBy(SORT_OPTIONS[nextIdx].value);
                }
              }}
            >
              <span>{activeSortLabel}</span>
              <ChevronIcon expanded={isSortOpen} />
            </button>

            {isSortOpen ? (
              <ul
                className="cp-result__sort-menu"
                role="listbox"
                aria-label="Sort subjects"
              >
                {SORT_OPTIONS.map((option) => {
                  const isSelected = option.value === sortBy;
                  return (
                    <li key={option.value} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        className={`cp-result__sort-option${
                          isSelected ? ' cp-result__sort-option--active' : ''
                        }`}
                        onClick={() => {
                          setSortBy(option.value);
                          setIsSortOpen(false);
                        }}
                      >
                        <span>{option.label}</span>
                        {isSelected ? <CheckIcon /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      {visibleSubjects.length === 0 ? (
        <div className="cp-result__empty-inline">
          <p className="cp-result__empty-inline-title">No matching subjects</p>
          <p className="cp-result__empty-inline-copy">
            Try clearing your search or switching the status filter.
          </p>
        </div>
      ) : (
        <div className="cp-result__table-shell">
          <div className="cp-result__table-head" aria-hidden="true">
            <span>#</span>
            <span>Code</span>
            <span>Subject Name</span>
            <span className="cp-result__align-right">Max</span>
            <span className="cp-result__align-right">Obtained</span>
            <span className="cp-result__align-center">Grade</span>
            <span className="cp-result__align-left">Status</span>
          </div>

          <ul
            key={semester ? semester.id : 'subjects'}
            className="cp-result__rows"
          >
            {visibleSubjects.map((subject, idx) => {
              const isExpanded = expandedId === subject.id;
              const gradeTone = getGradeTone(subject.grade, subject.statusKey);
              const rowIndex = String(idx + 1).padStart(2, '0');
              const statusTone =
                subject.statusKey === 'pass'
                  ? 'success'
                  : subject.statusKey === 'pending'
                  ? 'warning'
                  : 'danger';

              const statusText =
                subject.statusKey === 'backlog'
                  ? 'FAIL'
                  : subject.statusLabel.toUpperCase();

              const totalRatio =
                subject.maxMarks > 0
                  ? Math.max(0, Math.min(100, Math.round((subject.totalMarks / subject.maxMarks) * 100)))
                  : 0;
              const internalRatio =
                subject.internalMax && subject.internalMarks !== null
                  ? Math.max(0, Math.min(100, Math.round((subject.internalMarks / subject.internalMax) * 100)))
                  : null;
              const externalRatio =
                subject.externalMax && subject.externalMarks !== null
                  ? Math.max(0, Math.min(100, Math.round((subject.externalMarks / subject.externalMax) * 100)))
                  : null;

              return (
                <li
                  key={subject.id}
                  className={`cp-result__row-item${
                    isExpanded ? ' cp-result__row-item--expanded' : ''
                  }`}
                  style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
                >
                  <button
                    type="button"
                    className="cp-result__row-btn"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(subject.id)}
                  >
                    <span className="cp-result__cell-idx cp-result__mono">
                      {rowIndex}
                    </span>

                    <span className="cp-result__cell-code cp-result__mono">
                      {subject.code}
                    </span>

                    <span className="cp-result__cell-subject">
                      <span className="cp-result__subject-title">{subject.title}</span>
                    </span>

                    <span
                      className="cp-result__cell-num cp-result__tabular"
                      data-label="Max"
                    >
                      {subject.maxMarks}
                    </span>

                    <span
                      className="cp-result__cell-obtained cp-result__tabular"
                      data-label="Obtained"
                    >
                      {subject.totalMarks.toFixed(2)}
                    </span>

                    <span className="cp-result__cell-grade" data-label="Grade">
                      <span className={`cp-result__grade-chip cp-result__grade-chip--${gradeTone}`}>
                        {subject.grade}
                      </span>
                    </span>

                    <span className="cp-result__cell-status" data-label="Status">
                      <span className={`cp-result__status-flag cp-result__tone--${statusTone}`}>
                        <StatusGlyph statusKey={subject.statusKey} />
                        <span>{statusText}</span>
                      </span>
                      <ChevronIcon expanded={isExpanded} />
                    </span>
                  </button>

                  {isExpanded ? (
                    <div className="cp-result__row-detail">
                      <div className="cp-result__detail-bars">
                        {internalRatio !== null ? (
                          <div className="cp-result__bar-item">
                            <div className="cp-result__bar-label-row">
                              <span>Internal Assessment</span>
                              <span className="cp-result__tabular">
                                {subject.internalMarks} / {subject.internalMax} ({internalRatio}%)
                              </span>
                            </div>
                            <div className="cp-result__bar-track">
                              <div
                                className="cp-result__bar-fill"
                                style={{ width: `${internalRatio}%` }}
                              />
                            </div>
                          </div>
                        ) : null}

                        {externalRatio !== null ? (
                          <div className="cp-result__bar-item">
                            <div className="cp-result__bar-label-row">
                              <span>End-Semester Exam</span>
                              <span className="cp-result__tabular">
                                {subject.externalMarks} / {subject.externalMax} ({externalRatio}%)
                              </span>
                            </div>
                            <div className="cp-result__bar-track">
                              <div
                                className="cp-result__bar-fill"
                                style={{ width: `${externalRatio}%` }}
                              />
                            </div>
                          </div>
                        ) : null}

                        <div className="cp-result__bar-item">
                          <div className="cp-result__bar-label-row">
                            <span>Credits &amp; Grade Points</span>
                            <span className="cp-result__tabular">
                              {subject.credits} cr · {subject.gradePoints} GP · {totalRatio}%
                            </span>
                          </div>
                          <div className="cp-result__bar-track">
                            <div
                              className={`cp-result__bar-fill cp-result__bar-fill--${gradeTone}`}
                              style={{ width: `${totalRatio}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="cp-result__detail-meta">
                        <div className="cp-result__detail-note-group">
                          <p className="cp-result__detail-caption">Faculty Remarks</p>
                          <p className="cp-result__detail-text">
                            {subject.remarks || 'No additional remarks uploaded for this subject.'}
                          </p>
                          {subject.uploadedAt || subject.facultyName ? (
                            <p className="cp-result__detail-upload">
                              Uploaded
                              {subject.facultyName ? ` by ${subject.facultyName}` : ''}
                              {subject.uploadedAt ? ` on ${subject.uploadedAt}` : ''}
                            </p>
                          ) : null}
                        </div>

                        {typeof onRequestReview === 'function' ? (
                          <button
                            type="button"
                            className="cp-result__text-action"
                            onClick={() => onRequestReview(subject.raw, semester)}
                          >
                            Request re-evaluation
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div className="cp-result__table-footer">
            <span className="cp-result__table-count">
              Showing <strong>{visibleSubjects.length}</strong> of {subjects.length}{' '}
              {subjects.length === 1 ? 'subject' : 'subjects'}
            </span>
            <div className="cp-result__table-totals cp-result__tabular">
              <span>
                SGPA: <strong>{sgpaDisplay}</strong>
              </span>
              <span className="cp-result__table-sep" aria-hidden="true">|</span>
              <span>
                CGPA:{' '}
                <strong className="cp-result__tone--success">{cgpaDisplay}</strong>
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
