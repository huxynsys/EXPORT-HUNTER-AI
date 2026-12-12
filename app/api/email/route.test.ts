// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const extractJson = vi.hoisted(() => vi.fn());
vi.mock("@/lib/olostep", () => ({ extractJson, searchWeb: vi.fn() }));

import { emailExtractSchema } from "@/lib/schemas";
import { resetRateLimits } from "@/lib/rateLimit";
import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://test/api/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

const valid = {
  url: "https://tm-textil.de/en",
  product: "cotton bed linen",
  country: "Germany",
  company: "Lahore Linen Co",
  pitch: "MOQ 500 sets, OEKO-TEX",
  buyer: { company: "T.M. Textil", sells: "Home textiles" },
};

beforeEach(() => {
  resetRateLimits();
  extractJson.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/email", () => {
  it("returns a draft built from the buyer page", async () => {
    extractJson.mockResolvedValue({ subject: "Hi", body: "Hello there", hooks: ["Since 2007"] });
    const res = await post(valid);
    expect(res.status).toBe(200);
    expect((await res.json()).draft).toEqual({
      subject: "Hi",
      body: "Hello there",
      hooks: ["Since 2007"],
    });
    const prompt = extractJson.mock.calls[0][2] as string;
    expect(extractJson.mock.calls[0][0]).toBe(valid.url);
    expect(extractJson.mock.calls[0][1]).toBe(emailExtractSchema);
    expect(prompt).toContain("Lahore Linen Co");
    expect(prompt).toContain("MOQ 500 sets");
    expect(prompt).toContain("T.M. Textil");
  });

  it("rejects invalid input with 400", async () => {
    const res = await post({ ...valid, url: "javascript:alert(1)" });
    expect(res.status).toBe(400);
    expect(extractJson).not.toHaveBeenCalled();
  });

  it("returns 502 when the draft is missing a body", async () => {
    extractJson.mockResolvedValue({ subject: "Hi" });
    const res = await post(valid);
    expect(res.status).toBe(502);
  });

  it("returns 502 when Olostep throws", async () => {
    extractJson.mockRejectedValue(new Error("boom"));
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect((await res.json()).error).toMatch(/try again/);
  });
});
