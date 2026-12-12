// @vitest-environment node
import { describe, expect, it } from "vitest";
import { hostKey, isPublicHttpUrl } from "./url";

describe("isPublicHttpUrl", () => {
  it.each(["https://tm-textil.de/en", "http://example.com/a?b=1", "https://www.europages.co.uk/x"])(
    "accepts %s",
    (url) => expect(isPublicHttpUrl(url)).toBe(true),
  );

  it.each([
    "",
    "not a url",
    "ftp://example.com",
    "javascript:alert(1)",
    "file:///etc/passwd",
    "http://localhost:3000",
    "http://api.localhost",
    "http://localhost./",
    "http://intranet./",
    "http://127.0.0.1",
    "http://2130706433/",
    "http://[::ffff:127.0.0.1]/",
    "http://169.254.169.254/latest",
    "http://[::1]/",
    "http://intranet/",
    "https://user:pass@example.com",
    `https://example.com/${"a".repeat(2050)}`,
  ])("rejects %s", (url) => expect(isPublicHttpUrl(url)).toBe(false));
});

describe("hostKey", () => {
  it("strips www and lowercases", () => {
    expect(hostKey("https://WWW.Example.com/path")).toBe("example.com");
  });
  it("returns null for invalid URLs", () => {
    expect(hostKey("nope")).toBeNull();
  });
});
