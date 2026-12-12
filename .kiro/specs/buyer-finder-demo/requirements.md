# Requirements: Buyer Finder demo flow

## Introduction
The one demo flow for ExportHunter AI: a Pakistani exporter enters a product and a target country, the agent finds and ranks real foreign buyers with Olostep, and drafts a personalised outreach email for the buyer they pick. Scope: under 6 hours, solo, deployed on Vercel.

## Requirement 1: Search input
**User story:** As an exporter, I want to enter my product and target country, so that the agent knows which buyers to look for.
1. WHEN the page loads THE SYSTEM SHALL show inputs for product (required), target country (required), company name (optional) and pitch (optional), each with a visible label.
2. WHEN the user submits with product or country empty or over 120 characters THE SYSTEM SHALL show an inline error and SHALL NOT call the API.
3. WHEN the server receives a search request THE SYSTEM SHALL validate it again and reply 400 with a readable message if it is invalid.

## Requirement 2: Find candidate buyers
**User story:** As an exporter, I want the agent to search the web for importers and distributors, so that I get real companies.
1. WHEN a valid search is submitted THE SYSTEM SHALL call Olostep Search with a query built from the product and country.
2. THE SYSTEM SHALL drop duplicate domains and non-buyer sites (social media, video, encyclopedias) and keep at most 8 candidates.
3. IF Olostep fails or returns no links THEN THE SYSTEM SHALL show a clear message and a "Try again" action.

## Requirement 3: Enrich and rank buyers
**User story:** As an exporter, I want each buyer's details and a fit reason, so that I know whom to contact first.
1. WHEN candidates are returned THE SYSTEM SHALL scrape each candidate with Olostep LLM extraction, at most 4 at a time.
2. THE SYSTEM SHALL show for each buyer: company, city and country, what they sell, public email and phone, fit score (0-100), fit reason and a source link.
3. IF a field is not on the page THEN THE SYSTEM SHALL show "Not listed" and SHALL NOT invent a value.
4. WHILE enrichment runs THE SYSTEM SHALL show progress in a live status region ("Reading 3 of 8 sites").
5. WHEN each buyer finishes THE SYSTEM SHALL insert it into the list sorted by fit score, highest first.
6. IF one buyer fails THEN THE SYSTEM SHALL mark that card as "Could not read site" and continue with the others.

## Requirement 4: Draft outreach email
**User story:** As an exporter, I want an email that is about the buyer, so that they reply.
1. WHEN the user selects a buyer THE SYSTEM SHALL highlight the card and request a draft from Olostep LLM extraction on that buyer's source page, including the exporter's company name and pitch.
2. THE SYSTEM SHALL show the subject, the body (under 150 words) and the buyer facts used.
3. WHEN the user clicks "Copy" THE SYSTEM SHALL copy the subject and body and confirm it.
4. IF drafting fails THEN THE SYSTEM SHALL show an error with a retry button.

## Requirement 5: Security
1. THE SYSTEM SHALL call Olostep and Supabase only from server code, and SHALL read keys only from environment variables.
2. THE SYSTEM SHALL NOT include secrets in responses, logs or client bundles.
3. WHEN the enrich or email endpoint receives a URL THE SYSTEM SHALL accept only public http or https URLs, and SHALL reject localhost, IP-address hosts and URLs over 2048 characters.

## Requirement 6: Save results
1. WHERE Supabase is configured THE SYSTEM SHALL save each search and its enriched leads.
2. WHERE Supabase is not configured THE SYSTEM SHALL work fully without saving.

## Requirement 7: Responsive, accessible, deployed
1. THE SYSTEM SHALL work from 360px to 1440px wide, with a stacked layout on mobile and a list plus email panel on desktop.
2. THE SYSTEM SHALL be usable by keyboard with visible focus, and SHALL follow .kiro/steering/design.md.
3. THE SYSTEM SHALL run on a public Vercel URL.
