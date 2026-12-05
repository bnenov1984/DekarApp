import { writable } from 'svelte/store';

// ADR-009 addendum (2026-12-05) — the landing page (src/ui/index.html, static, no JS) links into
// the SPA via `/app/?signin=1[&plan=pro&interval=monthly|annual]` instead of a bare `/app/`.
// Consumed once from App.svelte's onMount (consumeSigninQueryParams), read by AccountMenu.svelte
// to auto-open the panel and, once a session exists, auto-start checkout (billingAdapter.ts).
// A store, not a prop, because AccountMenu sits inside TopBar inside Studio/Home — not a direct
// child of App.svelte — same module-level-store convention as authSession.ts/appState.ts.

export interface CheckoutIntent {
  readonly plan: 'pro';
  readonly interval: 'monthly' | 'annual';
}

export const pendingAccountMenuOpen = writable(false);
export const pendingCheckoutIntent = writable<CheckoutIntent | null>(null);

export function consumeSigninQueryParams(search: string): void {
  const params = new URLSearchParams(search);
  if (params.get('signin') !== '1') return;

  pendingAccountMenuOpen.set(true);
  if (params.get('plan') === 'pro') {
    const interval = params.get('interval') === 'annual' ? 'annual' : 'monthly';
    pendingCheckoutIntent.set({ plan: 'pro', interval });
  }

  // Strip the params so a reload or a shared/bookmarked /app/ URL doesn't re-trigger the panel —
  // a plain history edit, not a navigation.
  window.history.replaceState(null, '', window.location.pathname);
}
