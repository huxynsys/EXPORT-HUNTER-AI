# Design: Buyer Finder demo flow

## Overview
A single Next.js 16 app. The browser runs the agent loop: it calls three thin API routes, and each route makes one Olostep call on the server. Splitting the work into short calls keeps every function well under Vercel limits, and lets cards appear one by one in the demo.

```
Browser (app/page.tsx)
  1. POST /api/search {product, country}        -> Olostep searches.create        -> candidates[] (<= 8)
  2. POST /api/enrich {url, product, country}   -> Olostep scrapes.create + llmExtract -> Lead   (x N, 4 at a time)
  3. POST /api/email  {url, lead, company, pitch} -> Olostep scrapes.create + llmExtract -> EmailDraft
  (search and enrich also save to Supabase when configured)
```

Timings from live calls on Dec 13: Search took about 12s, and each scrape with extraction took about 7s. A full run of 8 buyers should take about 25-30s.

## Data models (lib/schemas.ts)
- `SearchInput`: product (2-120 characters), country (2-60), company (0-80, optional), pitch (0-300, optional).
- `Candidate`: url, title, description.
- `Lead`: url, company, city, country, sells, email, phone, isBuyer (boolean), fitScore (0-100 integer), whyFit, status (`ok` or `error`). A missing string becomes `null`, and the UI shows "Not listed".
- `EmailDraft`: subject, body, hooks (string[]).
- Olostep JSON schemas (`leadExtractSchema`, `emailExtractSchema`) are plain JSON Schema objects passed to `llmExtract.schema`.

## Key logic (lib/)
- `buildSearchQuery(product, country)` returns `"<product> importers wholesalers distributors in <country>"`.
- `filterCandidates(links)` drops social, video and encyclopedia domains and duplicate hostnames, and keeps the first 8.
- `parseJsonContent(str)` parses the stringified JSON inside a try/catch and returns `null` on failure.
- `toLead(url, raw)` normalises fields, trims empty strings to `null`, and clamps and rounds the score. It never fills values that are not present.
- `buildLeadPrompt`, `buildEmailPrompt` contain the exporter context. The prompt says to use only facts on the page.
- `runPool(items, limit, worker, onEach)` is a small concurrency limiter for the parallel enrich calls, with no dependency.
- `isPublicHttpUrl(url)` accepts http and https only, and rejects localhost, IP-address hosts and URLs over 2048 characters.

## Error handling
- Invalid input gets a 400 with `{ error }`. An Olostep failure gets a 502 with `{ error: "Search service failed, try again" }`. The real error is logged server-side without headers or keys.
- If `size_exceeded` is true, read `json_hosted_url`. If that is missing, treat the result as an error for that lead.
- If one enrich call fails, only that card shows an error state.

## Supabase (supabase/schema.sql)
- `searches(id uuid pk, product, country, company, created_at)`
- `leads(id uuid pk, search_id fk, url, company, city, country, sells, email, phone, fit_score, why_fit, created_at)`
- RLS is enabled with no public policies. Only the server uses the service role key. `lib/db.ts` returns a no-op saver when the environment variables are missing.

## UI (components/)
- `SearchForm`, `StatusLine` (an aria-live region), `BuyerList`, `BuyerCard` (selectable, with a dark selected state) and `EmailPanel` (subject, body, hooks, Copy, retry).
- Layout: stacked on mobile. On lg and up, the list sits left and a sticky email panel sits right. Tokens come from design.md.

## Testing
- Vitest with jsdom. Olostep and Supabase are mocked with `vi.mock('@/lib/olostep')` and `vi.mock('@/lib/db')`.
- Unit tests for each lib function. Route tests import `POST` and call it with a `Request`. Component tests use Testing Library and cover labels, states and keyboard use.
- One manual live run locally before deploy. It costs credits, so we do it once.
