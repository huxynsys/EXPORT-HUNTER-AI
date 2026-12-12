---
inclusion: always
---

# Structure

```
app/
  layout.tsx, page.tsx, globals.css   page shell, fonts, design tokens
  api/search/route.ts                 POST: Olostep Search -> candidate buyer sites
  api/enrich/route.ts                 POST: Olostep Scrape + LLM extract -> one scored lead
  api/email/route.ts                  POST: Olostep Scrape + LLM extract -> outreach email
  api/profile/route.ts                POST: Olostep Scrape + LLM extract -> exporter profile
components/                           client UI (SearchForm, BuyerCard, BuyerList, EmailPanel)
lib/                                  server and shared logic
  olostep.ts                          the only place that creates the Olostep client (server-only)
  db.ts                               the only place that creates the Supabase client (server-only, anon key, insert-only)
  schemas.ts                          zod input schemas and Olostep JSON schemas
  search.ts, enrich.ts, email.ts, profile.ts  pure logic: queries, prompts, normalise results
supabase/schema.sql                   tables, run once in the Supabase SQL editor
scripts/verify-olostep.mjs            live smoke test for the API key
```
Reason: one obvious home per concern means less searching and fewer duplicate helpers.

## Naming
- Components: PascalCase files and exports (`BuyerCard.tsx`). Reason: React convention.
- lib files and functions: camelCase (`buildSearchQuery`). Types: PascalCase (`Lead`).
- Tests sit next to the code: `lib/search.test.ts`, `components/BuyerCard.test.tsx`, `app/api/search/route.test.ts`. Reason: easy to find, and easy to see what lacks a test.

## Where new code goes
- New UI piece: `components/`. New page: `app/<route>/page.tsx`.
- New API endpoint: `app/api/<name>/route.ts`, with validation in `lib/schemas.ts` and logic in `lib/`.
- Anything that touches a secret goes in `lib/` with `import 'server-only'`. Reason: a build error beats a leaked key.
- Route handlers stay thin: validate, call lib, return JSON. Reason: logic in lib is easy to unit test.
