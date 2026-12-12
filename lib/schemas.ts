import { z } from "zod";
import { isPublicHttpUrl } from "./url";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().default("");

export const SearchInput = z.object({
  product: text(2, 120),
  country: text(2, 60),
  company: optionalText(80),
  pitch: optionalText(300),
});
export type SearchInput = z.infer<typeof SearchInput>;

const PublicUrl = z
  .string()
  .trim()
  .refine(isPublicHttpUrl, { message: "Must be a public http(s) URL" });

export const EnrichInput = z.object({
  url: PublicUrl,
  product: text(2, 120),
  country: text(2, 60),
  pitch: optionalText(300),
  searchId: z.uuid().optional(),
});
export type EnrichInput = z.infer<typeof EnrichInput>;

export const EmailInput = z.object({
  url: PublicUrl,
  product: text(2, 120),
  country: text(2, 60),
  company: optionalText(80),
  pitch: optionalText(300),
  buyer: z
    .object({
      company: z.string().trim().max(200).nullish(),
      sells: z.string().trim().max(500).nullish(),
    })
    .optional(),
});
export type EmailInput = z.infer<typeof EmailInput>;

export type Candidate = { url: string; title: string; description: string };

export type Lead = {
  status: "ok";
  url: string;
  company: string | null;
  city: string | null;
  country: string | null;
  sells: string | null;
  email: string | null;
  phone: string | null;
  isBuyer: boolean | null;
  fitScore: number;
  whyFit: string | null;
};

export type LeadError = { status: "error"; url: string; error: string };
export type LeadResult = Lead | LeadError;

export type EmailDraft = { subject: string; body: string; hooks: string[] };

/** First zod issue as a short, user-readable message. */
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid input";
  const field = issue.path.join(".");
  return field ? `${field}: ${issue.message}` : issue.message;
}

// JSON Schemas sent to Olostep llmExtract. Keys are single lowercase words so SDK
// key-casing conversion can never rename them.
export const leadExtractSchema = {
  type: "object",
  properties: {
    company: { type: "string", description: "Company name as written on the page" },
    city: { type: "string" },
    country: { type: "string" },
    sells: { type: "string", description: "What the company sells or distributes, one sentence" },
    email: { type: "string", description: "Public contact email shown on the page" },
    phone: { type: "string", description: "Public phone number shown on the page" },
    buyer: {
      type: "boolean",
      description: "True if the company imports, wholesales, distributes or retails such products",
    },
    fit: { type: "number", description: "0-100 fit as a buyer for the exporter's product" },
    reason: { type: "string", description: "One sentence: why this company fits or not" },
  },
} as const;

export const emailExtractSchema = {
  type: "object",
  properties: {
    subject: { type: "string" },
    body: { type: "string" },
    hooks: { type: "array", items: { type: "string" } },
  },
} as const;
