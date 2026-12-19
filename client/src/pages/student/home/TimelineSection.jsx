import React, { useState } from 'react';

function TimelineIcon() {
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
      <circle cx="5.5" cy="5.5" r="1.8" />
      <circle cx="5.5" cy="14.5" r="1.8" />
      <path d="M5.5 7.3v5.4" />
      <path d="M10 5.5h6.5" />
      <path d="M10 10h5" />
      <path d="M10 14.5h6.5" />
    </svg>
  );
}

const EVENT_CATEGORIES = ['Academic', 'Exams', 'Lab', 'Event', 'Finance'];

export default function TimelineSection({
  events = [],
  selectedDateKey = '',
  isMutating = false,
  onSelectEvent,
  onAddEvent,
  onDeleteEvent,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [dateKey, setDateKey] = useState('');
  const [category, setCategory] = useState('Academic');
  const [formError, setFormError] = useState('');

  const handleOpenAdd = () => {
    setIsAdding((prev) => !prev);
    setDateKey((prev) => prev || selectedDateKey || new Date().toISOString().slice(0, 10));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (typeof onAddEvent !== 'function') {
      return;
    }
    setFormError('');
    try {
      await onAddEvent({ title, dateKey, category });
      setTitle('');
      setIsAdding(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to add timeline event.');
    }
  };

  return (
    <section className="cp-home__card cp-home__timeline-card" aria-labelledby="cp-home-timeline-heading">
      <div className="cp-home__card-header">
        <div className="cp-home__section-heading">
          <TimelineIcon />
          <h2 id="cp-home-timeline-heading" className="cp-home__section-title">
            Academic Timeline
          </h2>
        </div>

        <div className="cp-home__header-actions">
          <span className="cp-home__header-meta cp-home__tabular">
            {events.length} upcoming
          </span>
          {typeof onAddEvent === 'function' ? (
            <button
              type="button"
              className="cp-home__text-action"
              onClick={handleOpenAdd}
              aria-expanded={isAdding}
            >
              {isAdding ? 'Cancel' : '+ Add event'}
            </button>
          ) : null}
        </div>
      </div>

      {isAdding ? (
        <form className="cp-home__inline-form cp-home__section-form" onSubmit={handleSubmit}>
          <label className="cp-home__field">
            <span className="cp-home__field-label">Event Title</span>
            <input
              type="text"
              className="cp-home__input"
              placeholder="e.g., Compiler Design Viva"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <div className="cp-home__form-row-2">
            <label className="cp-home__field">
              <span className="cp-home__field-label">Date</span>
              <input
                type="date"
                className="cp-home__input"
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                required
              />
            </label>

            <label className="cp-home__field">
              <span className="cp-home__field-label">Category</span>
              <select
                className="cp-home__input cp-home__select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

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
              {isMutating ? 'Adding...' : 'Save Event'}
            </button>
          </div>
        </form>
      ) : null}

      {events.length === 0 ? (
        <p className="cp-home__empty-text">No upcoming academic events scheduled.</p>
      ) : (
        <ol className="cp-home__timeline-list">
          {events.map((item) => {
            const isActive = Boolean(selectedDateKey && item.dateKey === selectedDateKey);

            return (
              <li
                key={item.id || `${item.title}-${item.dateLabel}`}
                className={`cp-home__timeline-item${
                  isActive ? ' cp-home__timeline-item--active' : ''
                }`}
              >
                <span className="cp-home__timeline-node" aria-hidden="true" />
                <div className="cp-home__timeline-row">
                  <button
                    type="button"
                    className="cp-home__timeline-btn"
                    aria-pressed={isActive}
                    onClick={() => {
                      if (typeof onSelectEvent === 'function') {
                        onSelectEvent(item);
                      }
                    }}
                  >
                    <span className="cp-home__timeline-content">
                      <span className="cp-home__timeline-title">{item.title}</span>
                      <span className="cp-home__timeline-meta">
                        <span className="cp-home__tabular">{item.dateLabel}</span>
                        {item.category ? (
                          <>
                            <span className="cp-home__dot" aria-hidden="true">
                              ·
                            </span>
                            <span>{item.category}</span>
                          </>
                        ) : null}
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

                  {typeof onDeleteEvent === 'function' && item.id ? (
                    <button
                      type="button"
                      className="cp-home__item-remove"
                      aria-label={`Remove ${item.title}`}
                      disabled={isMutating}
                      onClick={() => onDeleteEvent(item.id)}
                    >
                      ×
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
