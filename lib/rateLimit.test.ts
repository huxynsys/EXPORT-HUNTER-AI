// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { LIMITS, allow, clientIp, resetRateLimits, tooMany } from "./rateLimit";

const req = (ip: string) =>
  new Request("http://t", { headers: { "x-forwarded-for": `${ip}, 10.0.0.1` } });

beforeEach(() => resetRateLimits());

describe("rate limit", () => {
  it("uses the first forwarded IP", () => {
    expect(clientIp(req("1.2.3.4"))).toBe("1.2.3.4");
    expect(clientIp(new Request("http://t"))).toBe("unknown");
  });

  it("allows up to the limit per IP, then blocks", () => {
    const now = 1_000_000;
    for (let i = 0; i < LIMITS.search; i++) expect(allow("search", req("1.1.1.1"), now)).toBe(true);
    expect(allow("search", req("1.1.1.1"), now)).toBe(false);
    expect(allow("search", req("2.2.2.2"), now)).toBe(true);
    expect(allow("email", req("1.1.1.1"), now)).toBe(true);
  });

  it("resets after the 10 minute window", () => {
    const now = 1_000_000;
    for (let i = 0; i <= LIMITS.profile; i++) allow("profile", req("1.1.1.1"), now);
    expect(allow("profile", req("1.1.1.1"), now)).toBe(false);
    expect(allow("profile", req("1.1.1.1"), now + 10 * 60 * 1000)).toBe(true);
  });

  it("returns a 429 with a readable message", async () => {
    const res = tooMany();
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/Too many requests/);
  });
});
