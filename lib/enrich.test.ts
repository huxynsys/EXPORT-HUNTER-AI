// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildLeadPrompt, toLead } from "./enrich";

describe("buildLeadPrompt", () => {
  it("includes product, country and pitch, and forbids guessing", () => {
    const p = buildLeadPrompt({ product: "rice", country: "UAE", pitch: "Basmati, 20 tons" });
    expect(p).toContain("Exporter sells: rice. Target market: UAE.");
    expect(p).toContain("Basmati, 20 tons");
    expect(p).toMatch(/Never guess/);
  });

  it("omits the pitch line when empty", () => {
    expect(buildLeadPrompt({ product: "rice", country: "UAE" })).not.toContain("Exporter details");
  });
});

describe("toLead", () => {
  const url = "https://buyer.com";

  it("keeps missing and placeholder values as null, never inventing data", () => {
    const lead = toLead(url, { company: "Buyer GmbH", city: "N/A", email: "", phone: "unknown" });
    expect(lead).toEqual({
      status: "ok",
      url,
      company: "Buyer GmbH",
      city: null,
      country: null,
      sells: null,
      email: null,
      phone: null,
      isBuyer: null,
      fitScore: 0,
      whyFit: null,
    });
  });

  it("clamps and rounds the fit score", () => {
    expect(toLead(url, { fit: 150 }).fitScore).toBe(100);
    expect(toLead(url, { fit: -5 }).fitScore).toBe(0);
    expect(toLead(url, { fit: 72.6 }).fitScore).toBe(73);
    expect(toLead(url, { fit: "64" }).fitScore).toBe(64);
    expect(toLead(url, { fit: "high" }).fitScore).toBe(0);
  });

  it("drops emails that are not valid addresses", () => {
    expect(toLead(url, { email: "contact form only" }).email).toBeNull();
    expect(toLead(url, { email: " sales@buyer.com " }).email).toBe("sales@buyer.com");
  });

  it("ignores non-string values and non-boolean buyer flags", () => {
    const lead = toLead(url, { company: 42, buyer: "yes" });
    expect(lead.company).toBeNull();
    expect(lead.isBuyer).toBeNull();
  });
});
