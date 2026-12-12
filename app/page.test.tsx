import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Home page", () => {
  it("renders the hero heading inside the main landmark", () => {
    render(<Home />);
    const main = screen.getByRole("main");
    expect(main).toContainElement(screen.getByRole("heading", { level: 1 }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/foreign buyers/i);
  });

  it("renders the site header with main navigation", () => {
    render(<Home />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toHaveTextContent("Find buyers");
    expect(within(nav).getByRole("link", { name: "Find buyers" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Powered by Olostep" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
});
