---
inclusion: always
---

# Security rules

- Never hard-code API keys, passwords or tokens. Read secrets from environment variables (OLOSTEP_API_KEY and the Supabase keys). Reason: committed secrets leak, and this repo will be public.
- Call Olostep and Supabase only from server code (API routes, server actions). Never from browser code, and never name a secret variable with a NEXT_PUBLIC_ prefix. Reason: anything in the browser is visible to every visitor.
- Never print secrets in logs or error messages, including request headers. Reason: logs end up in screenshots, demo videos and hosting dashboards.
- Validate all user input on the server (type, length, allowed values) before using it. Reason: input crosses a trust boundary, and it feeds URLs, prompts and queries.
- Use parameterised queries or the Supabase client for all database access. Never build SQL by joining strings. Reason: prevents SQL injection.
- Never disable authentication, CORS or row-level security "just for testing" without telling me first. Reason: temporary holes tend to ship.
- Only fetch URLs that the Olostep API fetches for us. Never fetch user-supplied URLs from our own server. Reason: avoids server-side request forgery.
