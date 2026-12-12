import type { EmailDraft, EmailInput } from "./schemas";

export const EMAIL_WORD_LIMIT = 130;

export function buildEmailPrompt(input: Omit<EmailInput, "url">): string {
  const sender = input.company || "a Pakistani exporter";
  const buyer = input.buyer?.company ? ` (${input.buyer.company})` : "";
  return [
    "You write B2B cold outreach emails for an exporter.",
    `Sender: ${sender}, based in Pakistan. Sells: ${input.product}. Target market: ${input.country}.`,
    input.pitch ? `Sender details: ${input.pitch}.` : "",
    `Write to the company on this page${buyer}.`,
    `Keep the body under ${EMAIL_WORD_LIMIT} words. Mention 2 specific facts from this page about them.`,
    "Do not invent facts about the buyer or the sender beyond what is given here.",
    "Plain, professional tone and one clear call to action.",
    `Sign off as ${input.company || "[Your name]"}.`,
    "In hooks, list the page facts you used, one short sentence each.",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Validate Olostep extraction output. Returns null if subject or body is missing. */
export function toEmailDraft(raw: Record<string, unknown>): EmailDraft | null {
  const subject = typeof raw.subject === "string" ? raw.subject.trim() : "";
  const body = typeof raw.body === "string" ? raw.body.trim() : "";
  if (!subject || !body) return null;
  const hooks = Array.isArray(raw.hooks)
    ? raw.hooks.filter((h): h is string => typeof h === "string" && h.trim() !== "").slice(0, 5)
    : [];
  return { subject: subject.slice(0, 200), body: body.slice(0, 3000), hooks };
}
