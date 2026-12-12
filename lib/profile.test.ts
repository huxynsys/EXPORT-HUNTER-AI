// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildProfilePrompt, normaliseWebsite, toProfile } from "./profile";

describe("toProfile", () => {
  it("builds a pitch from MOQ, certifications and strengths", () => {
    expect(
      toProfile({
        company: " Lahore Linen Co ",
        product: "Cotton bed linen",
        moq: "MOQ: 500 sets",
        certifications: ["OEKO-TEX", " GOTS ", 7, ""],
        strengths: "Exporting to Europe since 1998.",
      }),
    ).toEqual({
      company: "Lahore Linen Co",
      product: "Cotton bed linen",
      pitch: "MOQ 500 sets; OEKO-TEX, GOTS certified; Exporting to Europe since 1998.",
    });
  });

  it("returns empty strings for missing fields and never invents values", () => {
    expect(toProfile({})).toEqual({ company: "", product: "", pitch: "" });
  });

  it("keeps values inside the form limits", () => {
    const p = toProfile({ product: "word ".repeat(60), strengths: "fact ".repeat(100) });
    expect(p.product.length).toBeLessThanOrEqual(120);
    expect(p.pitch.length).toBeLessThanOrEqual(300);
    expect(p.pitch.endsWith("…")).toBe(true);
  });
});

describe("normaliseWebsite", () => {
  it("adds https:// when missing and keeps full URLs", () => {
    expect(normaliseWebsite(" lahorelinen.com ")).toBe("https://lahorelinen.com");
    expect(normaliseWebsite("http://a.com/x")).toBe("http://a.com/x");
    expect(normaliseWebsite("")).toBe("");
  });
});

describe("buildProfilePrompt", () => {
  it("forbids guessing", () => {
    expect(buildProfilePrompt()).toMatch(/never guess/);
  });
});
