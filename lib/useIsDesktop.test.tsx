import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useIsDesktop } from "./useIsDesktop";

afterEach(() => vi.unstubAllGlobals());

describe("useIsDesktop", () => {
  it("is true when the lg media query matches", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    }));
    expect(renderHook(() => useIsDesktop()).result.current).toBe(true);
  });

  it("is false on small screens", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }));
    expect(renderHook(() => useIsDesktop()).result.current).toBe(false);
  });

  it("is false when matchMedia is unavailable", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(renderHook(() => useIsDesktop()).result.current).toBe(false);
  });
});
