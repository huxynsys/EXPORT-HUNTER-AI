// @vitest-environment node
import { describe, expect, it } from "vitest";
import { EmailInput, EnrichInput, SearchInput, firstIssue } from "./schemas";

describe("SearchInput", () => {
  it("accepts valid input, trims it and defaults optional fields", () => {
    const r = SearchInput.parse({ product: "  cotton bed linen ", country: "Germany" });
    expect(r).toEqual({ product: "cotton bed linen", country: "Germany", company: "", pitch: "" });
  });

  it("rejects empty or too long product and country", () => {
    expect(SearchInput.safeParse({ product: "", country: "Germany" }).success).toBe(false);
    expect(SearchInput.safeParse({ product: "a".repeat(121), country: "DE" }).success).toBe(false);
    expect(SearchInput.safeParse({ product: "rice", country: "x".repeat(61) }).success).toBe(false);
    expect(SearchInput.safeParse({ product: "rice" }).success).toBe(false);
  });

  it("rejects a too long pitch", () => {
    const r = SearchInput.safeParse({ product: "rice", country: "UAE", pitch: "p".repeat(301) });
    expect(r.success).toBe(false);
  });

  it("gives a readable first issue", () => {
    const r = SearchInput.safeParse({ product: "", country: "Germany" });
    expect(r.success).toBe(false);
    if (!r.success) expect(firstIssue(r.error)).toMatch(/^product: /);
  });
});

describe("EnrichInput", () => {
  it("accepts a public URL", () => {
    const r = EnrichInput.safeParse({
      url: "https://tm-textil.de",
      product: "linen",
      country: "DE",
    });
    expect(r.success).toBe(true);
  });

  it("rejects private and non-http URLs", () => {
    for (const url of ["http://localhost", "http://10.0.0.1", "file:///x"]) {
      expect(EnrichInput.safeParse({ url, product: "linen", country: "DE" }).success).toBe(false);
    }
  });
});

describe("EmailInput", () => {
  it("accepts optional buyer facts with nulls", () => {
    const r = EmailInput.safeParse({
      url: "https://tm-textil.de",
      product: "linen",
      country: "Germany",
      buyer: { company: "T.M. Textil", sells: null },
    });
    expect(r.success).toBe(true);
  });
});
