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

  it("fills company, product and pitch from the exporter's website", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        profile: { company: "Lahore Linen Co", product: "Cotton bed linen", pitch: "MOQ 500 sets" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<SearchForm onSubmit={() => {}} />);
    await userEvent.type(screen.getByLabelText(/Your website/), "lahorelinen.com");
    await userEvent.click(screen.getByRole("button", { name: "Read my site" }));
    expect(await screen.findByText(/Filled from your site/)).toBeInTheDocument();
    expect(screen.getByLabelText("What do you export?")).toHaveValue("Cotton bed linen");
    expect(screen.getByLabelText(/Your company/)).toHaveValue("Lahore Linen Co");
    expect(screen.getByLabelText(/Your pitch/)).toHaveValue("MOQ 500 sets");
    expect(JSON.parse(String(fetchMock.mock.calls[0][1].body))).toEqual({
      url: "https://lahorelinen.com",
    });
    vi.unstubAllGlobals();
  });

  it("reads the site on Enter without submitting the search", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { error: "Could not read your site. Fill in the fields yourself." },
            { status: 502 },
          ),
        ),
    );
    const onSubmit = vi.fn();
    render(<SearchForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Your website/), "a.com{Enter}");
    expect(await screen.findByText(/Could not read your site/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("does not start a second site read while one is running", async () => {
    let resolve: (r: Response) => void = () => {};
    const fetchMock = vi.fn(() => new Promise<Response>((r) => (resolve = r)));
    vi.stubGlobal("fetch", fetchMock);
    render(<SearchForm onSubmit={() => {}} />);
    await userEvent.type(screen.getByLabelText(/Your website/), "a.com{Enter}{Enter}");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    resolve(Response.json({ profile: { company: "A", product: "B", pitch: "" } }));
    expect(await screen.findByText(/Filled from your site/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("rejects a non-public website without calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<SearchForm onSubmit={() => {}} />);
    await userEvent.type(screen.getByLabelText(/Your website/), "localhost");
    await userEvent.click(screen.getByRole("button", { name: "Read my site" }));
    expect(screen.getByText(/Enter a public website/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("disables submit while the agent runs", () => {
    render(<SearchForm onSubmit={() => {}} disabled />);
    expect(screen.getByRole("button", { name: "Agent working…" })).toBeDisabled();
  });
});
