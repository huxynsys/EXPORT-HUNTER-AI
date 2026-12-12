import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach } from "vitest";

// The full suite runs jsdom files in parallel; the 1s default wait is too tight under load.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup();
});
