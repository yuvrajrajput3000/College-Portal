import React, { useState } from 'react';

function BookIcon() {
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
      <path d="M3.5 4.8A2.2 2.2 0 0 1 5.7 3h4.3v13.6H5.7a2.2 2.2 0 0 0-2.2 1.8V4.8Z" />
      <path d="M16.5 4.8A2.2 2.2 0 0 0 14.3 3H10v13.6h4.3a2.2 2.2 0 0 1 2.2 1.8V4.8Z" />
    </svg>
  );
}

export default function LibrarySection({
  items = [],
  isMutating = false,
  onSelectItem,
  onOpenLibrary,
  onAddItem,
  onRemoveItem,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [dueLabel, setDueLabel] = useState('14 days remaining');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (typeof onAddItem !== 'function') {
      return;
    }
    setFormError('');
    try {
      await onAddItem({ title, author, dueLabel });
      setTitle('');
      setAuthor('');
      setIsAdding(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to add library book.');
    }
  };

  return (
    <section className="cp-home__card cp-home__library-card" aria-labelledby="cp-home-library-heading">
      <div className="cp-home__card-header">
        <div className="cp-home__section-heading">
          <BookIcon />
          <h2 id="cp-home-library-heading" className="cp-home__section-title">
            Library
          </h2>
        </div>

        <div className="cp-home__header-actions">
          <span className="cp-home__header-meta cp-home__tabular">
            {items.length} active
          </span>
          {typeof onAddItem === 'function' ? (
            <button
              type="button"
              className="cp-home__text-action"
              onClick={() => {
                setIsAdding((prev) => !prev);
                setFormError('');
              }}
              aria-expanded={isAdding}
            >
              {isAdding ? 'Cancel' : '+ Checkout'}
            </button>
          ) : typeof onOpenLibrary === 'function' ? (
            <button
              type="button"
              className="cp-home__text-action"
              onClick={onOpenLibrary}
            >
              View all
            </button>
          ) : null}
        </div>
      </div>

      {isAdding ? (
        <form className="cp-home__inline-form cp-home__section-form" onSubmit={handleSubmit}>
          <label className="cp-home__field">
            <span className="cp-home__field-label">Book Title</span>
            <input
              type="text"
              className="cp-home__input"
              placeholder="e.g., Clean Architecture"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <div className="cp-home__form-row-2">
            <label className="cp-home__field">
              <span className="cp-home__field-label">Author</span>
              <input
                type="text"
                className="cp-home__input"
                placeholder="Robert C. Martin"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
              />
            </label>
            <label className="cp-home__field">
              <span className="cp-home__field-label">Due Window</span>
              <input
                type="text"
                className="cp-home__input"
                value={dueLabel}
                onChange={(e) => setDueLabel(e.target.value)}
              />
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
              {isMutating ? 'Saving...' : 'Checkout Book'}
            </button>
          </div>
        </form>
      ) : null}

      {items.length === 0 ? (
        <p className="cp-home__empty-text">No books currently checked out.</p>
      ) : (
        <div className="cp-home__stack-list">
          {items.map((book) => {
            const key = book.id || book.title;
            const isActive = selectedId === key;
            const rawPercent = typeof book.progressPercent === 'number' ? book.progressPercent : 60;
            const clampedPercent = Math.max(0, Math.min(100, rawPercent));
            const progressStep = Math.round(clampedPercent / 10) * 10;

            return (
              <div key={key} className="cp-home__row-shell">
                <button
                  type="button"
                  className={`cp-home__item-row cp-home__library-item${
                    isActive ? ' cp-home__item-row--active' : ''
                  }`}
                  aria-pressed={isActive}
                  onClick={() => {
                    setSelectedId((prev) => (prev === key ? null : key));
                    if (typeof onSelectItem === 'function') {
                      onSelectItem(book);
                    }
                  }}
                >
                  <div className="cp-home__library-top">
                    <div className="cp-home__library-text">
                      <span className="cp-home__item-title">{book.title}</span>
                      <span className="cp-home__item-subtitle">{book.author}</span>
                    </div>
                    <span className="cp-home__library-status">
                      {book.statusLabel || 'Active'}
                    </span>
                  </div>

                  <div className="cp-home__library-bottom">
                    <span className="cp-home__library-due cp-home__tabular">
                      {book.dueLabel}
                    </span>
                    <span
                      className="cp-home__progress-track"
                      role="progressbar"
                      aria-valuenow={clampedPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${book.title} loan period progress`}
                    >
                      <span
                        className={`cp-home__progress-fill cp-home__progress-fill--${progressStep}`}
                      />
                    </span>
                  </div>
                </button>

                {typeof onRemoveItem === 'function' && book.id ? (
                  <button
                    type="button"
                    className="cp-home__item-remove"
                    aria-label={`Return ${book.title}`}
                    disabled={isMutating}
                    onClick={() => onRemoveItem(book.id)}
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
