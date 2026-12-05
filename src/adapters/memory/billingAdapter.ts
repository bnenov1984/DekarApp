import type { BillingAdapter, BillingError } from '../../application/ports/billingAdapter.js';
import { type Result, fail, ok } from '../../core/domain/types.js';

// docs/22_TDD.md §7 — the fake for BillingAdapter's contract suite (../billingAdapter.contract.js).
// No real Stripe/network involved; the three states a caller must handle (success,
// EMAIL_NOT_VERIFIED, ALREADY_PRO) are driven directly by this fake's own settable fields, same
// shape as InMemoryAuthAdapter standing in for a real Better Auth server.

export class InMemoryBillingAdapter implements BillingAdapter {
  emailVerified = true;
  alreadyPro = false;
  lastCheckoutUrl: string | null = null;

  async startCheckout(_interval: 'monthly' | 'annual'): Promise<Result<void, BillingError>> {
    if (!this.emailVerified) return fail({ reason: 'EMAIL_NOT_VERIFIED' });
    if (this.alreadyPro) return fail({ reason: 'ALREADY_PRO' });
    this.lastCheckoutUrl = 'https://checkout.stripe.com/fake-session';
    return ok(undefined);
  }
}
