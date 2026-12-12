import { logError, readJson } from "@/lib/log";
import { searchWeb } from "@/lib/olostep";
import { SearchInput, firstIssue } from "@/lib/schemas";
import { SEARCH_LIMIT, buildSearchQuery, filterCandidates } from "@/lib/search";

export const maxDuration = 60;

export async function POST(request: Request) {
  const parsed = SearchInput.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: firstIssue(parsed.error) }, { status: 400 });
  }
  const { product, country } = parsed.data;
  const query = buildSearchQuery(product, country);
  try {
    const links = await searchWeb(query, SEARCH_LIMIT);
    return Response.json({ query, candidates: filterCandidates(links) });
  } catch (error) {
    logError("search", error);
    return Response.json({ error: "Search service failed, try again" }, { status: 502 });
  }
}
