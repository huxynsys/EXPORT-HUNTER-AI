import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HowItWorksPage from "./page";

describe("How it works page", () => {
  it("has one main heading and the agent steps", () => {
    render(<HowItWorksPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("How the agent works");
    const steps = within(screen.getByRole("region", { name: "Agent steps" })).getAllByRole(
      "article",
    );
    expect(steps.map((s) => s.textContent)).toEqual([
      expect.stringContaining("Olostep Search"),
      expect.stringContaining("Olostep Scrapes"),
      expect.stringContaining("outreach email"),
    ]);
  });

  it("explains how to use the app, the fit score and tips", () => {
    render(<HowItWorksPage />);
    const use = screen.getByRole("heading", { name: "Using ExportHunter" }).parentElement!;
    expect(within(use).getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("heading", { name: "Reading the fit score" })).toBeInTheDocument();
    for (const label of ["Fit 70+", "Fit 40-69", "Below 40"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText(/scores under 30 move to/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tips for better results" })).toBeInTheDocument();
  });

  it("marks How it works as current and links to the finder", () => {
    render(<HowItWorksPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "How it works" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Find buyers now" })).toHaveAttribute("href", "/");
  });
});
