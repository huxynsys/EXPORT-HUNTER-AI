// @vitest-environment node
import { describe, expect, it } from "vitest";
import { pendingRows, sortRows, updateRow, type Row } from "./rows";
import type { Lead } from "./schemas";

const lead = (url: string, fitScore: number): Lead => ({
  status: "ok",
  url,
  company: url,
  city: null,
  country: null,
  sells: null,
  email: null,
  phone: null,
  isBuyer: true,
  fitScore,
  whyFit: null,
});
const ok = (url: string, score: number): Row => ({
  state: "ok",
  url,
  title: url,
  lead: lead(url, score),
});

describe("pendingRows", () => {
  it("uses the title, or the hostname when the title is empty", () => {
    expect(
      pendingRows([
        { url: "https://a.com", title: "A Co", description: "" },
        { url: "https://www.b.com/x", title: "", description: "" },
      ]).map((r) => r.title),
    ).toEqual(["A Co", "b.com"]);
  });
});

describe("sortRows", () => {
  it("puts scored leads first by fit, then pending, then errors", () => {
    const rows: Row[] = [
      { state: "error", url: "e", title: "e", error: "x" },
      { state: "pending", url: "p", title: "p" },
      ok("low", 30),
      ok("high", 90),
      ok("mid", 60),
    ];
    expect(sortRows(rows).map((r) => r.url)).toEqual(["high", "mid", "low", "p", "e"]);
  });

  it("keeps the original order for equal scores and does not mutate input", () => {
    const rows = [ok("a", 50), ok("b", 50)];
    const copy = [...rows];
    expect(sortRows(rows).map((r) => r.url)).toEqual(["a", "b"]);
    expect(rows).toEqual(copy);
  });
});

describe("updateRow", () => {
  it("replaces only the matching row", () => {
    const rows: Row[] = [
      { state: "pending", url: "a", title: "a" },
      { state: "pending", url: "b", title: "b" },
    ];
    const next = updateRow(rows, "b", ok("b", 80));
    expect(next[0]).toBe(rows[0]);
    expect(next[1].state).toBe("ok");
  });
});
