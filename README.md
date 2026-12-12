# ExportHunter AI

ExportHunter AI finds real foreign buyers for Pakistani exporters. You type a product and a target country, and an Olostep-powered agent searches the web, reads each buyer's site, ranks them by fit and drafts an outreach email built on facts from that buyer's own page.

Built for the Olostep "Agents at Work" hackathon.

## How it uses Olostep

| Step | Olostep API | What it does |
|---|---|---|
| Find buyers | `POST /v1/searches` | Searches the web for importers, wholesalers and distributors of the product in the target country. |
| Read and score each buyer | `POST /v1/scrapes` with `llm_extract` | Reads the buyer's page and returns structured JSON: company, city, what they sell, public email and phone, a 0-100 fit score and the reason. |
| Draft outreach | `POST /v1/scrapes` with `llm_extract` | Writes a short cold email that cites specific facts from the buyer's page, and lists those facts. |

All Olostep calls run server-side in Next.js API routes. The API key never reaches the browser.

## Run it locally

Requirements: Node 22 and an Olostep API key.

```bash
npm install
cp .env.example .env    # then add your keys
npm run verify:olostep  # optional: one live scrape of example.com
npm run dev             # http://localhost:3000
npm test
```

Supabase is optional for local runs. Without `SUPABASE_URL`, searches are not saved. To enable saving, run `supabase/schema.sql` in the Supabase SQL editor and set the variables from `.env.example`.

## Deploy

Deploy to Vercel and set `OLOSTEP_API_KEY`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Project Settings > Environment Variables.

## Demo script

_To be filled in before recording._

1.
2.
3.

## Tech

Next.js, TypeScript, Tailwind CSS, Olostep Node SDK, Supabase, Vitest.
