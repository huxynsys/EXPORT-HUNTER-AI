import "server-only";

/**
 * Small fixed-window, per-IP rate limiter kept in memory. On Vercel each warm
 * instance keeps its own window, so this caps abuse of the public demo without a
 * database. It is not a hard global quota.
 */
type Window = { start: number; count: number };

const WINDOW_MS = 10 * 60 * 1000;
const buckets = new Map<string, Window>();

export const LIMITS = { search: 8, enrich: 100, email: 30, profile: 8 } as const;
export type LimitName = keyof typeof LIMITS;

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

/** Returns true if the request is allowed, false if this IP is over its limit. */
export function allow(name: LimitName, request: Request, now = Date.now()): boolean {
  const key = `${name}:${clientIp(request)}`;
  const bucket = buckets.get(key);
  if (!bucket || now - bucket.start >= WINDOW_MS) {
    buckets.set(key, { start: now, count: 1 });
    if (buckets.size > 5000) prune(now);
    return true;
  }
  if (bucket.count >= LIMITS[name]) return false;
  bucket.count += 1;
  return true;
}

function prune(now: number) {
  for (const [key, bucket] of buckets) {
    if (now - bucket.start >= WINDOW_MS) buckets.delete(key);
  }
}

export function tooMany(): Response {
  return Response.json(
    { error: "Too many requests from your network. Try again in a few minutes." },
    { status: 429 },
  );
}

/** Test helper. */
export function resetRateLimits() {
  buckets.clear();
}
