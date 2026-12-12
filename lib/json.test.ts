// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseJsonContent } from "./json";

describe("parseJsonContent", () => {
  it("parses a stringified object", () => {
    expect(parseJsonContent('{"company":"T.M. Textil"}')).toEqual({ company: "T.M. Textil" });
  });
  it("passes through an object", () => {
    expect(parseJsonContent({ a: 1 })).toEqual({ a: 1 });
  });
  it.each([null, undefined, "", "   ", "not json", "[1,2]", "42", 42, []])(
    "returns null for %j",
    (v) => expect(parseJsonContent(v)).toBeNull(),
  );
});
