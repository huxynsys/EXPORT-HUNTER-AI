// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const searchWeb = vi.hoisted(() => vi.fn());
vi.mock("@/lib/olostep", () => ({ searchWeb, extractJson: vi.fn() }));

import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://test/api/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  searchWeb.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/search", () => {
  it("returns filtered candidates for a valid search", async () => {
    searchWeb.mockResolvedValue([
      { url: "https://tm-textil.de/en", title: "T.M. Textil", description: "" },
      { url: "https://www.tm-textil.de/shop", title: "dup", description: "" },
      { url: "https://www.youtube.com/x", title: "video", description: "" },
    ]);
    const res = await post({ product: "cotton bed linen", country: "Germany" });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(searchWeb).toHaveBeenCalledWith(
      "cotton bed linen importers wholesalers distributors in Germany",
      15,
    );
    expect(json.candidates).toEqual([
      { url: "https://tm-textil.de/en", title: "T.M. Textil", description: "" },
    ]);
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

  it("rejects malformed JSON with 400", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
  });

  it("returns 502 with a safe message when Olostep fails", async () => {
    searchWeb.mockRejectedValue(new Error("upstream exploded with secret details"));
    const res = await post({ product: "rice", country: "UAE" });
    expect(res.status).toBe(502);
    const json = await res.json();
    expect(json.error).toBe("Search service failed, try again");
    expect(JSON.stringify(json)).not.toMatch(/secret/);
  });
});
