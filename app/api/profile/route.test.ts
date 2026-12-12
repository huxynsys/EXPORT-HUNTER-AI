// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const extractJson = vi.hoisted(() => vi.fn());
vi.mock("@/lib/olostep", () => ({ extractJson, searchWeb: vi.fn() }));

import { profileExtractSchema } from "@/lib/profile";
import { resetRateLimits } from "@/lib/rateLimit";
import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://test/api/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  resetRateLimits();
  extractJson.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/profile", () => {
  it("returns form values extracted from the exporter's site", async () => {
    extractJson.mockResolvedValue({ company: "Lahore Linen Co", product: "Bed linen", moq: "500" });
    const res = await post({ url: "https://lahorelinen.com" });
    expect(res.status).toBe(200);
    expect((await res.json()).profile).toEqual({
      company: "Lahore Linen Co",
      product: "Bed linen",
      pitch: "MOQ 500",
    });
    expect(extractJson).toHaveBeenCalledWith(
      "https://lahorelinen.com",
      profileExtractSchema,
      expect.any(String),
    );
  });

  it("rejects private URLs with 400", async () => {
    const res = await post({ url: "http://localhost:3000" });
    expect(res.status).toBe(400);
    expect(extractJson).not.toHaveBeenCalled();
  });

  it("returns 502 when nothing useful was found", async () => {
    extractJson.mockResolvedValue({ moq: "500" });
    expect((await post({ url: "https://a.com" })).status).toBe(502);
    extractJson.mockResolvedValue(null);
    expect((await post({ url: "https://a.com" })).status).toBe(502);
  });

  it("returns 502 with a safe message when Olostep throws", async () => {
    extractJson.mockRejectedValue(new Error("secret upstream detail"));
    const res = await post({ url: "https://a.com" });
    expect(res.status).toBe(502);
    expect(JSON.stringify(await res.json())).not.toContain("secret");
  });
});
