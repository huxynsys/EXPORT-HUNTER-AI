// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { postJson } from "./api";

afterEach(() => vi.unstubAllGlobals());

describe("postJson", () => {
  it("POSTs JSON and returns data on success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ candidates: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const r = await postJson("/api/search", { product: "rice" });
    expect(r).toEqual({ ok: true, data: { candidates: [] } });
    expect(fetchMock).toHaveBeenCalledWith("/api/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: '{"product":"rice"}',
    });
  });

  it("returns the server error message on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "Bad" }, { status: 400 })),
    );
    expect(await postJson("/x", {})).toEqual({ ok: false, error: "Bad" });
  });

  it("falls back to the status code when the body is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("oops", { status: 504 })));
    expect(await postJson("/x", {})).toEqual({ ok: false, error: "Request failed (504)" });
  });

  it("reports network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await postJson("/x", {})).toEqual({
      ok: false,
      error: "Network error, check your connection",
    });
  });
});
