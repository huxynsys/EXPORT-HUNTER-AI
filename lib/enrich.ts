import type { Lead } from "./schemas";

type LeadContext = { product: string; country: string; pitch?: string };

export function buildLeadPrompt({ product, country, pitch }: LeadContext): string {
  return [
    "You qualify foreign buyers for an exporter based in Pakistan.",
    `Exporter sells: ${product}. Target market: ${country}.`,
    pitch ? `Exporter details: ${pitch}.` : "",
    "Use ONLY facts stated on this page. Leave a field empty if it is not on the page. Never guess an email, phone or city.",
    "Set buyer to true if the company imports, wholesales, distributes or retails products like this.",
    "Score fit from 0 to 100: high if they sell this product category in the target market and could import it;",
    "low if they are a directory, news article, marketplace listing, competitor manufacturer or unrelated.",
    "Reason: one sentence that cites a specific fact from the page.",
  ]
    .filter(Boolean)
    .join(" ");
}

const EMPTY_VALUES = new Set([
  "",
  "n/a",
  "na",
  "none",
  "null",
  "unknown",
  "not listed",
  "not stated",
  "-",
]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(value: unknown, max = 500): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (EMPTY_VALUES.has(trimmed.toLowerCase())) return null;
  return trimmed.slice(0, max);
}

function score(value: unknown): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n)) return 0;
  return Math.round(Math.min(100, Math.max(0, n)));
}

/** Normalise Olostep extraction output into a Lead. Never fills in missing values. */
export function toLead(url: string, raw: Record<string, unknown>): Lead {
  const email = str(raw.email, 200);
  return {
    status: "ok",
    url,
    company: str(raw.company, 200),
    city: str(raw.city, 100),
    country: str(raw.country, 100),
    sells: str(raw.sells),
    email: email && EMAIL.test(email) ? email : null,
    phone: str(raw.phone, 50),
    isBuyer: typeof raw.buyer === "boolean" ? raw.buyer : null,
    fitScore: score(raw.fit),
    whyFit: str(raw.reason),
  };
}
