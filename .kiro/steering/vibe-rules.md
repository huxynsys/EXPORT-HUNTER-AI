---
inclusion: always
---

# Vibe rules

- Make small changes. Before touching more than 3 files, show a short plan and wait for my OK. Reason: small diffs are easy to review and undo, and I have under 6 hours.
- Never add a dependency without asking. Suggest only packages that exist and are widely used, and say why each is needed. Reason: invented or obscure packages break installs and add supply-chain risk.
- Never delete or rename files, or change a public API, without asking. Reason: other code and my demo may depend on them.
- The app must still run after every change. Reason: a broken app at any moment can cost the demo.
- Add or update a test for any logic you write. Reason: it catches regressions without me re-testing by hand.
- Never say "done" or "this should work" without verifying. State exactly what you checked. Reason: unverified claims hide bugs until demo time.
- Never invent data, API responses or library functions. If unsure something exists, say so, and check the docs (docs.olostep.com for Olostep). Reason: invented APIs waste hours.
- If the same problem fails twice, stop. Summarise what you tried, give me two different options and wait. Reason: repeating a failing approach burns time.
- When something is ambiguous, ask one short question instead of guessing. Reason: a wrong guess costs more than a question.
- Commit after each verified, meaningful change (a working feature, fix, test, config or docs step), with a Conventional Commits message that says why. Never commit broken work or secrets, and never push without asking. Reason: small good commits give safe undo points before the demo.
- Act on a hook only when its condition applies (for example, files actually changed). Otherwise skip it silently. Reason: saves time without skipping any needed check.

# Terminal use

- You may run terminal commands yourself (installs, dev server, tests). Reason: it is faster, and I review the results.
- Still ask before destructive commands (deleting files, force-push, dropping data) and before deploys. Reason: these are hard to reverse.
