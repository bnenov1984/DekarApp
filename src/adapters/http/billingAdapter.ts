import type { BillingAdapter, BillingError } from '../../application/ports/billingAdapter.js';
import { type Result, fail, ok } from '../../core/domain/types.js';

// docs/26_ADR/ADR-007 addendum (2026-12-05, Phase 5) — the one file that knows the wire shape of
// the billing endpoint, same adapter-isolation discipline as adapters/http/cloudAdapter.ts and
// adapters/betterAuth/authAdapter.ts. `credentials: 'include'` for the same reason as
// cloudAdapter.ts: auth is the Better Auth session cookie, not a bearer token this adapter
// carries. Checkout is server-initiated (Stripe Checkout, not Stripe.js/Elements) — no
// publishable key or Stripe import belongs anywhere in this frontend.

const baseUrl = import.meta.env.VITE_AUTH_API_URL ?? 'http://localhost:8787';

export class HttpBillingAdapter implements BillingAdapter {
  async startCheckout(interval: 'monthly' | 'annual'): Promise<Result<void, BillingError>> {
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/v1/billing/checkout-session`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval }),
      });
    } catch {
      return fail({ reason: 'NETWORK_ERROR' });
    }

    if (response.status === 403) return fail({ reason: 'EMAIL_NOT_VERIFIED' });
    if (response.status === 409) return fail({ reason: 'ALREADY_PRO' });
    if (!response.ok) return fail({ reason: 'NETWORK_ERROR' });

    const { url } = (await response.json()) as { url: string };
    window.location.href = url; // full-page redirect to Stripe Checkout
    return ok(undefined);
  }
}
