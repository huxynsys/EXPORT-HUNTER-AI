import type { Candidate } from "./schemas";
import { hostKey, isPublicHttpUrl } from "./url";

export const MAX_CANDIDATES = 8;
/** Ask Olostep for more links than we keep, because filtering drops some. */
export const SEARCH_LIMIT = 15;

// Sites that are not buyers themselves: social, video, encyclopedias, Q&A, retail marketplaces.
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
];

export function buildSearchQuery(product: string, country: string): string {
  return `${product.trim()} importers wholesalers distributors in ${country.trim()}`;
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
