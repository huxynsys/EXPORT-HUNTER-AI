// @vitest-environment node
import { describe, expect, it } from "vitest";
import { EMAIL_WORD_LIMIT, buildEmailPrompt, toEmailDraft } from "./email";

describe("buildEmailPrompt", () => {
  it("includes sender, pitch, buyer and the word limit", () => {
    const p = buildEmailPrompt({
      product: "cotton bed linen",
      country: "Germany",
      company: "Lahore Linen Co",
      pitch: "MOQ 500 sets",
      buyer: { company: "T.M. Textil" },
    });
    expect(p).toContain("Sender: Lahore Linen Co");
    expect(p).toContain("MOQ 500 sets");
    expect(p).toContain("(T.M. Textil)");
    expect(p).toContain(`under ${EMAIL_WORD_LIMIT} words`);
    expect(p).toContain("Sign off as Lahore Linen Co");
    expect(p).toMatch(/Do not invent/);
  });

  it("uses neutral placeholders when the sender is unknown", () => {
    const p = buildEmailPrompt({ product: "rice", country: "UAE", company: "", pitch: "" });
    expect(p).toContain("Sender: a Pakistani exporter");
    expect(p).toContain("Sign off as [Your name]");
    expect(p).not.toContain("Sender details");
  });
});

describe("toEmailDraft", () => {
  it("returns a trimmed draft with string hooks only", () => {
    expect(toEmailDraft({ subject: " Hi ", body: " Body ", hooks: ["a", 3, "", "b"] })).toEqual({
      subject: "Hi",
      body: "Body",
      hooks: ["a", "b"],
    });
  });

  it("returns null without subject or body", () => {
    expect(toEmailDraft({ subject: "Hi" })).toBeNull();
    expect(toEmailDraft({ body: "x" })).toBeNull();
  });

  it("defaults hooks to an empty list", () => {
    expect(toEmailDraft({ subject: "Hi", body: "x" })?.hooks).toEqual([]);
  });
});
