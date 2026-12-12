import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Row } from "@/lib/rows";
import { BuyerCard } from "./BuyerCard";

const okRow: Row = {
  state: "ok",
  url: "https://tm-textil.de/en",
  title: "T.M. Textil",
  lead: {
    status: "ok",
    url: "https://tm-textil.de/en",
    company: "T.M. Textilhandels GmbH",
    city: "Dietzenbach",
    country: "Germany",
    sells: "Home textiles",
    email: "kontakt@tm-textil.de",
    phone: null,
    isBuyer: true,
    fitScore: 90,
    whyFit: "Wholesaler of bed linen.",
  },
};

describe("BuyerCard", () => {
  it("shows the lead fields, fit score and source link", () => {
    render(<BuyerCard row={okRow} selected={false} onSelect={() => {}} />);
    expect(screen.getByRole("heading", { name: "T.M. Textilhandels GmbH" })).toBeInTheDocument();
    expect(screen.getByText("Dietzenbach, Germany")).toBeInTheDocument();
    expect(screen.getByText("Fit 90")).toBeInTheDocument();
    expect(screen.getByText("Wholesaler of bed linen.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "kontakt@tm-textil.de" })).toHaveAttribute(
      "href",
      "mailto:kontakt@tm-textil.de",
    );
    const source = screen.getByRole("link", { name: "Source: tm-textil.de" });
    expect(source).toHaveAttribute("href", okRow.url);
    expect(source).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows Not listed for missing values", () => {
    render(<BuyerCard row={okRow} selected={false} onSelect={() => {}} />);
    expect(screen.getByText("Phone").nextElementSibling).toHaveTextContent("Not listed");
  });

  it("selects with a click on the button and with the keyboard", async () => {
    const onSelect = vi.fn();
    render(<BuyerCard row={okRow} selected={false} onSelect={onSelect} />);
    const button = screen.getByRole("button", { name: "Draft email" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onSelect).toHaveBeenCalledTimes(3);
    expect(onSelect).toHaveBeenCalledWith(okRow.url);
  });

  it("shows the selected state", () => {
    render(<BuyerCard row={okRow} selected onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "Selected" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("article")).toHaveClass("bg-ink");
  });

  it("falls back to the hostname when company and title are empty", () => {
    const row: Row = {
      ...okRow,
      title: "",
      lead: { ...(okRow as Extract<Row, { state: "ok" }>).lead, company: "" },
    } as Row;
    render(<BuyerCard row={row} selected={false} onSelect={() => {}} />);
    expect(screen.getByRole("heading", { name: "tm-textil.de" })).toBeInTheDocument();
  });

  it("renders a pending card", () => {
    render(
      <BuyerCard
        row={{ state: "pending", url: "https://a.com", title: "A Co" }}
        selected={false}
        onSelect={() => {}}
      />,
    );
    expect(screen.getByRole("article", { name: "Reading a.com" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("renders an error card without a draft button", () => {
    render(
      <BuyerCard
        row={{ state: "error", url: "https://a.com", title: "A Co", error: "Could not read site" }}
        selected={false}
        onSelect={() => {}}
      />,
    );
    expect(screen.getByText("Could not read site")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
