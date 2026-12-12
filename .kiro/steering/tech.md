---
inclusion: always
---

# Tech

## Stack (pinned majors; check exact versions at install)
- Node 22, npm. Next.js 16 (App Router) with React 19 and TypeScript 5. Tailwind CSS 4.
- Olostep Node SDK `olostep` 1.x. Supabase `@supabase/supabase-js` 2.x. `zod` 4.x for input validation.
- `server-only` to make Olostep and Supabase modules fail the build if imported in browser code.
- Tests: Vitest, @testing-library/react, @testing-library/jest-dom, jsdom, @vitejs/plugin-react.
- Format and lint: Prettier, ESLint with eslint-config-next.
Reason: one Next.js app keeps UI and server code together, and the key stays on the server.

## How we use Olostep (verified with live calls on Dec 13)
- Find candidates: two `client.searches.create({ query, limit: 10 })` calls in parallel return `links[]` (url, title, description). About 3-4s.
- Enrich and score a buyer: `client.scrapes.create({ url, formats: ['json'], llmExtract: { schema, prompt } })`. Parse `json_content`, which is a JSON string. About 7s.
- Draft email: the same scrape call on the buyer page with an email schema. About 6-10s.
- Prefill: the same scrape call on the exporter's own site (`/api/profile`). About 14s.
- SDK client: 25s timeout and 1 retry, so every route finishes under maxDuration 60.
- We do NOT use Answers for discovery: a live test took 35s and returned unnamed leads. Reason: Search plus Scrapes gave real companies with contacts, faster.
- If `size_exceeded` is true, read the `*_hosted_url` fields instead. Never invent fields; check the SDK types in node_modules/olostep/dist.

## Libraries we will NOT add without asking
UI kits (shadcn, MUI, Chakra), state libraries (Redux, Zustand), ORMs (Prisma, Drizzle), other AI SDKs (OpenAI, Gemini), axios, Playwright or Cypress. Reason: each costs setup time we do not have.

## Commands
- Dev: `npm run dev` (http://localhost:3000)
- Test: `npm test` (Vitest, Olostep and Supabase mocked, no credits used)
- Format and lint: `npm run format`, `npm run lint:fix` (both cached for speed)
- Build: `npm run build`
- Live Olostep check: `npm run verify:olostep` (uses credits; run sparingly)

## Hosting
Vercel. Each API route sets `export const maxDuration = 60`; the Hobby plan allows up to 300s. Set OLOSTEP_API_KEY, SUPABASE_URL and SUPABASE_ANON_KEY in the Vercel dashboard, never in code.
