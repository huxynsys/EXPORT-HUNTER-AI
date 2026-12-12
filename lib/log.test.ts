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

describe("logError with multi-line SDK errors", () => {
  it("drops the request body lines", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logError("profile", new Error('Request failed\nStatus: 502\nRequest body:\n{"prompt":"x"}'));
    expect(spy.mock.calls[0][0]).toBe("[profile] Error: Request failed");
  });
});

describe("logError with plain error objects", () => {
  it("logs the code and message of Supabase-style errors", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logError("db:searches", { code: "PGRST205", message: "Could not find the table" });
    expect(spy.mock.calls[0][0]).toBe("[db:searches] PGRST205: Could not find the table");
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
