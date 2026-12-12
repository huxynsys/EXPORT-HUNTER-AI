import type { Candidate } from "./schemas";
import { hostKey, isPublicHttpUrl } from "./url";

export const MAX_CANDIDATES = 10;
/** Links requested per query. Filtering and dedupe drop some, so ask for more than we keep. */
export const SEARCH_LIMIT = 10;

// Sites that are never buyers: social, video, encyclopedias, Q&A, marketplaces, trade statistics.
const BLOCKED_HOSTS = [
  "facebook.com",
  "instagram.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "youtube.com",
  "tiktok.com",
  "pinterest.com",
  "wikipedia.org",
  "reddit.com",
  "quora.com",
  "amazon.com",
  "amazon.de",
  "amazon.co.uk",
  "ebay.com",
  "alibaba.com",
  "aliexpress.com",
  "indiamart.com",
  "fibre2fashion.com",
  "merkandi.com",
  "oec.world",
  "worldbank.org",
  "volza.com",
  "trademap.org",
  "statista.com",
  "tradingeconomics.com",
];

/** Two phrasings run in parallel: live tests showed they surface different real buyers. */
export function buildSearchQueries(product: string, country: string): string[] {
  const p = product.trim();
  const c = country.trim();
  return [`${p} importers distributors in ${c}`, `${p} wholesale company ${c}`];
}

/** Merge result lists round-robin so each query contributes its best links first. */
export function interleave<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const longest = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < longest; i++) {
    for (const list of lists) if (i < list.length) out.push(list[i]);
  }
  return out;
}

function isBlocked(host: string): boolean {
  return BLOCKED_HOSTS.some((b) => host === b || host.endsWith(`.${b}`));
}

/** Keep public, non-blocked links with one result per domain, up to `max`. */
export function filterCandidates(links: Candidate[], max = MAX_CANDIDATES): Candidate[] {
  const seen = new Set<string>();
  const out: Candidate[] = [];
  for (const link of links) {
    if (out.length >= max) break;
    if (!isPublicHttpUrl(link.url)) continue;
    const host = hostKey(link.url);
    if (!host || isBlocked(host) || seen.has(host)) continue;
    seen.add(host);
    out.push(link);
  }
  return out;
}
