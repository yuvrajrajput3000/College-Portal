import React, { useEffect, useState } from 'react';

function EditIcon() {
  return (
    <svg
      className="cp-home__btn-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13.8 3.6a2.1 2.1 0 0 1 3 3L7.6 15.8 4 16.6l.8-3.6 9-9.4Z" />
    </svg>
  );
}

function getInitials(name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) {
    return 'S';
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export default function ProfileSection({
  profile,
  semester = '',
  metrics = [],
  isSaving = false,
  onEditProfile,
  onSaveProfile,
}) {
  const safeProfile = profile || {};
  const initials = safeProfile.initials || getInitials(safeProfile.name);

  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState({
    name: '',
    department: '',
    yearLabel: '',
    rollNumber: '',
    semester: '',
    email: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isEditing) {
      setFormValues({
        name: safeProfile.name || '',
        department: safeProfile.department || '',
        yearLabel: safeProfile.yearLabel || '',
        rollNumber: safeProfile.rollNumber || '',
        semester: semester || '',
        email: safeProfile.email || '',
      });
      setFormError('');
    }
  }, [isEditing, safeProfile.name, safeProfile.department, safeProfile.yearLabel, safeProfile.rollNumber, safeProfile.email, semester]);

  const canEdit = typeof onSaveProfile === 'function' || typeof onEditProfile === 'function';

  const handleToggleEdit = () => {
    if (typeof onSaveProfile === 'function') {
      setIsEditing((prev) => !prev);
      setFormError('');
      return;
    }
    if (typeof onEditProfile === 'function') {
      onEditProfile();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (typeof onSaveProfile !== 'function') {
      return;
    }
    setFormError('');
    try {
      await onSaveProfile(formValues);
      setIsEditing(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  return (
    <section
      className="cp-home__card cp-home__profile-card"
      aria-labelledby="cp-home-profile-heading"
    >
      <div className="cp-home__profile-top">
        <div className="cp-home__profile-identity">
          <div className="cp-home__avatar" aria-hidden="true">
            {safeProfile.avatarUrl ? (
              <img
                src={safeProfile.avatarUrl}
                alt={safeProfile.name || 'Student avatar'}
                className="cp-home__avatar-img"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="cp-home__identity-info">
            <div className="cp-home__identity-title-row">
              <h2 id="cp-home-profile-heading" className="cp-home__student-name">
                {safeProfile.name || 'Student Profile'}
              </h2>
              <span className="cp-home__identity-label">Profile Overview</span>
            </div>
            <p className="cp-home__student-meta">
              {safeProfile.department ? <span>{safeProfile.department}</span> : null}
              {safeProfile.yearLabel ? (
                <>
                  {safeProfile.department ? (
                    <span className="cp-home__dot" aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <span>{safeProfile.yearLabel}</span>
                </>
              ) : null}
              {safeProfile.rollNumber ? (
                <>
                  <span className="cp-home__dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="cp-home__tabular">{safeProfile.rollNumber}</span>
                </>
              ) : null}
              {safeProfile.email ? (
                <>
                  <span className="cp-home__dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="cp-home__student-email">{safeProfile.email}</span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {canEdit ? (
          <button
            type="button"
            className="cp-home__ghost-btn"
            onClick={handleToggleEdit}
            aria-expanded={typeof onSaveProfile === 'function' ? isEditing : undefined}
          >
            <EditIcon />
            <span>{isEditing ? 'Close' : 'Edit Profile'}</span>
          </button>
        ) : null}
      </div>

      {isEditing ? (
        <form className="cp-home__inline-form cp-home__profile-form" onSubmit={handleSubmit}>
          <div className="cp-home__form-grid">
            <label className="cp-home__field">
              <span className="cp-home__field-label">Full Name</span>
              <input
                type="text"
                className="cp-home__input"
                value={formValues.name}
                onChange={(e) => setFormValues((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </label>

            <label className="cp-home__field">
              <span className="cp-home__field-label">Email</span>
              <input
                type="email"
                className="cp-home__input"
                value={formValues.email}
                onChange={(e) => setFormValues((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </label>

            <label className="cp-home__field">
              <span className="cp-home__field-label">Department</span>
              <input
                type="text"
                className="cp-home__input"
                value={formValues.department}
                onChange={(e) => setFormValues((prev) => ({ ...prev, department: e.target.value }))}
                required
              />
            </label>

            <label className="cp-home__field">
              <span className="cp-home__field-label">Year / Term</span>
              <input
                type="text"
                className="cp-home__input"
                value={formValues.yearLabel}
                onChange={(e) => setFormValues((prev) => ({ ...prev, yearLabel: e.target.value }))}
                required
              />
            </label>

            <label className="cp-home__field">
              <span className="cp-home__field-label">Roll Number</span>
              <input
                type="text"
                className="cp-home__input"
                value={formValues.rollNumber}
                onChange={(e) => setFormValues((prev) => ({ ...prev, rollNumber: e.target.value }))}
              />
            </label>

            <label className="cp-home__field">
              <span className="cp-home__field-label">Semester</span>
              <input
                type="text"
                className="cp-home__input"
                value={formValues.semester}
                onChange={(e) => setFormValues((prev) => ({ ...prev, semester: e.target.value }))}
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
              type="button"
              className="cp-home__ghost-btn"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cp-home__primary-btn cp-home__primary-btn--compact"
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : null}

      {Array.isArray(metrics) && metrics.length > 0 ? (
        <div className="cp-home__metrics-grid">
          {metrics.map((metric, idx) => (
            <div
              key={metric.id || metric.label}
              className={`cp-home__metric cp-home__metric--stagger-${Math.min(idx + 1, 3)}`}
            >
              <div className="cp-home__metric-top">
                <span className="cp-home__metric-label">{metric.label}</span>
                {metric.status ? (
                  <span
                    className={`cp-home__metric-status cp-home__metric-status--${
                      metric.tone || 'neutral'
                    }`}
                  >
                    {metric.status}
                  </span>
                ) : null}
              </div>
              <p className="cp-home__metric-value cp-home__tabular">{metric.value}</p>
              {metric.note ? (
                <p className="cp-home__metric-note">{metric.note}</p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
