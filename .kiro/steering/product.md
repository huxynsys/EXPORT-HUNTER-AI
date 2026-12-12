---
inclusion: always
---

# Product: ExportHunter AI

## Problem
Pakistani exporters (textiles, leather, surgical goods, rice, sports goods) struggle to find real foreign buyers. They pay for B2B directories, send generic emails and get ignored.

## Users
Owners and export managers at small and mid-size Pakistani exporters. They know their product well but have no sales research team.

## Demo flow (the ONE flow that must work end to end)
1. The exporter enters a product ("100% cotton bed linen") and a target country ("Germany"). Optionally, they add their company name and a one-line pitch (MOQ, certifications).
2. They click "Find buyers". A status line shows the agent working: searching the web (Olostep Search), then reading each buyer's site (Olostep Scrapes with LLM extraction).
3. Buyer cards fill in one by one, ranked by fit score. Each card shows the company, city, what they sell, public email or phone, a fit reason and a link to the source page.
4. The exporter clicks a buyer. The card turns dark and an outreach email is drafted from facts on that buyer's site, with the facts listed. The exporter copies it.
5. The search and leads are saved to Supabase when it is configured.

Reason: judges score usefulness and Olostep use. This flow shows both in under 60 seconds of video.

## Must-haves
- The demo flow above, on a public Vercel URL, on mobile and desktop.
- Never invent buyer data. Missing fields show "Not listed". Reason: fake contacts would make the product useless and lose trust.

## Nice-to-haves (only after all must-haves work)
1. Paste your own website URL to prefill product and pitch.
2. A daily re-run that flags new buyers (Olostep schedules or monitors, plus Supabase).
3. CSV export of the buyer list.

## Judging (Olostep "Agents at Work", deadline Sunday 10:00am PKT)
- 70% project: useful, how well it uses Olostep, polish.
- 30% reach: likes, reposts and comments on the demo post on X and LinkedIn tagging @olostep.
- Hand-in: public GitHub repo with a README on how Olostep is used, plus the demo video.
