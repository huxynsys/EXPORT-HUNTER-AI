import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "./page";

describe("About page", () => {
  it("explains the project in one main heading and the key sections", () => {
    render(<AboutPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "A sales research agent for Pakistani exporters",
    );
    for (const name of [
      "The problem",
      "What the agent does",
      "How we keep it trustworthy",
      "Built for the Olostep Agents at Work hackathon",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("names the Olostep API used at each step", () => {
    render(<AboutPage />);
    const steps = within(
      screen.getByRole("heading", { name: "What the agent does" }).parentElement!,
    ).getAllByRole("listitem");
    expect(steps).toHaveLength(4);
    expect(steps[1]).toHaveTextContent("Olostep Search");
    expect(steps[2]).toHaveTextContent("Olostep Scrapes + LLM extraction");
  });

  it("marks About as the current page and links back to the finder and the repo", () => {
    render(<AboutPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "Find buyers" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: "Find buyers now" })).toHaveAttribute(
      "href",
      "/#finder",
    );
    const repo = screen.getByRole("link", { name: "View the code on GitHub" });
    expect(repo).toHaveAttribute("href", "https://github.com/huxynsys/EXPORT-HUNTER-AI");
    expect(repo).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("has an About link in the footer for mobile users", () => {
    render(<AboutPage />);
    const footer = screen.getByRole("navigation", { name: "Footer" });
    expect(within(footer).getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });
});
