# Implementation Plan: Buyer Finder demo flow

Budget: about 4 hours of required tasks (10-15 minutes each), leaving buffer and 30 minutes for polish and the demo video. The app must run, and `npm test` must pass, after every task. Tasks marked `*` are optional nice-to-haves.

- [x] 1. Scaffold Next.js 16 app into this repo
  - Ask before installing: next, react, react-dom, typescript, tailwindcss 4, zod, server-only, @supabase/supabase-js, vitest, @vitejs/plugin-react, jsdom, @testing-library/react, @testing-library/jest-dom, prettier, eslint-config-next
  - Keep the existing .gitignore, .env.example and scripts/. Add the scripts test, format, lint:fix and verify:olostep
  - Configure Vitest (jsdom, `@/` alias) and add one smoke test
  - _Requirements: 7.3_

- [x] 2. Design tokens, font and page shell
  - Tailwind @theme tokens from design.md, Space Grotesk, grid background, header with logo and pill nav, hero heading
  - Test: the page renders the heading and main landmark
  - _Requirements: 7.1, 7.2_

- [x] 3. Input schemas and URL guard
  - lib/schemas.ts (SearchInput, EnrichInput, EmailInput, Lead and EmailDraft types, Olostep JSON schemas), lib/url.ts isPublicHttpUrl
  - Tests: valid and invalid inputs, length limits, localhost, IP and non-http URLs
  - _Requirements: 1.2, 1.3, 5.3_

- [x] 4. Olostep client and search logic
  - lib/olostep.ts (server-only, reads OLOSTEP_API_KEY), lib/search.ts buildSearchQueries (two phrasings), interleave and filterCandidates
  - Tests: query text, duplicate domains, blocked domains, limit of 10
  - _Requirements: 2.1, 2.2, 5.1_

- [x] 5. POST /api/search route
  - Validate, call searches.create, filter, return candidates. Return 400 or 502 with safe messages. Set maxDuration = 60
  - Tests: mocked Olostep, success, invalid input, Olostep error, no links
  - _Requirements: 1.3, 2.1, 2.3, 5.2_

- [x] 6. Lead extraction logic
  - lib/enrich.ts buildLeadPrompt, parseJsonContent and toLead (null for missing values, clamped score)
  - Tests: bad JSON, missing fields stay null, score clamping, no invented values
  - _Requirements: 3.2, 3.3_

- [x] 7. POST /api/enrich route
  - Validate and guard the URL, call scrapes.create with llmExtract, handle size_exceeded, return a Lead
  - Tests: mocked Olostep, success, blocked URL, Olostep error, size_exceeded
  - _Requirements: 3.1, 3.6, 5.3_

- [x] 8. SearchForm component
  - Labels, inline validation, disabled while running, submit callback
  - Tests: labels, empty-field errors, no submit when invalid, keyboard submit
  - _Requirements: 1.1, 1.2, 7.2_

- [x] 9. BuyerCard and BuyerList components
  - All fields, "Not listed", fit badge with number, source link, error state, dark selected state, keyboard select
  - Tests: renders fields, Not listed, error card, selection with Enter and click, sorted order
  - _Requirements: 3.2, 3.3, 3.5, 3.6, 7.2_

- [x] 10. Agent loop on the page
  - lib/runPool.ts (concurrency 4). The page wires search, then enrich, inserts sorted cards and updates StatusLine (aria-live)
  - Tests: runPool limit and order; the page flow with mocked fetch shows progress, sorted cards and one failed card
  - _Requirements: 2.3, 3.1, 3.4, 3.5, 3.6_

- [x] 11. Email drafting: logic and POST /api/email
  - lib/email.ts buildEmailPrompt and parse. The route validates, guards the URL, calls scrapes.create with emailExtractSchema
  - Tests: prompt includes company and pitch, route success and error, body word limit enforced in the prompt
  - _Requirements: 4.1, 4.2, 5.3_

- [x] 12. EmailPanel component and selection wiring
  - Loading, subject, body, hooks list, Copy with confirmation, error with retry
  - Tests: renders draft, copy calls the clipboard and confirms, retry on error
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 13. Responsive layout and empty/error states
  - Mobile stacked layout from 360px, desktop split with a sticky panel, empty state, "Try again"
  - Tests: empty state, try again resets, panel renders under the selected card on mobile
  - _Requirements: 2.3, 7.1_

- [x] 14. Checkpoint: live local run
  - One real search (for example cotton bed linen, Germany), fix any real-data issues, `npm test` and `npm run build` pass
  - _Requirements: 2.1, 2.2, 3.1, 3.2, 3.5, 4.1, 4.2_

- [x] 15. Supabase saving
  - Needs you: create a Supabase project, run supabase/schema.sql, put SUPABASE_URL and SUPABASE_ANON_KEY in .env
  - lib/db.ts (server-only, anon key, insert-only RLS, server-generated ids, no-op without env), save the search in /api/search and leads in /api/enrich. Save failures never break the flow
  - Tests: mocked client called with the right rows, no-op without env, save error ignored
  - _Requirements: 6.1, 6.2_

- [x] 16. README and repo polish
  - Final Olostep section, screenshots placeholder, env table, MIT license. Check that no secrets are in git history
  - _Requirements: 5.1_

- [ ] 17. Deploy to Vercel (done by you)
  - Set OLOSTEP_API_KEY, SUPABASE_URL and SUPABASE_ANON_KEY in Vercel, deploy, test on desktop and a phone
  - _Requirements: 7.3_

- [x] 18. Final checkpoint: reviewer agent pass and fixes
  - Run the reviewer agent, fix the "must fix" items, run tests and build, then redeploy
  - _Requirements: 5.1, 5.2, 5.3, 7.1, 7.2_

- [x]* 19. Prefill from your website URL
  - Scrape the exporter site with llmExtract (products, certifications, MOQ) to fill the form. Tests: mocked route and form prefill
  - _Requirements: 1.1_

- [ ]* 20. CSV export of the buyer list
  - Client-side CSV with proper escaping. Tests: escaping of commas, quotes and newlines
  - _Requirements: 3.2_

- [ ]* 21. Daily re-run that flags new buyers
  - Check the Olostep schedules and monitors docs first. Compare against saved leads in Supabase and mark new ones
  - _Requirements: 6.1_
