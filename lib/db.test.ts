// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Lead } from "./schemas";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), from: vi.fn(), createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));

async function load() {
  vi.resetModules();
  return import("./db");
}

const lead: Lead = {
  status: "ok",
  url: "https://tm-textil.de",
  company: "T.M.",
  city: null,
  country: "Germany",
  sells: "Linen",
  email: null,
  phone: null,
  isBuyer: true,
  fitScore: 90,
  whyFit: "Fits",
};

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://abc.supabase.co");
  vi.stubEnv("SUPABASE_ANON_KEY", "anon");
  mocks.insert.mockReset().mockResolvedValue({ error: null });
  mocks.from.mockReset().mockReturnValue({ insert: mocks.insert });
  mocks.createClient.mockReset().mockReturnValue({ from: mocks.from });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("db", () => {
  it("creates a client from the anon key without session persistence", async () => {
    const db = await load();
    expect(db.isDbConfigured()).toBe(true);
    expect(mocks.createClient).toHaveBeenCalledWith("https://abc.supabase.co", "anon", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  });

  it("saves a search with a null company when empty", async () => {
    const db = await load();
    const ok = await db.saveSearch({ id: "id-1", product: "linen", country: "DE", company: "" });
    expect(ok).toBe(true);
    expect(mocks.from).toHaveBeenCalledWith("searches");
    expect(mocks.insert).toHaveBeenCalledWith({
      id: "id-1",
      product: "linen",
      country: "DE",
      company: null,
    });
  });

  it("saves a lead with snake_case columns", async () => {
    const db = await load();
    await db.saveLead("id-1", lead);
    expect(mocks.from).toHaveBeenCalledWith("leads");
    expect(mocks.insert).toHaveBeenCalledWith({
      search_id: "id-1",
      url: "https://tm-textil.de",
      company: "T.M.",
      city: null,
      country: "Germany",
      sells: "Linen",
      email: null,
      phone: null,
      is_buyer: true,
      fit_score: 90,
      why_fit: "Fits",
    });
  });

  it("is a no-op without env vars", async () => {
    vi.stubEnv("SUPABASE_ANON_KEY", "");
    const db = await load();
    expect(db.isDbConfigured()).toBe(false);
    expect(await db.saveSearch({ id: "x", product: "a", country: "b", company: "" })).toBe(false);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("returns false instead of throwing on a Supabase error or exception", async () => {
    mocks.insert.mockResolvedValueOnce({ error: { name: "PostgrestError", message: "denied" } });
    const db = await load();
    expect(await db.saveLead("id", lead)).toBe(false);
    mocks.insert.mockRejectedValueOnce(new Error("network"));
    expect(await db.saveLead("id", lead)).toBe(false);
  });

  it("gives up after the timeout", async () => {
    vi.useFakeTimers();
    mocks.insert.mockReturnValue(new Promise(() => {}));
    const db = await load();
    const pending = db.saveLead("id", lead);
    await vi.advanceTimersByTimeAsync(3001);
    expect(await pending).toBe(false);
  });
});
