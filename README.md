# ExportHunter AI

**An AI agent that finds real foreign buyers for Pakistani exporters.**

You enter a product and a target country, for example "leather jackets" and "England". An Olostep-powered agent searches the live web, reads each buyer's own website, ranks the companies by fit, and drafts an outreach email built on facts from that buyer's page. Every lead links back to its source, and nothing is invented.

Built solo for the Olostep **Agents at Work** hackathon.

- Repo: https://github.com/huxynsys/EXPORT-HUNTER-AI
- Live demo: _add your Vercel URL here_
- Demo video: _add your X and LinkedIn post links here_

## Contents

- [The problem](#the-problem)
- [What it does](#what-it-does)
- [How it uses Olostep](#how-it-uses-olostep)
- [How a search runs](#how-a-search-runs)
- [Trust and safety](#trust-and-safety)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Configuration](#configuration)
- [Supabase (optional)](#supabase-optional)
- [Tests](#tests)
- [Deploy](#deploy)
- [Demo script](#demo-script)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Tech](#tech)
- [License](#license)

## The problem

Small Pakistani exporters of textiles, leather, rice, surgical goods and sports goods make products the world buys, but they have no sales research team. Finding a buyer abroad usually means paid B2B directories with outdated lists, followed by generic emails that rarely get a reply.

ExportHunter does the research a sales analyst would do: who sells this kind of product in my target market, are they a real buyer, how do I reach them, and what should I say?

## What it does

1. **Optional: read your own site.** Paste your website and click "Read my site". The agent fills in your company, main product, MOQ, certifications and history.
2. **Search.** Enter a product and a target country, or pick one of the examples.
3. **Watch buyers arrive.** Cards appear as each site is read, ranked by fit score, with a live status line ("Reading 3 of 10 buyer sites...").
4. **Check the details.** Each card shows the company, city and country, what they sell, a public email and phone, the fit score, a one-sentence reason and a link to the source page. Anything not on the page shows "Not listed".
5. **Draft the email.** Click "Draft email" on a buyer. You get a subject, a short body, and the facts from their site that the email uses. Copy it, or open it in your email app when a contact address is listed.

Directories, sites that are not buyers, and results with a fit score under 30 move to a collapsed "Other results" list, so the main list stays focused.

The app has three pages:

| Page | Address | Purpose |
|---|---|---|
| Find buyers | `/` | The agent: form, ranked buyers, email panel |
| How it works | `/how-it-works` | Agent steps, how to use it, how to read the fit score, tips |
| About | `/about` | The problem, the four steps with the Olostep API for each, trust rules |

## How it uses Olostep

Olostep does all of the web work: search, page reading and structured extraction. There is no other AI provider and no other API key for the agent.

| Step | Olostep API | What it does |
|---|---|---|
| 1. Know the exporter (optional) | `POST /v1/scrapes` with `llm_extract` | Reads the exporter's own website and returns company, main product, MOQ, certifications and a strengths sentence. |
| 2. Find buyers | `POST /v1/searches` | Runs two buyer-focused queries in parallel, for example "cotton bed linen importers distributors in Germany" and "cotton bed linen wholesale company Germany". Results are interleaved, deduplicated by domain, and filtered. |
| 3. Qualify each buyer | `POST /v1/scrapes` with `llm_extract` | Reads each buyer site, 4 at a time, and returns structured JSON: company, city, country, what they sell, public email and phone, a buyer flag, a 0-100 fit score and a one-sentence reason. |
| 4. Write the outreach | `POST /v1/scrapes` with `llm_extract` | Reads the chosen buyer's page and writes a short cold email that cites specific facts from it, plus the list of facts used. |

How the integration follows the Olostep rules:

- **Bearer auth, server-side only.** The key is read from `OLOSTEP_API_KEY` in `lib/olostep.ts`, which imports `server-only`. It is never sent to the browser.
- **Official SDK.** The `olostep` Node package, configured with a 25 second timeout and one retry so every route finishes inside its 60 second limit.
- **`json_content` is a string.** `lib/json.ts` parses it safely and returns `null` on bad output.
- **`size_exceeded`.** When true, the app reads the hosted copy (`json_hosted_url`) instead.
- **Prompts forbid guessing.** Each prompt tells Olostep to use only facts stated on the page and to leave a field empty otherwise.

```ts
// lib/olostep.ts (simplified)
const scrape = await client.scrapes.create({
  url,
  formats: ["json"],
  llmExtract: { schema: leadExtractSchema, prompt: buildLeadPrompt({ product, country, pitch }) },
});
const lead = toLead(url, parseJsonContent(scrape.json_content));
```

**Why Search plus Scrapes, not Answers.** We tested Olostep Answers for buyer discovery. It took about 35 seconds and returned unnamed leads taken from a B2B marketplace. Search plus Scrapes returned real companies with contacts, so that is what the agent uses.

Typical timings measured on live calls: search 3-4 s, one buyer site 5-15 s, an email draft 4-10 s, a full run of 10 sites 15-40 s.

## How a search runs

1. The browser sends `{ product, country, company, pitch }` to `/api/search`.
2. The route validates the input, runs two Olostep searches in parallel, and keeps up to 10 candidate sites after filtering.
3. The browser calls `/api/enrich` for each candidate, 4 at a time. Each card fills in as its result arrives.
4. Cards are sorted by fit score, then pending, then failed. One failed site never stops the others.
5. Clicking "Draft email" calls `/api/email` for that buyer. A new search cancels any draft still loading from the old one.

Search filtering (`lib/search.ts`) removes social networks, video sites, encyclopedias, Q&A sites, retail marketplaces, B2B marketplaces and trade-statistics sites, and keeps one result per domain.

## Trust and safety

- **No invented data.** `toLead` only trims, nulls or clamps values. Placeholder text such as "N/A" or "unknown" becomes `null`, and invalid emails are dropped.
- **Every lead has a source.** Each card links to the page it came from.
- **Keys stay on the server.** Olostep and Supabase run only in route handlers. The production client bundle was checked and contains no key.
- **Input validation.** zod schemas check every route's input on the server, and the form uses the same schema.
- **URL guard.** Only public http(s) URLs are accepted. Localhost, IP addresses, internal hostnames, trailing-dot tricks, URLs with credentials and URLs over 2048 characters are rejected.
- **Safe errors and logs.** Routes return generic messages. Logs keep only the first line of an error, never request bodies, headers or keys.
- **Rate limits.** A per-IP limit protects the public demo's Olostep credits: 8 searches, 100 buyer reads, 30 emails and 8 site prefills per 10 minutes.
- **Write-only database access.** Saved searches can be inserted with the public key but not read, changed or deleted (see [Supabase](#supabase-optional)).

## Architecture

```
Browser (Next.js, React 19)
  /api/profile  -> Olostep Scrape + LLM extract (exporter's site)
  /api/search   -> Olostep Search x2 -> filtered buyer sites   -> Supabase: searches
  /api/enrich   -> Olostep Scrape + LLM extract (each buyer)    -> Supabase: leads
  /api/email    -> Olostep Scrape + LLM extract (chosen buyer)
```

Route handlers stay thin: validate, call a function in `lib/`, return JSON. Logic lives in `lib/` so it can be unit tested without the network.

## Project structure

```
app/
  page.tsx                  Find buyers page
  how-it-works/page.tsx     How it works page
  about/page.tsx            About page
  api/search|enrich|email|profile/route.ts   The four API routes
components/                 SearchForm, BuyerFinder, BuyerCard, EmailPanel,
                            StatusLine, SiteHeader, SiteFooter
lib/
  olostep.ts                The only file that talks to Olostep (server-only)
  db.ts                     The only file that talks to Supabase (server-only)
  schemas.ts                zod input schemas and Olostep JSON schemas
  search.ts, enrich.ts, email.ts, profile.ts   Queries, prompts, normalising results
  rows.ts, runPool.ts, api.ts                  Sorting, concurrency, browser fetch helper
  url.ts, rateLimit.ts, log.ts, json.ts        Safety helpers
supabase/schema.sql         Tables and insert-only row-level security
scripts/verify-olostep.mjs  Live check of your API key
```

Tests sit next to the code they cover, for example `lib/search.test.ts`.

## Run it locally

Requirements: Node 22 and an Olostep API key.

```bash
npm install
cp .env.example .env    # then add your keys
npm run verify:olostep  # optional: one live scrape of example.com
npm run dev             # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Run all tests once |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run verify:olostep` | One live `POST /v1/scrapes` call with your key (uses credits) |

## Configuration

| Variable | Required | What it is |
|---|---|---|
| `OLOSTEP_API_KEY` | Yes | Olostep API key, server-side only |
| `SUPABASE_URL` | No | Supabase project URL, to save searches and leads |
| `SUPABASE_ANON_KEY` | No | Supabase anon (or publishable) key, server-side only |

Do not add a `NEXT_PUBLIC_` prefix to any of these. `.env` is git-ignored, and `.env.example` lists the names with dummy values.

## Supabase (optional)

Without Supabase the app works fully and simply does not save anything. To turn saving on:

1. Create a Supabase project and put `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env`.
2. Run `supabase/schema.sql` once in the Supabase SQL editor.

The schema creates `searches` and `leads` tables with row-level security that allows **inserts only** for the anon role. The public key cannot read, change or delete saved data. IDs are generated by the server, so no read-back is needed. Saving is best effort with a 3 second timeout, and a failed save never blocks a search.

## Tests

```bash
npm test
```

162 tests across 27 files, using Vitest and Testing Library. They cover input schemas, the URL guard, search filtering, lead and email parsing, rate limiting, the database layer, all four API routes, every UI component, and the full search-to-email flow in the browser. Olostep and Supabase are mocked, so tests use no credits and need no network.

## Deploy

Deploy to Vercel and set `OLOSTEP_API_KEY`, `SUPABASE_URL` and `SUPABASE_ANON_KEY` in Project Settings > Environment Variables, then redeploy. Each API route sets `maxDuration = 60`.

## Demo script

A run takes about a minute.

1. Open the Find buyers page. Point out the form and the example chips.
2. Optional: paste an exporter website and click "Read my site" to show the form filling itself in.
3. Enter **leather products** and **England**, then click "Find buyers".
4. Show the status line while buyer cards fill in one by one, ranked by fit score.
5. Open a top card: the reason, public email, and the source link. Point at a "Not listed" field to show nothing is invented.
6. Click "Draft email". Show the subject, the body and the "Facts used from their site" list, then click "Copy email".
7. Open "Other results" to show how directories and weak matches were set aside.
8. Close on the How it works page: Olostep Search and Scrapes do the web work.

## Limitations

- Results depend on what is public on the web. Some sites block reading or hide contacts, and those cards show "Could not read site" or "Not listed".
- The fit score is an AI judgement of one page. Treat it as a ranking, and open the source link before you write.
- The rate limiter is in memory and per server instance, so it caps abuse rather than enforcing a global quota.
- There are no user accounts. Saved searches are write-only and cannot be viewed in the app.

## Roadmap

- CSV export of the buyer list.
- A daily re-run that flags new buyers, using Olostep scheduling and the saved leads.
- Sector presets for leather, textiles, rice and surgical goods.

## Tech

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Olostep Node SDK, Supabase, zod, Vitest and Testing Library.

## License

MIT, see [LICENSE](LICENSE).
