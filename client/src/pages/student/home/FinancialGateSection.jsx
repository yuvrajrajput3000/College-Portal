import React, { useState } from 'react';

function WalletIcon() {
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
      <rect x="2.8" y="4.8" width="14.4" height="10.4" rx="2.2" />
      <path d="M2.8 8.4h14.4" />
      <path d="M6.2 12h3.2" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="cp-home__btn-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 10h11" />
      <path d="m11 5.5 4.5 4.5L11 14.5" />
    </svg>
  );
}

export default function FinancialGateSection({
  summary,
  isSyncing = false,
  onSyncTransaction,
}) {
  const safeSummary = summary || {};
  const [showPayment, setShowPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [formError, setFormError] = useState('');

  const hasOutstanding =
    typeof safeSummary.amountNumeric === 'number'
      ? safeSummary.amountNumeric > 0
      : safeSummary.amount !== '₹0';

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (typeof onSyncTransaction !== 'function') {
      return;
    }
    setFormError('');
    try {
      await onSyncTransaction({ paymentAmount: Number(paymentAmount) });
      setPaymentAmount('');
      setShowPayment(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to record payment.');
    }
  };

  return (
    <section
      className="cp-home__card cp-home__finance-card"
      aria-labelledby="cp-home-finance-heading"
    >
      <div className="cp-home__finance-main">
        <div className="cp-home__finance-heading">
          <div className="cp-home__section-heading">
            <WalletIcon />
            <h2 id="cp-home-finance-heading" className="cp-home__section-title">
              Financial Gate
            </h2>
          </div>
          <p className="cp-home__finance-subtitle">
            {safeSummary.description || 'Tuition balance, fee ledger, and transaction sync'}
          </p>
        </div>

        <div className="cp-home__finance-details">
          <span className="cp-home__finance-label">
            {safeSummary.balanceLabel || 'Outstanding Account'}
          </span>
          <p className="cp-home__finance-amount cp-home__tabular">
            {safeSummary.amount || '₹0'}
          </p>
          {safeSummary.dueNote ? (
            <p className="cp-home__finance-meta">{safeSummary.dueNote}</p>
          ) : null}
        </div>
      </div>

      <div className="cp-home__finance-actions">
        <button
          type="button"
          className="cp-home__primary-btn"
          disabled={isSyncing}
          aria-busy={isSyncing}
          onClick={() => {
            if (!isSyncing && typeof onSyncTransaction === 'function') {
              onSyncTransaction({});
            }
          }}
        >
          {isSyncing ? (
            <>
              <span className="cp-home__spinner" aria-hidden="true" />
              <span>Syncing...</span>
            </>
          ) : (
            <>
              <span>{safeSummary.actionLabel || 'Sync Transaction'}</span>
              <ArrowRightIcon />
            </>
          )}
        </button>

        {hasOutstanding && typeof onSyncTransaction === 'function' ? (
          <button
            type="button"
            className="cp-home__text-action cp-home__finance-pay-link"
            onClick={() => {
              setShowPayment((prev) => !prev);
              setFormError('');
            }}
          >
            {showPayment ? 'Cancel payment' : 'Record payment'}
          </button>
        ) : null}
      </div>

      {showPayment ? (
        <form className="cp-home__inline-form cp-home__finance-form" onSubmit={handlePaymentSubmit}>
          <div className="cp-home__finance-form-row">
            <label className="cp-home__field cp-home__finance-field">
              <span className="cp-home__field-label">Payment Amount (₹)</span>
              <input
                type="number"
                min="1"
                step="1"
                className="cp-home__input"
                placeholder="e.g., 10000"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                required
              />
            </label>
            <button
              type="submit"
              className="cp-home__primary-btn cp-home__primary-btn--compact"
              disabled={isSyncing}
            >
              {isSyncing ? 'Applying...' : 'Apply Payment'}
            </button>
          </div>
          {formError ? (
            <p className="cp-home__form-error" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      ) : null}
    </section>
  );
}
