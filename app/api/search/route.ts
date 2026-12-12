import { saveSearch } from "@/lib/db";
import { logError, readJson } from "@/lib/log";
import { allow, tooMany } from "@/lib/rateLimit";
import { searchWeb } from "@/lib/olostep";
import { SearchInput, firstIssue, type Candidate } from "@/lib/schemas";
import { SEARCH_LIMIT, buildSearchQueries, filterCandidates, interleave } from "@/lib/search";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!allow("search", request)) return tooMany();
  const parsed = SearchInput.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: firstIssue(parsed.error) }, { status: 400 });
  }
  const { product, country } = parsed.data;
  const queries = buildSearchQueries(product, country);

  const results = await Promise.allSettled(queries.map((q) => searchWeb(q, SEARCH_LIMIT)));
  const lists: Candidate[][] = [];
  for (const r of results) {
    if (r.status === "fulfilled") lists.push(r.value);
    else logError("search", r.reason);
  }
  if (lists.length === 0) {
    return Response.json({ error: "Search service failed, try again" }, { status: 502 });
  }
  const candidates = filterCandidates(interleave(lists));
  const id = crypto.randomUUID();
  const saved = await saveSearch({ id, ...parsed.data });
  // Only hand out a searchId that exists in the database, so leads can link to it.
  return Response.json({ queries, candidates, searchId: saved ? id : null });
}
