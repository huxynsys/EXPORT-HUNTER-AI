# ExportHunter AI

ExportHunter AI finds real foreign buyers for Pakistani exporters. You type a product and a target country, and an Olostep-powered agent searches the web, reads each buyer's site, ranks them by fit, and drafts an outreach email built on facts from that buyer's own page.

Built for the Olostep **Agents at Work** hackathon.

## The problem

Small Pakistani exporters (textiles, rice, surgical goods, leather, sports goods) have great products but no sales research team. They pay for B2B directories, send generic emails and rarely hear back. ExportHunter does the research a sales analyst would do, in under a minute.

## How it uses Olostep

Olostep does all of the web work. There is no other AI provider and no other API key.

| Step | Olostep API | What it does |
|---|---|---|
| 1. Know the exporter (optional) | `POST /v1/scrapes` with `llm_extract` | Reads the exporter's own website and fills in their company, main product, MOQ, certifications and history. |
| 2. Find buyers | `POST /v1/searches` | Runs two buyer-focused queries in parallel, for example "cotton bed linen importers distributors in Germany". Results are merged, deduplicated by domain, and directories, marketplaces and social sites are removed. |
| 3. Qualify each buyer | `POST /v1/scrapes` with `llm_extract` | Reads each buyer site (4 in parallel) and returns structured JSON: company, city, country, what they sell, public email and phone, a 0-100 fit score and a one-sentence reason. |
| 4. Write the outreach | `POST /v1/scrapes` with `llm_extract` | Writes a short cold email that cites two specific facts from the buyer's page, and lists the facts it used. |

Extraction prompts tell Olostep to use only facts on the page. Missing fields stay empty and the UI shows "Not listed", so the app never invents a contact.

Code: `lib/olostep.ts` (the only file that talks to Olostep), with the prompts and JSON schemas in `lib/enrich.ts`, `lib/email.ts`, `lib/profile.ts` and `lib/schemas.ts`.

```ts
// lib/olostep.ts (simplified)
const scrape = await client.scrapes.create({
  url,
  formats: ["json"],
  llmExtract: { schema: leadExtractSchema, prompt: buildLeadPrompt({ product, country, pitch }) },
});
const lead = toLead(url, parseJsonContent(scrape.json_content));
```

We also tested Olostep Answers for buyer discovery. It took 35s and returned unnamed leads, so we use Search plus Scrapes, which gave real companies with contacts in about 15-40s.

## Architecture

```
Browser (Next.js page)
  /api/profile  -> Olostep Scrape + LLM extract (exporter site)
  /api/search   -> Olostep Search x2 -> filtered buyer sites   -> Supabase: searches
  /api/enrich   -> Olostep Scrape + LLM extract (per buyer)   -> Supabase: leads
  /api/email    -> Olostep Scrape + LLM extract (chosen buyer)
```

All Olostep and Supabase calls run on the server in Next.js route handlers. Keys never reach the browser. Inputs are validated with zod, and only public http(s) URLs are accepted.

## Run it locally

Requirements: Node 22 and an Olostep API key.

```bash
npm install
cp .env.example .env    # then add your keys
npm run verify:olostep  # optional: one live scrape of example.com
npm run dev             # http://localhost:3000
```

| Variable | Required | What it is |
|---|---|---|
| `OLOSTEP_API_KEY` | Yes | Olostep API key, server-side only |
| `SUPABASE_URL` | No | Supabase project URL, to save searches and leads |
| `SUPABASE_ANON_KEY` | No | Supabase anon (or publishable) key, server-side only |

Saving to Supabase is optional. To turn it on, run `supabase/schema.sql` once in the Supabase SQL editor. Row-level security allows inserts only, so saved data cannot be read, changed or deleted with the anon key.

## Tests

```bash
npm test        # Vitest: lib logic, API routes and UI components (Olostep and Supabase mocked)
npm run lint
npm run build
```

## Deploy

Deploy to Vercel and set the variables above in Project Settings > Environment Variables.

## Demo script

_To be filled in before recording._

1.
2.
3.

## Tech

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Olostep Node SDK, Supabase, zod, Vitest and Testing Library.

## License

MIT, see [LICENSE](LICENSE).
