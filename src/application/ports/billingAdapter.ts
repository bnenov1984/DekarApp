import type { Result } from '../../core/domain/types.js';

// docs/05_PRODUCT_DECISIONS.md PD-030 / docs/26_ADR/ADR-007 addendum (2026-12-05, Phase 5) — a
// port, not an implementation, same construction rule as every other file in this directory.
// Billing is a distinct bounded context from Cloud Sync (AuthAdapter/CloudAdapter already exist)
// — the backend mirrors this with a separate `billingProfile` table, not fields bolted onto the
// user/account tables.

export type BillingErrorReason = 'ALREADY_PRO' | 'EMAIL_NOT_VERIFIED' | 'NETWORK_ERROR';

export interface BillingError {
  readonly reason: BillingErrorReason;
}

export interface BillingAdapter {
  /** On success, redirects the browser to Stripe Checkout (a full-page navigation) — the
   * Promise resolving `ok` is a formality for callers/tests, since a real successful redirect
   * never returns control to this tab's JS. */
  startCheckout(interval: 'monthly' | 'annual'): Promise<Result<void, BillingError>>;
}
