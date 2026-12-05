import { describe, expect, it } from 'vitest';
import type { BillingAdapter } from '../application/ports/billingAdapter.js';

// docs/22_TDD.md §7 — one contract suite, meant to run against every BillingAdapter
// implementation. Today only one exists to run it against: the in-memory fake
// (memory/billingAdapter.ts). The real implementation (adapters/http/billingAdapter.ts) talks to
// a live areaflow-api instance (docs/26_ADR/ADR-007 addendum) that doesn't exist in this test
// environment — the same position authAdapter.contract.ts/cloudAdapter.contract.ts are already
// in. Unlike those two ports, BillingAdapter exposes a single method with no way to construct
// server-side states (already-Pro, unverified email) through the port itself — those branches
// are fake-specific behavior, exercised in memory/billingAdapter.test.ts instead, not here.

export function runBillingAdapterContractTests(makeAdapter: () => BillingAdapter): void {
  describe('BillingAdapter contract', () => {
    it('resolves ok for the default (verified, non-Pro) case', async () => {
      const billing = makeAdapter();
      const result = await billing.startCheckout('monthly');
      expect(result.ok).toBe(true);
    });
  });
}
