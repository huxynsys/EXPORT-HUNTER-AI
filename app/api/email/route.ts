import { buildEmailPrompt, toEmailDraft } from "@/lib/email";
import { logError, readJson } from "@/lib/log";
import { allow, tooMany } from "@/lib/rateLimit";
import { extractJson } from "@/lib/olostep";
import { EmailInput, emailExtractSchema, firstIssue } from "@/lib/schemas";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!allow("email", request)) return tooMany();
  const parsed = EmailInput.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: firstIssue(parsed.error) }, { status: 400 });
  }
  const { url, ...context } = parsed.data;
  try {
    const raw = await extractJson(url, emailExtractSchema, buildEmailPrompt(context));
    const draft = raw ? toEmailDraft(raw) : null;
    if (!draft) {
      return Response.json({ error: "Could not draft an email, try again" }, { status: 502 });
    }
    return Response.json({ draft });
  } catch (error) {
    logError("email", error);
    return Response.json({ error: "Could not draft an email, try again" }, { status: 502 });
  }
}
