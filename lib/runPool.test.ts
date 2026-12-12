// @vitest-environment node
import { describe, expect, it } from "vitest";
import { runPool } from "./runPool";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("runPool", () => {
  it("never runs more than `limit` workers at once and processes every item", async () => {
    let inFlight = 0;
    let peak = 0;
    const seen: number[] = [];
    await runPool([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      await sleep(5);
      seen.push(n);
      inFlight--;
    });
    expect(peak).toBe(3);
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("keeps going when a worker throws", async () => {
    const seen: number[] = [];
    await runPool([1, 2, 3], 2, async (n) => {
      if (n === 1) throw new Error("fail");
      seen.push(n);
    });
    expect(seen.sort()).toEqual([2, 3]);
  });

  it("handles an empty list", async () => {
    await expect(runPool([], 4, async () => {})).resolves.toBeUndefined();
  });
});
