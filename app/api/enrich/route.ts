import { saveLead } from "@/lib/db";
import { buildLeadPrompt, toLead } from "@/lib/enrich";
import { logError, readJson } from "@/lib/log";
import { allow, tooMany } from "@/lib/rateLimit";
import { extractJson } from "@/lib/olostep";
import { EnrichInput, firstIssue, leadExtractSchema } from "@/lib/schemas";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!allow("enrich", request)) return tooMany();
  const parsed = EnrichInput.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: firstIssue(parsed.error) }, { status: 400 });
  }
  const { url, product, country, pitch, searchId } = parsed.data;
  try {
    const raw = await extractJson(
      url,
      leadExtractSchema,
      buildLeadPrompt({ product, country, pitch }),
    );
    if (!raw) {
      return Response.json({ error: "Could not read site" }, { status: 502 });
    }
    const lead = toLead(url, raw);
    if (searchId) await saveLead(searchId, lead);
    return Response.json({ lead });
  } catch (error) {
    logError("enrich", error);
    return Response.json({ error: "Could not read site" }, { status: 502 });
  }
}
