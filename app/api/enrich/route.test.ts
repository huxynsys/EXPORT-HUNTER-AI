// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const extractJson = vi.hoisted(() => vi.fn());
const saveLead = vi.hoisted(() => vi.fn());
vi.mock("@/lib/olostep", () => ({ extractJson, searchWeb: vi.fn() }));
vi.mock("@/lib/db", () => ({ saveLead, saveSearch: vi.fn() }));

import { leadExtractSchema } from "@/lib/schemas";
import { resetRateLimits } from "@/lib/rateLimit";
import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://test/api/enrich", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

const valid = { url: "https://tm-textil.de/en", product: "cotton bed linen", country: "Germany" };

beforeEach(() => {
  resetRateLimits();
  extractJson.mockReset();
  saveLead.mockReset().mockResolvedValue(true);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/enrich", () => {
  it("returns a normalised lead", async () => {
    extractJson.mockResolvedValue({
      company: "T.M. Textilhandels GmbH",
      city: "Dietzenbach",
      country: "Germany",
      sells: "Home textiles",
      email: "kontakt@tm-textil.de",
      phone: "",
      buyer: true,
      fit: 90.4,
      reason: "Wholesaler of bed linen.",
    });
    const res = await post(valid);
    expect(res.status).toBe(200);
    const { lead } = await res.json();
    expect(lead).toMatchObject({
      status: "ok",
      url: valid.url,
      company: "T.M. Textilhandels GmbH",
      phone: null,
      fitScore: 90,
      isBuyer: true,
    });
    expect(extractJson).toHaveBeenCalledWith(
      valid.url,
      leadExtractSchema,
      expect.stringContaining("cotton bed linen"),
    );
  });

  it("saves the lead when a searchId is given, and not otherwise", async () => {
    extractJson.mockResolvedValue({ company: "X", fit: 50 });
    const searchId = "6f1c2b8e-2f43-4b6a-9d55-7f2f6a1d3c11";
    await post({ ...valid, searchId });
    expect(saveLead).toHaveBeenCalledWith(searchId, expect.objectContaining({ company: "X" }));
    saveLead.mockClear();
    await post(valid);
    expect(saveLead).not.toHaveBeenCalled();
  });

  it("rejects a searchId that is not a UUID", async () => {
    const res = await post({ ...valid, searchId: "1; drop table leads" });
    expect(res.status).toBe(400);
    expect(extractJson).not.toHaveBeenCalled();
  });

  it("rejects a private URL with 400 and does not call Olostep", async () => {
    const res = await post({ ...valid, url: "http://169.254.169.254/latest" });
    expect(res.status).toBe(400);
    expect(extractJson).not.toHaveBeenCalled();
  });

  it("returns 502 when Olostep returns nothing usable", async () => {
    extractJson.mockResolvedValue(null);
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect((await res.json()).error).toBe("Could not read site");
  });

  it("returns 502 with a safe message when Olostep throws", async () => {
    extractJson.mockRejectedValue(new Error("boom"));
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect((await res.json()).error).toBe("Could not read site");
  });
});
