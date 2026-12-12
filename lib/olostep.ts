import "server-only";
import Olostep from "olostep";
import { parseJsonContent } from "./json";
import type { Candidate } from "./schemas";

// 25s per attempt and one retry keeps every call under the 60s maxDuration of our routes.
export const OLOSTEP_TIMEOUT_MS = 25_000;

let client: Olostep | null = null;

function getClient(): Olostep {
  if (client) return client;
  const apiKey = process.env.OLOSTEP_API_KEY;
  if (!apiKey) throw new Error("OLOSTEP_API_KEY is not set");
  client = new Olostep({
    apiKey,
    timeoutMs: OLOSTEP_TIMEOUT_MS,
    retry: { maxRetries: 1, initialDelayMs: 800 },
  });
  return client;
}

/** Olostep Search: web results for a natural-language query. */
export async function searchWeb(query: string, limit: number): Promise<Candidate[]> {
  const result = await getClient().searches.create({ query, limit });
  return (result.links ?? []).map((l) => ({
    url: l.url,
    title: l.title ?? "",
    description: l.description ?? "",
  }));
}

/**
 * Olostep Scrape with LLM extraction. Returns the parsed JSON object, or null if
 * Olostep returned nothing usable. Reads the hosted copy when size_exceeded is true.
 */
export async function extractJson(
  url: string,
  schema: Record<string, unknown>,
  prompt: string,
): Promise<Record<string, unknown> | null> {
  const scrape = await getClient().scrapes.create({
    url,
    formats: ["json"],
    llmExtract: { schema, prompt },
  });
  let content: unknown = scrape.json_content;
  if (scrape.size_exceeded && scrape.json_hosted_url) {
    const res = await fetch(scrape.json_hosted_url, { signal: AbortSignal.timeout(15_000) });
    content = res.ok ? await res.text() : null;
  }
  return parseJsonContent(content);
}
