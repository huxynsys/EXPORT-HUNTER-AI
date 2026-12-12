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

  it("shows only the finder, with a link to the How it works page", () => {
    render(<Home />);
    expect(screen.getByRole("form", { name: "Find buyers" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "How the agent works" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See how it works" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
    const footer = screen.getByRole("navigation", { name: "Footer" });
    expect(within(footer).getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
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
    expect(within(nav).getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
    expect(screen.getByRole("link", { name: "Powered by Olostep" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
});
