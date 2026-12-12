// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildSearchQuery, filterCandidates } from "./search";

const link = (url: string) => ({ url, title: url, description: "" });

describe("buildSearchQuery", () => {
  it("combines product and country into a buyer-focused query", () => {
    expect(buildSearchQuery(" cotton bed linen ", " Germany ")).toBe(
      "cotton bed linen importers wholesalers distributors in Germany",
    );
  });
});

describe("filterCandidates", () => {
  it("drops duplicate domains, including www variants", () => {
    const out = filterCandidates([
      link("https://tm-textil.de/en"),
      link("https://www.tm-textil.de/en/shop"),
      link("https://dk-tex.de"),
    ]);
    expect(out.map((c) => c.url)).toEqual(["https://tm-textil.de/en", "https://dk-tex.de"]);
  });

  it("drops social, video, encyclopedia and marketplace sites, including subdomains", () => {
    const out = filterCandidates([
      link("https://de.linkedin.com/company/x"),
      link("https://www.youtube.com/watch?v=1"),
      link("https://en.wikipedia.org/wiki/Linen"),
      link("https://www.alibaba.com/x"),
      link("https://buyer.com"),
    ]);
    expect(out.map((c) => c.url)).toEqual(["https://buyer.com"]);
  });

  it("does not block domains that merely contain a blocked name", () => {
    expect(filterCandidates([link("https://box.com"), link("https://maxx.com")])).toHaveLength(2);
  });

  it("drops non-public URLs", () => {
    expect(filterCandidates([link("http://localhost"), link("ftp://a.com")])).toEqual([]);
  });

  it("keeps at most 8 by default, in original order", () => {
    const links = Array.from({ length: 12 }, (_, i) => link(`https://buyer${i}.com`));
    const out = filterCandidates(links);
    expect(out).toHaveLength(8);
    expect(out[0].url).toBe("https://buyer0.com");
    expect(out[7].url).toBe("https://buyer7.com");
  });
});
