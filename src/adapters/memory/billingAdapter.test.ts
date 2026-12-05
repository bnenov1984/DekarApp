import { describe, expect, it } from 'vitest';
import { runBillingAdapterContractTests } from '../billingAdapter.contract.js';
import { InMemoryBillingAdapter } from './billingAdapter.js';

runBillingAdapterContractTests(() => new InMemoryBillingAdapter());

describe('InMemoryBillingAdapter', () => {
  it('rejects with EMAIL_NOT_VERIFIED when configured unverified', async () => {
    const billing = new InMemoryBillingAdapter();
    billing.emailVerified = false;
    const result = await billing.startCheckout('monthly');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason.reason).toBe('EMAIL_NOT_VERIFIED');
  });

  it('rejects with ALREADY_PRO when configured already-Pro', async () => {
    const billing = new InMemoryBillingAdapter();
    billing.alreadyPro = true;
    const result = await billing.startCheckout('annual');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason.reason).toBe('ALREADY_PRO');
  });
});
