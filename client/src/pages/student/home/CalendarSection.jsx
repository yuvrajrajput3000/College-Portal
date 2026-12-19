import React from 'react';
import {
  WEEKDAY_LABELS,
  formatMonthLabel,
  getMonthCalendarCells,
} from './calendarUtils.js';

function CalendarIcon() {
  return (
    <svg
      className="cp-home__section-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4.2" width="14" height="12.6" rx="2.2" />
      <path d="M3 8.2h14" />
      <path d="M6.8 2.8v2.6" />
      <path d="M13.2 2.8v2.6" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      className="cp-home__nav-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12.2 5.5-4.5 4.5 4.5 4.5" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="cp-home__nav-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m7.8 5.5 4.5 4.5-4.5 4.5" />
    </svg>
  );
}

export default function CalendarSection({
  year,
  monthIndex,
  transitionDirection = 'none',
  selectedDateKey,
  eventsByDate = {},
  onPrevMonth,
  onNextMonth,
  onSelectDate,
}) {
  const cells = getMonthCalendarCells(year, monthIndex);
  const monthLabel = formatMonthLabel(year, monthIndex);
  const selectedEvents = selectedDateKey ? eventsByDate[selectedDateKey] || [] : [];
  const monthKey = `${year}-${monthIndex}`;
  const slideModifier =
    transitionDirection === 'next'
      ? ' cp-home__calendar-grid--next'
      : transitionDirection === 'prev'
        ? ' cp-home__calendar-grid--prev'
        : '';

  return (
    <section className="cp-home__card cp-home__calendar-card" aria-labelledby="cp-home-calendar-heading">
      <div className="cp-home__card-header">
        <div className="cp-home__section-heading">
          <CalendarIcon />
          <h2 id="cp-home-calendar-heading" className="cp-home__section-title">
            Academic Calendar
          </h2>
        </div>
      </div>

      <div className="cp-home__calendar-controls">
        <button
          type="button"
          className="cp-home__calendar-nav"
          onClick={onPrevMonth}
          aria-label="Previous month"
        >
          <ChevronLeftIcon />
        </button>

        <span
          key={monthKey}
          className={`cp-home__calendar-month${
            transitionDirection !== 'none' ? ' cp-home__calendar-month--animated' : ''
          }`}
          aria-live="polite"
        >
          {monthLabel}
        </span>

        <button
          type="button"
          className="cp-home__calendar-nav"
          onClick={onNextMonth}
          aria-label="Next month"
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div className="cp-home__calendar-weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((dayName) => (
          <span key={dayName} className="cp-home__calendar-weekday">
            {dayName}
          </span>
        ))}
      </div>

      <div
        key={monthKey}
        className={`cp-home__calendar-grid${slideModifier}`}
        role="grid"
        aria-label={monthLabel}
      >
        {cells.map((cell) => {
          if (cell.day === null) {
            return <span key={cell.key} className="cp-home__calendar-empty" aria-hidden="true" />;
          }

          const isSelected = cell.dateKey === selectedDateKey;
          const dayEvents = eventsByDate[cell.dateKey] || [];
          const hasEvent = dayEvents.length > 0;

          return (
            <button
              key={cell.key}
              type="button"
              className={`cp-home__calendar-day cp-home__tabular${
                isSelected ? ' cp-home__calendar-day--selected' : ''
              }${hasEvent ? ' cp-home__calendar-day--has-event' : ''}`}
              aria-label={`${monthLabel} ${cell.day}${
                hasEvent ? `, ${dayEvents.length} scheduled event` : ''
              }`}
              aria-pressed={isSelected}
              onClick={() => {
                if (typeof onSelectDate === 'function') {
                  onSelectDate(cell.dateKey);
                }
              }}
            >
              <span>{cell.day}</span>
              {hasEvent ? <span className="cp-home__calendar-marker" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      <div className="cp-home__calendar-footer">
        {selectedEvents.length > 0 ? (
          <p key={selectedDateKey || 'selected'} className="cp-home__calendar-summary">
            <span className="cp-home__calendar-summary-label">Selected:</span>{' '}
            {selectedEvents.map((item) => item.title).join(' · ')}
          </p>
        ) : (
          <p key={selectedDateKey || 'empty'} className="cp-home__calendar-summary">
            No deadlines scheduled on this date.
          </p>
        )}
      </div>
    </section>
  );
}
