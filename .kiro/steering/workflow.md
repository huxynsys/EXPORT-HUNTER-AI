---
inclusion: always
---

# Workflow (my Phase 6 answers, as rules)

- Mode is Autopilot inside spec tasks: an approved task list counts as the plan, so work through it and report after each task. Outside spec tasks, follow vibe-rules.md and show a plan before touching more than 3 files. Reason: saves time while I still see big unplanned changes.
- You may run terminal commands yourself: installs (after the install check), dev server, tests, builds and git commits. Reason: faster than copy and paste.
- Always ask first before you: deploy to Vercel, push to GitHub, delete or rename files, run anything destructive, or change the live Supabase database. Reason: these are public or hard to undo.
- Explanation level is just the code. Report each task in 1-3 lines: what changed, what you verified and the commit. No tutorials. Reason: I want speed.
- Tests are required for every feature, including UI components and API routes. Reason: I chose strict tests to keep the demo stable.
  - Mock Olostep and Supabase in tests. Reason: no credits spent, and tests stay fast and deterministic.
  - Use `npm run verify:olostep` or one manual search for live checks, sparingly. Reason: live calls cost credits.
- Watch the clock: the deadline is Sunday 10:00am PKT. If a task runs past 20 minutes, stop and offer to cut scope. Reason: keep 30 minutes for polish and the demo video.
- Cut order if time runs short: nice-to-haves first, then animations. Never cut mobile support, tests for the demo flow, or the README. Reason: those are judged.
- Use Kiro skills or MCP tools when they actually help (for example, checking docs). Reason: right tool, no detours.
