// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const searchWeb = vi.hoisted(() => vi.fn());
const saveSearch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/olostep", () => ({ searchWeb, extractJson: vi.fn() }));
vi.mock("@/lib/db", () => ({ saveSearch, saveLead: vi.fn() }));

import { resetRateLimits } from "@/lib/rateLimit";
import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://test/api/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const link = (url: string) => ({ url, title: url, description: "" });

beforeEach(() => {
  resetRateLimits();
  searchWeb.mockReset();
  saveSearch.mockReset().mockResolvedValue(true);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/search", () => {
  it("runs both queries, merges, dedupes and filters candidates", async () => {
    searchWeb
      .mockResolvedValueOnce([link("https://tm-textil.de/en"), link("https://www.youtube.com/x")])
      .mockResolvedValueOnce([link("https://www.tm-textil.de/shop"), link("https://bimatex.de")]);
    const res = await post({ product: "cotton bed linen", country: "Germany" });
    expect(res.status).toBe(200);
    expect(searchWeb).toHaveBeenCalledTimes(2);
    expect(searchWeb).toHaveBeenCalledWith(
      "cotton bed linen importers distributors in Germany",
      10,
    );
    expect(searchWeb).toHaveBeenCalledWith("cotton bed linen wholesale company Germany", 10);
    const json = await res.json();
    expect(json.candidates.map((c: { url: string }) => c.url)).toEqual([
      "https://tm-textil.de/en",
      "https://bimatex.de",
    ]);
  });

  it("saves the search and returns its id", async () => {
    searchWeb.mockResolvedValue([]);
    const res = await post({ product: "rice", country: "UAE", company: "Acme" });
    const json = await res.json();
    expect(json.searchId).toMatch(/^[0-9a-f-]{36}$/);
    expect(saveSearch).toHaveBeenCalledWith({
      id: json.searchId,
      product: "rice",
      country: "UAE",
      company: "Acme",
      pitch: "",
    });
  });

  it("returns a null searchId when saving is off or fails", async () => {
    searchWeb.mockResolvedValue([]);
    saveSearch.mockResolvedValue(false);
    const res = await post({ product: "rice", country: "UAE" });
    expect(res.status).toBe(200);
    expect((await res.json()).searchId).toBeNull();
  });

  it("still answers when one of the two searches fails", async () => {
    searchWeb
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce([link("https://buyer.ae")]);
    const res = await post({ product: "rice", country: "UAE" });
    expect(res.status).toBe(200);
    expect((await res.json()).candidates).toHaveLength(1);
  });

  it("returns an empty list when Olostep finds nothing", async () => {
    searchWeb.mockResolvedValue([]);
    const res = await post({ product: "rice", country: "UAE" });
    expect(res.status).toBe(200);
    expect((await res.json()).candidates).toEqual([]);
  });

  it("rejects invalid input with 400 and does not call Olostep", async () => {
    const res = await post({ product: "", country: "Germany" });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/product/);
    expect(searchWeb).not.toHaveBeenCalled();
  });

  it("returns 429 after too many searches from one IP", async () => {
    searchWeb.mockResolvedValue([]);
    for (let i = 0; i < 8; i++)
      expect((await post({ product: "rice", country: "UAE" })).status).toBe(200);
    const res = await post({ product: "rice", country: "UAE" });
    expect(res.status).toBe(429);
    expect(searchWeb).toHaveBeenCalledTimes(16);
  });

  it("rejects malformed JSON with 400", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
  });

  it("returns 502 with a safe message when every search fails", async () => {
    searchWeb.mockRejectedValue(new Error("upstream exploded with secret details"));
    const res = await post({ product: "rice", country: "UAE" });
    expect(res.status).toBe(502);
    const json = await res.json();
    expect(json.error).toBe("Search service failed, try again");
    expect(JSON.stringify(json)).not.toMatch(/secret/);
  });
});
