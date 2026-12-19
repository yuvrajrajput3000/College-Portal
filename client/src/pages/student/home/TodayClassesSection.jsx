import React, { useState } from 'react';

function ClockIcon() {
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
      <circle cx="10" cy="10" r="7.2" />
      <path d="M10 6v4.2l2.8 1.7" />
    </svg>
  );
}

export default function TodayClassesSection({
  classes = [],
  isMutating = false,
  onSelectClass,
  onAddClass,
  onDeleteClass,
}) {
  const [activeId, setActiveId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [time, setTime] = useState('04:00 PM');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');
  const [instructor, setInstructor] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (typeof onAddClass !== 'function') {
      return;
    }
    setFormError('');
    try {
      await onAddClass({ time, subject, room, instructor });
      setSubject('');
      setRoom('');
      setInstructor('');
      setIsAdding(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to add class.');
    }
  };

  return (
    <section className="cp-home__card cp-home__classes-card" aria-labelledby="cp-home-classes-heading">
      <div className="cp-home__card-header">
        <div className="cp-home__section-heading">
          <ClockIcon />
          <h2 id="cp-home-classes-heading" className="cp-home__section-title">
            Today&apos;s Classes
          </h2>
        </div>

        <div className="cp-home__header-actions">
          <span className="cp-home__header-meta cp-home__tabular">
            {classes.length} scheduled
          </span>
          {typeof onAddClass === 'function' ? (
            <button
              type="button"
              className="cp-home__text-action"
              onClick={() => {
                setIsAdding((prev) => !prev);
                setFormError('');
              }}
              aria-expanded={isAdding}
            >
              {isAdding ? 'Cancel' : '+ Add class'}
            </button>
          ) : null}
        </div>
      </div>

      {isAdding ? (
        <form className="cp-home__inline-form cp-home__section-form" onSubmit={handleSubmit}>
          <div className="cp-home__form-row-2">
            <label className="cp-home__field">
              <span className="cp-home__field-label">Time</span>
              <input
                type="text"
                className="cp-home__input"
                placeholder="04:00 PM"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </label>
            <label className="cp-home__field">
              <span className="cp-home__field-label">Room</span>
              <input
                type="text"
                className="cp-home__input"
                placeholder="LHC-204"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                required
              />
            </label>
          </div>

          <label className="cp-home__field">
            <span className="cp-home__field-label">Subject</span>
            <input
              type="text"
              className="cp-home__input"
              placeholder="e.g., Artificial Intelligence"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </label>

          <label className="cp-home__field">
            <span className="cp-home__field-label">Instructor (optional)</span>
            <input
              type="text"
              className="cp-home__input"
              placeholder="e.g., Dr. S. Verma"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
            />
          </label>

          {formError ? (
            <p className="cp-home__form-error" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="cp-home__form-actions">
            <button
              type="submit"
              className="cp-home__primary-btn cp-home__primary-btn--compact"
              disabled={isMutating}
            >
              {isMutating ? 'Adding...' : 'Save Class'}
            </button>
          </div>
        </form>
      ) : null}

      {classes.length === 0 ? (
        <p className="cp-home__empty-text">No classes scheduled for today.</p>
      ) : (
        <div className="cp-home__stack-list">
          {classes.map((session) => {
            const key = session.id || `${session.time}-${session.subject}`;
            const isActive = activeId === key;

            return (
              <div key={key} className="cp-home__row-shell">
                <button
                  type="button"
                  className={`cp-home__item-row cp-home__class-item${
                    isActive ? ' cp-home__item-row--active' : ''
                  }`}
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveId(key);
                    if (typeof onSelectClass === 'function') {
                      onSelectClass(session);
                    }
                  }}
                >
                  <span className="cp-home__class-time cp-home__tabular">
                    {session.time}
                  </span>
                  <span className="cp-home__class-info">
                    <span className="cp-home__item-title">{session.subject}</span>
                    <span className="cp-home__item-subtitle">
                      {session.room}
                      {session.instructor ? ` · ${session.instructor}` : ''}
                    </span>
                  </span>
                  <svg
                    className="cp-home__row-chevron"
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
                </button>
                {typeof onDeleteClass === 'function' && session.id ? (
                  <button
                    type="button"
                    className="cp-home__item-remove"
                    aria-label={`Remove ${session.subject}`}
                    disabled={isMutating}
                    onClick={() => onDeleteClass(session.id)}
                  >
                    ×
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
