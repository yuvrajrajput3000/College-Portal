import React, { useMemo, useRef, useState } from 'react';
import {
  buildIdentityCardModel,
  buildLibraryCardModel,
  generateBarcodeBars,
} from './cardUtils.js';

function CardSectionIcon() {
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
      <rect x="2.6" y="4.2" width="14.8" height="11.6" rx="2.2" />
      <path d="M2.6 8.2h14.8" />
      <path d="M6 12h4.2" />
    </svg>
  );
}

function IdBadgeIcon() {
  return (
    <svg
      className="cp-home__card-option-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.8" y="4" width="14.4" height="12" rx="2" />
      <circle cx="7.4" cy="9.2" r="1.7" />
      <path d="M5.2 13.2a2.6 2.6 0 0 1 4.4 0" />
      <path d="M11.8 8.4h3" />
      <path d="M11.8 11.4h2.2" />
    </svg>
  );
}

function LibraryPassIcon() {
  return (
    <svg
      className="cp-home__card-option-icon"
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

function ChevronDownIcon({ rotated = false }) {
  return (
    <svg
      className={`cp-home__btn-icon${rotated ? ' cp-home__btn-icon--rotated' : ''}`}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5.5 7.8 4.5 4.5 4.5-4.5" />
    </svg>
  );
}

function SmartChipIcon({ variant = 'gold' }) {
  const gradientId =
    variant === 'silver' ? 'cp-home-chip-silver' : 'cp-home-chip-gold';

  return (
    <svg
      className="cp-home__pass-chip"
      viewBox="0 0 46 34"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cp-home-chip-gold" x1="0" y1="0" x2="46" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DE9D" />
          <stop offset="48%" stopColor="#D4AF5A" />
          <stop offset="100%" stopColor="#A68236" />
        </linearGradient>
        <linearGradient id="cp-home-chip-silver" x1="0" y1="0" x2="46" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1F5FA" />
          <stop offset="50%" stopColor="#C1CDDF" />
          <stop offset="100%" stopColor="#8594AB" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="44"
        height="32"
        rx="5.5"
        fill={`url(#${gradientId})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="0.9"
      />
      <path
        d="M15.5 1v32M30.5 1v32M1 12.2h14.5M30.5 12.2H45M1 21.8h14.5M30.5 21.8H45M15.5 17h15"
        stroke="rgba(26, 20, 12, 0.36)"
        strokeWidth="1.05"
      />
      <rect
        x="18.2"
        y="11"
        width="9.6"
        height="12"
        rx="2"
        stroke="rgba(26, 20, 12, 0.32)"
        strokeWidth="1"
      />
    </svg>
  );
}

function ContactlessIcon() {
  return (
    <svg
      className="cp-home__pass-nfc"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6.8 14.8a4.8 4.8 0 0 0 0-5.6" />
      <path d="M10.4 17a8.6 8.6 0 0 0 0-10" />
      <path d="M14 19.2a12.4 12.4 0 0 0 0-14.4" />
    </svg>
  );
}

function CardGuillocheBackdrop({ variant = 'identity' }) {
  return (
    <svg
      className="cp-home__digital-guilloche"
      viewBox="0 0 440 276"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <circle cx="372" cy="54" r="96" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="372" cy="54" r="126" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="372" cy="54" r="158" stroke="currentColor" strokeWidth="0.6" />
      <circle cx="72" cy="238" r="88" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="72" cy="238" r="122" stroke="currentColor" strokeWidth="0.6" />
      {variant === 'identity' ? (
        <path
          d="M0 184C116 146 218 228 440 160M0 202C122 164 226 244 440 178"
          stroke="currentColor"
          strokeWidth="0.75"
        />
      ) : (
        <path
          d="M0 96C136 52 252 132 440 72M0 116C136 74 252 152 440 94"
          stroke="currentColor"
          strokeWidth="0.75"
        />
      )}
    </svg>
  );
}

function LibraryCrestSeal() {
  return (
    <div className="cp-home__digital-seal" aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none" className="cp-home__digital-seal-svg">
        <defs>
          <linearGradient id="cp-home-seal-grad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6F2FF" />
            <stop offset="50%" stopColor="#9EC5F8" />
            <stop offset="100%" stopColor="#6D8FC7" />
          </linearGradient>
        </defs>
        <circle
          cx="18"
          cy="18"
          r="15.5"
          stroke="url(#cp-home-seal-grad)"
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeDasharray="2.5 2"
        />
        <circle
          cx="18"
          cy="18"
          r="12"
          stroke="url(#cp-home-seal-grad)"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <path
          d="M11.5 13.4A1.8 1.8 0 0 1 13.3 12H18v11.6h-4.7a1.8 1.8 0 0 0-1.8 1.4V13.4Z"
          stroke="url(#cp-home-seal-grad)"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 13.4A1.8 1.8 0 0 0 22.7 12H18v11.6h4.7a1.8 1.8 0 0 1 1.8 1.4V13.4Z"
          stroke="url(#cp-home-seal-grad)"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function DigitalBarcode({ code }) {
  const bars = useMemo(() => generateBarcodeBars(code), [code]);
  const lastBar = bars[bars.length - 1];
  const viewBoxWidth = lastBar ? Number((lastBar.x + lastBar.width + 2).toFixed(1)) : 120;

  return (
    <div className="cp-home__digital-barcode-plate" aria-hidden="true">
      <svg
        className="cp-home__pass-barcode"
        viewBox={`0 0 ${viewBoxWidth} 34`}
        preserveAspectRatio="none"
        fill="currentColor"
      >
        {bars.map((bar) => (
          <rect
            key={`${bar.x}-${bar.width}`}
            x={bar.x}
            y={2}
            width={bar.width}
            height={30}
            rx={0.5}
          />
        ))}
      </svg>
    </div>
  );
}

function ShiningCardSurface({
  variant,
  ariaLabel,
  institutionName,
  cardTitle,
  status,
  holderName,
  subtitle,
  avatarUrl,
  initials,
  cardNumberLabel,
  cardNumber,
  validThru,
  extraMetricLabel,
  extraMetricValue,
}) {
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    const el = cardRef.current;
    if (!el) {
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * 6.5;
    const rotateX = (0.5 - py) * 5.5;

    el.style.setProperty('--card-rx', `${rotateX.toFixed(2)}deg`);
    el.style.setProperty('--card-ry', `${rotateY.toFixed(2)}deg`);
    el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) {
      return;
    }
    el.style.setProperty('--card-rx', '0deg');
    el.style.setProperty('--card-ry', '0deg');
    el.style.setProperty('--glare-x', '72%');
    el.style.setProperty('--glare-y', '24%');
  };

  const isIdentity = variant === 'identity';

  return (
    <div className="cp-home__digital-card-perspective">
      <div
        ref={cardRef}
        className={`cp-home__digital-card cp-home__digital-card--${variant}`}
        role="region"
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <CardGuillocheBackdrop variant={variant} />
        <div className="cp-home__digital-glare" aria-hidden="true" />
        <div className="cp-home__digital-sheen" aria-hidden="true" />

        <div className="cp-home__digital-content">
          <div className="cp-home__digital-top">
            <div className="cp-home__digital-brand">
              <span className="cp-home__digital-institution">
                {institutionName}
              </span>
              <span className="cp-home__digital-type">{cardTitle}</span>
            </div>

            <div className="cp-home__digital-top-right">
              <ContactlessIcon />
              <span className="cp-home__digital-status">
                <span className="cp-home__digital-status-dot" aria-hidden="true" />
                {status}
              </span>
            </div>
          </div>

          <div className="cp-home__digital-middle">
            <div className="cp-home__digital-hardware">
              <SmartChipIcon variant={isIdentity ? 'gold' : 'silver'} />
              {isIdentity ? (
                <div className="cp-home__digital-avatar" aria-hidden="true">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={holderName}
                      className="cp-home__avatar-img"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
              ) : (
                <LibraryCrestSeal />
              )}
            </div>

            <div className="cp-home__digital-holder-block">
              <h3 className="cp-home__digital-holder">{holderName}</h3>
              {subtitle ? (
                <p className="cp-home__digital-sub">{subtitle}</p>
              ) : null}
            </div>
          </div>

          <div className="cp-home__digital-bottom">
            <div className="cp-home__digital-meta-row">
              <div className="cp-home__digital-meta-item">
                <span className="cp-home__digital-meta-label">
                  {cardNumberLabel}
                </span>
                <span className="cp-home__digital-meta-value cp-home__tabular">
                  {cardNumber}
                </span>
              </div>

              {validThru ? (
                <div className="cp-home__digital-meta-item">
                  <span className="cp-home__digital-meta-label">Valid Thru</span>
                  <span className="cp-home__digital-meta-value cp-home__tabular">
                    {validThru}
                  </span>
                </div>
              ) : extraMetricLabel ? (
                <div className="cp-home__digital-meta-item">
                  <span className="cp-home__digital-meta-label">
                    {extraMetricLabel}
                  </span>
                  <span className="cp-home__digital-meta-value cp-home__tabular">
                    {extraMetricValue}
                  </span>
                </div>
              ) : null}
            </div>

            <DigitalBarcode code={cardNumber} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CardsSection({
  profile = null,
  header = null,
  identityCard = null,
  libraryCard = null,
  libraryItems = [],
  defaultExpanded = false,
  defaultSelectedCard = null,
  onSelectCardType,
  onOpenCardAction,
}) {
  const [isChooserOpen, setIsChooserOpen] = useState(
    Boolean(defaultExpanded || defaultSelectedCard)
  );
  const [selectedCard, setSelectedCard] = useState(defaultSelectedCard);

  const identityModel = useMemo(
    () => buildIdentityCardModel({ profile, header, identityCard }),
    [profile, header, identityCard]
  );

  const libraryModel = useMemo(
    () => buildLibraryCardModel({ profile, libraryCard, libraryItems }),
    [profile, libraryCard, libraryItems]
  );

  const handleToggleChooser = () => {
    setIsChooserOpen((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedCard(null);
      }
      return next;
    });
  };

  const handleChooseCard = (cardType) => {
    setIsChooserOpen(true);
    setSelectedCard(cardType);
    if (typeof onSelectCardType === 'function') {
      onSelectCardType(cardType);
    }
  };

  return (
    <section
      className="cp-home__card cp-home__cards-band"
      aria-labelledby="cp-home-cards-heading"
    >
      <div className="cp-home__cards-header">
        <div className="cp-home__cards-heading-group">
          <div className="cp-home__section-heading">
            <CardSectionIcon />
            <h2 id="cp-home-cards-heading" className="cp-home__section-title">
              Campus Cards
            </h2>
          </div>
          <p className="cp-home__cards-subtitle">
            Select to view your digital Student Identity Card or Library Card.
          </p>
        </div>

        <button
          type="button"
          className="cp-home__ghost-btn"
          aria-expanded={isChooserOpen}
          onClick={handleToggleChooser}
        >
          <span>{isChooserOpen ? 'Hide Cards' : 'Select Card'}</span>
          <ChevronDownIcon rotated={isChooserOpen} />
        </button>
      </div>

      {isChooserOpen ? (
        <div className="cp-home__cards-drawer">
          <div
            className="cp-home__card-options"
            role="group"
            aria-label="Choose a campus card"
          >
            <button
              type="button"
              className={`cp-home__card-option${
                selectedCard === 'identity' ? ' cp-home__card-option--active' : ''
              }`}
              aria-pressed={selectedCard === 'identity'}
              onClick={() => handleChooseCard('identity')}
            >
              <IdBadgeIcon />
              <span className="cp-home__card-option-text">
                <span className="cp-home__card-option-title">Identity Card</span>
                <span className="cp-home__card-option-meta cp-home__tabular">
                  {identityModel.cardNumber}
                </span>
              </span>
            </button>

            <button
              type="button"
              className={`cp-home__card-option${
                selectedCard === 'library' ? ' cp-home__card-option--active' : ''
              }`}
              aria-pressed={selectedCard === 'library'}
              onClick={() => handleChooseCard('library')}
            >
              <LibraryPassIcon />
              <span className="cp-home__card-option-text">
                <span className="cp-home__card-option-title">Library Card</span>
                <span className="cp-home__card-option-meta cp-home__tabular">
                  {libraryModel.cardNumber}
                </span>
              </span>
            </button>
          </div>

          {selectedCard === 'identity' ? (
            <div
              key="identity"
              className="cp-home__pass-stage"
              aria-label="Student Identity Card details"
            >
              <ShiningCardSurface
                variant="identity"
                ariaLabel="Digital Student Identity Card"
                institutionName={identityModel.institutionName}
                cardTitle={identityModel.cardTitle}
                status={identityModel.status}
                holderName={identityModel.holderName}
                subtitle={[identityModel.department, identityModel.yearLabel]
                  .filter(Boolean)
                  .join(' · ')}
                avatarUrl={identityModel.avatarUrl}
                initials={identityModel.initials}
                cardNumberLabel="ID Number"
                cardNumber={identityModel.cardNumber}
                validThru={identityModel.validThru}
                extraMetricLabel={identityModel.semester ? 'Term' : ''}
                extraMetricValue={identityModel.semester}
              />

              <div className="cp-home__pass-meta-panel">
                <div className="cp-home__pass-meta-header">
                  <span className="cp-home__pass-meta-kicker">
                    Digital Credential Summary
                  </span>
                  <span className="cp-home__pass-status">
                    {identityModel.status}
                  </span>
                </div>

                <dl className="cp-home__pass-details">
                  <div className="cp-home__pass-detail">
                    <dt>ID Number</dt>
                    <dd className="cp-home__tabular">{identityModel.cardNumber}</dd>
                  </div>
                  {identityModel.semester ? (
                    <div className="cp-home__pass-detail">
                      <dt>Term</dt>
                      <dd>{identityModel.semester}</dd>
                    </div>
                  ) : null}
                  {identityModel.validThru ? (
                    <div className="cp-home__pass-detail">
                      <dt>Valid Thru</dt>
                      <dd className="cp-home__tabular">{identityModel.validThru}</dd>
                    </div>
                  ) : null}
                  {identityModel.bloodGroup ? (
                    <div className="cp-home__pass-detail">
                      <dt>Blood Group</dt>
                      <dd>{identityModel.bloodGroup}</dd>
                    </div>
                  ) : null}
                  {identityModel.email ? (
                    <div className="cp-home__pass-detail cp-home__pass-detail--wide">
                      <dt>Campus Email</dt>
                      <dd>{identityModel.email}</dd>
                    </div>
                  ) : null}
                </dl>

                <div className="cp-home__pass-footer">
                  <span className="cp-home__pass-note">
                    Tap or scan at campus gates and exam halls.
                  </span>
                  {typeof onOpenCardAction === 'function' ? (
                    <button
                      type="button"
                      className="cp-home__text-action"
                      onClick={() => onOpenCardAction('identity', identityModel)}
                    >
                      Open full ID view
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : selectedCard === 'library' ? (
            <div
              key="library"
              className="cp-home__pass-stage"
              aria-label="Library Card details"
            >
              <ShiningCardSurface
                variant="library"
                ariaLabel="Digital Library Card"
                institutionName={libraryModel.institutionName}
                cardTitle={libraryModel.cardTitle}
                status={libraryModel.status}
                holderName={libraryModel.holderName}
                subtitle={[libraryModel.department, libraryModel.memberTier]
                  .filter(Boolean)
                  .join(' · ')}
                cardNumberLabel="Library Card No."
                cardNumber={libraryModel.cardNumber}
                validThru={libraryModel.validThru}
                extraMetricLabel="Active Books"
                extraMetricValue={`${libraryModel.activeLoans} / ${libraryModel.maxLoans}`}
              />

              <div className="cp-home__pass-meta-panel">
                <div className="cp-home__pass-meta-header">
                  <span className="cp-home__pass-meta-kicker">
                    Library Pass Privileges
                  </span>
                  <span className="cp-home__pass-status">
                    {libraryModel.status}
                  </span>
                </div>

                <dl className="cp-home__pass-details">
                  <div className="cp-home__pass-detail">
                    <dt>Library Card No.</dt>
                    <dd className="cp-home__tabular">{libraryModel.cardNumber}</dd>
                  </div>
                  <div className="cp-home__pass-detail">
                    <dt>Active Books</dt>
                    <dd className="cp-home__tabular">
                      {libraryModel.activeLoans} / {libraryModel.maxLoans} borrowed
                    </dd>
                  </div>
                  <div className="cp-home__pass-detail">
                    <dt>Available Quota</dt>
                    <dd className="cp-home__tabular">
                      {Math.max(0, libraryModel.maxLoans - libraryModel.activeLoans)}{' '}
                      remaining
                    </dd>
                  </div>
                  {libraryModel.validThru ? (
                    <div className="cp-home__pass-detail">
                      <dt>Valid Thru</dt>
                      <dd className="cp-home__tabular">{libraryModel.validThru}</dd>
                    </div>
                  ) : null}
                </dl>

                <div className="cp-home__pass-footer">
                  <span className="cp-home__pass-note">
                    Present barcode at library circulation and self-checkout desks.
                  </span>
                  {typeof onOpenCardAction === 'function' ? (
                    <button
                      type="button"
                      className="cp-home__text-action"
                      onClick={() => onOpenCardAction('library', libraryModel)}
                    >
                      Open library pass
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <p className="cp-home__empty-text">
              Choose Identity Card or Library Card above to display your pass details.
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
