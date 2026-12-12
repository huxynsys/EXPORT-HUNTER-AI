import { z } from "zod";
import { logError, readJson } from "@/lib/log";
import { allow, tooMany } from "@/lib/rateLimit";
import { extractJson } from "@/lib/olostep";
import { buildProfilePrompt, profileExtractSchema, toProfile } from "@/lib/profile";
import { firstIssue } from "@/lib/schemas";
import { isPublicHttpUrl } from "@/lib/url";

export const maxDuration = 60;

const ProfileInput = z.object({
  url: z.string().trim().refine(isPublicHttpUrl, { message: "Must be a public http(s) URL" }),
});

export async function POST(request: Request) {
  if (!allow("profile", request)) return tooMany();
  const parsed = ProfileInput.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: firstIssue(parsed.error) }, { status: 400 });
  }
  try {
    const raw = await extractJson(parsed.data.url, profileExtractSchema, buildProfilePrompt());
    const profile = raw ? toProfile(raw) : null;
    if (!profile || (!profile.company && !profile.product)) {
      return Response.json(
        { error: "Could not read your site. Fill in the fields yourself." },
        { status: 502 },
      );
    }
    return Response.json({ profile });
  } catch (error) {
    logError("profile", error);
    return Response.json(
      { error: "Could not read your site. Fill in the fields yourself." },
      { status: 502 },
    );
  }
}
