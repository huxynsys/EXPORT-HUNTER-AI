export type Profile = { company: string; product: string; pitch: string };

// Single-word keys so SDK key-casing conversion can never rename them.
export const profileExtractSchema = {
  type: "object",
  properties: {
    company: { type: "string", description: "Company name as written on the site" },
    product: {
      type: "string",
      description: "The main product line the company exports, a short noun phrase",
    },
    certifications: { type: "array", items: { type: "string" } },
    moq: { type: "string", description: "Minimum order quantity if stated" },
    strengths: {
      type: "string",
      description: "One short sentence: capacity, years in business or export markets, if stated",
    },
  },
} as const;

export function buildProfilePrompt(): string {
  return [
    "This is the website of an exporter. Extract their export profile.",
    "Use ONLY facts stated on this page. Leave a field empty if it is not stated; never guess.",
    "product: the main product line they make for export, as a short noun phrase.",
  ].join(" ");
}

const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function cut(value: string, max: number): string {
  if (value.length <= max) return value;
  const slice = value.slice(0, max - 1);
  const lastBreak = Math.max(slice.lastIndexOf(" "), slice.lastIndexOf(";"));
  return `${(lastBreak > max / 2 ? slice.slice(0, lastBreak) : slice).trim()}…`;
}

/** Map extraction output to form values that fit the SearchInput limits. */
export function toProfile(raw: Record<string, unknown>): Profile {
  const certifications = Array.isArray(raw.certifications)
    ? raw.certifications.map(clean).filter(Boolean)
    : [];
  const moq = clean(raw.moq);
  const parts = [
    moq ? `MOQ ${moq.replace(/^moq[:\s]*/i, "")}` : "",
    certifications.length ? `${certifications.join(", ")} certified` : "",
    clean(raw.strengths),
  ].filter(Boolean);
  return {
    company: cut(clean(raw.company), 80),
    product: cut(clean(raw.product), 120),
    pitch: cut(parts.join("; "), 300),
  };
}

/** Accept "example.com" as well as full URLs. */
export function normaliseWebsite(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}
