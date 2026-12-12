import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmailPanel } from "./EmailPanel";

const draft = {
  subject: "Cotton bed linen",
  body: "Hello team,\nWe make linen.",
  hooks: ["Since 2007"],
};

function stubClipboard(writeText: (t: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

afterEach(() => {
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
});

describe("EmailPanel", () => {
  it("shows a loading message", () => {
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail={null}
        email={{ state: "loading" }}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/writing a personal email/);
  });

  it("renders the subject, body and facts used", () => {
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail={null}
        email={{ state: "ready", draft }}
        onRetry={() => {}}
      />,
    );
    expect(screen.getByRole("region", { name: "Outreach email to T.M." })).toBeInTheDocument();
    expect(screen.getByText("Cotton bed linen")).toBeInTheDocument();
    expect(screen.getByText(/We make linen/)).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("Since 2007");
    expect(screen.queryByRole("link", { name: "Open in email app" })).not.toBeInTheDocument();
  });

  it("copies subject and body and confirms", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail={null}
        email={{ state: "ready", draft }}
        onRetry={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    expect(await screen.findByText("Copied")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(
      "Subject: Cotton bed linen\n\nHello team,\nWe make linen.",
    );
  });

  it("tells the user when copying fails", async () => {
    stubClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail={null}
        email={{ state: "ready", draft }}
        onRetry={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    expect(await screen.findByText("Copy failed, select the text")).toBeInTheDocument();
  });

  it("renders repeated hooks without key collisions", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const dup = { ...draft, hooks: ["Same", "Same"] };
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail={null}
        email={{ state: "ready", draft: dup }}
        onRetry={() => {}}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(spy.mock.calls.flat().join(" ")).not.toMatch(/same key/i);
  });

  it("offers a mailto link when the buyer email is known", () => {
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail="a@b.de"
        email={{ state: "ready", draft }}
        onRetry={() => {}}
      />,
    );
    const href = screen.getByRole("link", { name: "Open in email app" }).getAttribute("href")!;
    expect(href.startsWith("mailto:a@b.de?subject=Cotton%20bed%20linen&body=")).toBe(true);
  });

  it("shows an error with a working retry button", () => {
    const onRetry = vi.fn();
    render(
      <EmailPanel
        buyerName="T.M."
        buyerEmail={null}
        email={{ state: "error", error: "Failed" }}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
