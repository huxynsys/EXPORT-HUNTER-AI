import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusLine } from "./StatusLine";

describe("StatusLine", () => {
  it("announces status text politely", () => {
    render(<StatusLine status={{ tone: "working", text: "Reading 2 of 8 buyer sites…" }} />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("Reading 2 of 8 buyer sites…");
  });
});
