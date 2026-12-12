// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildSearchQueries, filterCandidates, interleave } from "./search";

const link = (url: string) => ({ url, title: url, description: "" });

describe("buildSearchQueries", () => {
  it("builds two buyer-focused phrasings from trimmed input", () => {
    expect(buildSearchQueries(" cotton bed linen ", " Germany ")).toEqual([
      "cotton bed linen importers distributors in Germany",
      "cotton bed linen wholesale company Germany",
    ]);
  });
});

describe("interleave", () => {
  it("merges lists round-robin", () => {
    expect(interleave([["a1", "a2", "a3"], ["b1"], ["c1", "c2"]])).toEqual([
      "a1",
      "b1",
      "c1",
      "a2",
      "c2",
      "a3",
    ]);
  });
  it("handles empty input", () => {
    expect(interleave([])).toEqual([]);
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

  it("drops social, marketplace and trade statistics sites, including subdomains", () => {
    const out = filterCandidates([
      link("https://de.linkedin.com/company/x"),
      link("https://www.youtube.com/watch?v=1"),
      link("https://en.wikipedia.org/wiki/Linen"),
      link("https://www.alibaba.com/x"),
      link("https://www.fibre2fashion.com/x"),
      link("https://oec.world/en/profile/hs/x"),
      link("https://wits.worldbank.org/x"),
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

  it("keeps at most 10 by default, in original order", () => {
    const links = Array.from({ length: 14 }, (_, i) => link(`https://buyer${i}.com`));
    const out = filterCandidates(links);
    expect(out).toHaveLength(10);
    expect(out[0].url).toBe("https://buyer0.com");
    expect(out[9].url).toBe("https://buyer9.com");
  });
});
