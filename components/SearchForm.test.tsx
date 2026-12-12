import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SearchForm } from "./SearchForm";

describe("SearchForm", () => {
  it("has a visible label for every input", () => {
    render(<SearchForm onSubmit={() => {}} />);
    expect(screen.getByLabelText("What do you export?")).toBeInTheDocument();
    expect(screen.getByLabelText("Target country")).toBeInTheDocument();
    expect(screen.getByLabelText(/Your company/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Your pitch/)).toBeInTheDocument();
  });

  it("shows inline errors and does not submit when required fields are empty", async () => {
    const onSubmit = vi.fn();
    render(<SearchForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Find buyers" }));
    expect(onSubmit).not.toHaveBeenCalled();
    const product = screen.getByLabelText("What do you export?");
    expect(product).toHaveAttribute("aria-invalid", "true");
    expect(product).toHaveAccessibleDescription("Product is required");
    expect(screen.getByText("Country is required")).toBeInTheDocument();
  });

  it("clears a field error when the user types", async () => {
    render(<SearchForm onSubmit={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Find buyers" }));
    await userEvent.type(screen.getByLabelText("What do you export?"), "rice");
    expect(screen.queryByText("Product is required")).not.toBeInTheDocument();
  });

  it("submits trimmed values when pressing Enter", async () => {
    const onSubmit = vi.fn();
    render(<SearchForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("What do you export?"), " Basmati rice ");
    await userEvent.type(screen.getByLabelText("Target country"), "UAE{Enter}");
    expect(onSubmit).toHaveBeenCalledWith({
      product: "Basmati rice",
      country: "UAE",
      company: "",
      pitch: "",
    });
  });

  it("fills product and country from an example chip", async () => {
    render(<SearchForm onSubmit={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /cotton bed linen → Germany/ }));
    expect(screen.getByLabelText("What do you export?")).toHaveValue("100% cotton bed linen");
    expect(screen.getByLabelText("Target country")).toHaveValue("Germany");
  });

  it("disables submit while the agent runs", () => {
    render(<SearchForm onSubmit={() => {}} disabled />);
    expect(screen.getByRole("button", { name: "Agent working…" })).toBeDisabled();
  });
});
