# ADR-010 — Транзакционен email: Resend

**Статус:** Accepted (Engineering, 2026-12-05)
**Отговаря на:** "Кой изпраща password-reset и email-verification писмата?" — изрично оставен отворен в
[ADR-007](ADR-007-backend-hosting.md) ("Отворено за следваща задача") и в `areaflow-api`'s README
("Not yet: ... email verification / password reset (needs a transactional-email provider)"). Решено
заедно с PD-030 (billing/login grilling сесия, 2026-12-05).

## Контекст

- Better Auth (ADR-007) поддържа password-reset flow програмно — `AccountMenu.svelte` вече вика
  `authAdapter.requestPasswordReset(email)` — но изисква включен transactional email provider;
  днес писмото никъде не отива.
- PD-030 добавя нов, по-критичен consumer: email verification преди Stripe checkout (anti-fraud
  gate) — вече не просто "nice to have" password reset, а блокираща стъпка в платения flow.
- Екипът е solo/AI-assisted engineering (ADR-006/007 прецедент, непроменено) — минимален
  setup/operational overhead тежи повече от фийчър пълнота на provider-а.
- Better Auth има документиран, officially поддържан път за свързване на произволен email provider
  през неговите `sendResetPassword`/email-verification hooks — изборът тук е само *кой* provider,
  не нов интеграционен механизъм.

## Решение

**Resend** за всички transactional emails в `areaflow-api` (password reset, email verification).
Изпраща се от Better Auth конфигурацията (`src/auth.ts`) при `requestPasswordReset`/sign-up
verification hook-овете — единствения backend процес, ADR-007. UI/Application слоят не знае за
Resend съществуването; вижда само `AuthAdapter` (23_API.md §4), същата adapter-изолация дисциплина
като `adapters/betterAuth/authAdapter.ts`.

## Отхвърлени алтернативи

| Опция | Защо не |
|-------|---------|
| **AWS SES** | По-нисш-ниво API, повече setup (domain verification, sandbox-to-production заявка) за екип, който няма никакво съществуващо AWS присъствие в стека (ADR-007: Render + Neon + Cloudflare R2, без AWS). |
| **Postmark** | Сравнимо качество по deliverability, но без безплатен tier, подходящ за ранен етап без реален обем. |
| **Собствен SMTP** (напр. през Render/Neon add-on) | Deliverability риск (spam folder) без managed reputation — точно проблема, който managed providers решават вместо продукта. |

## Последствия

- `areaflow-api`: нова env променлива `RESEND_API_KEY` (успоредно на `.env.example`'s вече
  съществуващи `DATABASE_URL`/`BETTER_AUTH_SECRET`/`BETTER_AUTH_URL`/`CORS_ORIGIN`).
- `src/auth.ts` получава `sendResetPassword` и email-verification hooks, изпращащи през Resend SDK.
- PD-030 т.6 (email verification преди Pro checkout) разчита директно на тази имплементация — без
  работещ provider, checkout gate-ът няма с какво да проверява.
- `docs/INDEX.md` §6 се допълва с ред за "transactional email → ADR-010".

## Отворено за следваща задача

Точен verification-token TTL и re-send throttling (Better Auth default vs. custom) — не е решено
тук, Engineering детайл при имплементация.

**Одобрил:** PO, 2026-12-05 (grilling сесия, заедно с PD-030).
