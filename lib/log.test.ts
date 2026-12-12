// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { logError, readJson } from "./log";

describe("logError", () => {
  it("logs only scope, name and a truncated message", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = Object.assign(new Error("x".repeat(400)), {
      headers: { authorization: "Bearer k" },
    });
    logError("search", err);
    const line = spy.mock.calls[0][0] as string;
    expect(line.startsWith("[search] Error: ")).toBe(true);
    expect(line).not.toContain("Bearer");
    expect(line.length).toBeLessThan(340);
  });
});

describe("readJson", () => {
  it("returns parsed JSON or undefined for bad bodies", async () => {
    const ok = new Request("http://t", { method: "POST", body: '{"a":1}' });
    const bad = new Request("http://t", { method: "POST", body: "{nope" });
    expect(await readJson(ok)).toEqual({ a: 1 });
    expect(await readJson(bad)).toBeUndefined();
  });
});
