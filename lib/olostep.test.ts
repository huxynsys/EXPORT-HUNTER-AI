// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  searchCreate: vi.fn(),
  scrapeCreate: vi.fn(),
  ctor: vi.fn(),
}));

vi.mock("olostep", () => ({
  default: class {
    searches = { create: mocks.searchCreate };
    scrapes = { create: mocks.scrapeCreate };
    constructor(opts: unknown) {
      mocks.ctor(opts);
    }
  },
}));

async function load() {
  vi.resetModules();
  return import("./olostep");
}

beforeEach(() => {
  vi.stubEnv("OLOSTEP_API_KEY", "test-key");
  mocks.searchCreate.mockReset();
  mocks.scrapeCreate.mockReset();
  mocks.ctor.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("searchWeb", () => {
  it("calls Olostep Search with the query and limit and maps links", async () => {
    mocks.searchCreate.mockResolvedValue({
      links: [{ url: "https://a.com", title: "A", description: "d" }, { url: "https://b.com" }],
    });
    const { searchWeb } = await load();
    const out = await searchWeb("linen importers", 15);
    expect(mocks.searchCreate).toHaveBeenCalledWith({ query: "linen importers", limit: 15 });
    expect(mocks.ctor).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "test-key",
        timeoutMs: 25_000,
        retry: { maxRetries: 1, initialDelayMs: 800 },
      }),
    );
    expect(out).toEqual([
      { url: "https://a.com", title: "A", description: "d" },
      { url: "https://b.com", title: "", description: "" },
    ]);
  });

  it("throws a clear error when the key is missing", async () => {
    vi.stubEnv("OLOSTEP_API_KEY", "");
    const { searchWeb } = await load();
    await expect(searchWeb("q", 5)).rejects.toThrow("OLOSTEP_API_KEY is not set");
  });
});

describe("extractJson", () => {
  const schema = { type: "object" };

  it("sends a json scrape with llmExtract and parses json_content", async () => {
    mocks.scrapeCreate.mockResolvedValue({ json_content: '{"company":"X"}', size_exceeded: false });
    const { extractJson } = await load();
    const out = await extractJson("https://a.com", schema, "prompt");
    expect(mocks.scrapeCreate).toHaveBeenCalledWith({
      url: "https://a.com",
      formats: ["json"],
      llmExtract: { schema, prompt: "prompt" },
    });
    expect(out).toEqual({ company: "X" });
  });

  it("reads the hosted copy when size_exceeded is true", async () => {
    mocks.scrapeCreate.mockResolvedValue({
      json_content: null,
      size_exceeded: true,
      json_hosted_url: "https://olostep-storage.example/x.json",
    });
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"company":"Hosted"}'));
    vi.stubGlobal("fetch", fetchMock);
    const { extractJson } = await load();
    expect(await extractJson("https://a.com", schema, "p")).toEqual({ company: "Hosted" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://olostep-storage.example/x.json",
      expect.any(Object),
    );
  });

  it("returns null when json_content is unusable", async () => {
    mocks.scrapeCreate.mockResolvedValue({ json_content: "oops" });
    const { extractJson } = await load();
    expect(await extractJson("https://a.com", schema, "p")).toBeNull();
  });
});
