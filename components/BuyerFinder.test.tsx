import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuyerFinder } from "./BuyerFinder";

type Handler = (body: Record<string, unknown>) => Response | Promise<Response>;

function stubApi(handlers: Record<string, Handler>) {
  const fetchMock = vi.fn(async (path: string, init: RequestInit) => {
    const handler = handlers[path];
    if (!handler) throw new Error(`Unexpected fetch ${path}`);
    return handler(JSON.parse(String(init.body)));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function stubViewport(desktop: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: desktop, addEventListener() {}, removeEventListener() {} })),
  );
}

const lead = (url: string, company: string, fitScore: number) => ({
  status: "ok",
  url,
  company,
  city: "Berlin",
  country: "Germany",
  sells: "Linen",
  email: null,
  phone: null,
  isBuyer: true,
  fitScore,
  whyFit: `${company} fits`,
});

const candidates = [
  { url: "https://low.de", title: "Low", description: "" },
  { url: "https://broken.de", title: "Broken", description: "" },
  { url: "https://high.de", title: "High", description: "" },
];

const enrich: Handler = (body) => {
  if (body.url === "https://broken.de")
    return Response.json({ error: "Could not read site" }, { status: 502 });
  if (body.url === "https://low.de")
    return Response.json({ lead: lead("https://low.de", "Low GmbH", 40) });
  return Response.json({ lead: lead("https://high.de", "High GmbH", 95) });
};

async function search() {
  await userEvent.type(screen.getByLabelText("What do you export?"), "cotton bed linen");
  await userEvent.type(screen.getByLabelText("Target country"), "Germany");
  await userEvent.type(screen.getByLabelText(/Your company/), "Lahore Linen Co");
  await userEvent.click(screen.getByRole("button", { name: "Find buyers" }));
}

beforeEach(() => stubViewport(false));
afterEach(() => vi.unstubAllGlobals());

describe("BuyerFinder", () => {
  it("searches, enriches, ranks by fit and marks failed sites", async () => {
    const fetchMock = stubApi({
      "/api/search": () =>
        Response.json({ candidates, searchId: "6f1c2b8e-2f43-4b6a-9d55-7f2f6a1d3c11" }),
      "/api/enrich": enrich,
    });
    render(<BuyerFinder />);
    await search();

    expect(await screen.findByText(/Found 2 likely buyers, ranked by fit/)).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Buyers ranked by fit" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("High GmbH");
    expect(items[1]).toHaveTextContent("Low GmbH");
    const other = screen.getByRole("list", { name: "Other results", hidden: true });
    expect(other).toHaveTextContent("Could not read site");

    const enrichCalls = fetchMock.mock.calls.filter(([p]) => p === "/api/enrich");
    expect(enrichCalls).toHaveLength(3);
    expect(JSON.parse(String(enrichCalls[0][1].body))).toMatchObject({
      product: "cotton bed linen",
      country: "Germany",
      searchId: "6f1c2b8e-2f43-4b6a-9d55-7f2f6a1d3c11",
    });
  });

  it("drafts an email under the selected card on mobile and does not refetch on reselect", async () => {
    const fetchMock = stubApi({
      "/api/search": () => Response.json({ candidates }),
      "/api/enrich": enrich,
      "/api/email": () =>
        Response.json({ draft: { subject: "Linen for High", body: "Hello", hooks: ["Fact"] } }),
    });
    render(<BuyerFinder />);
    await search();
    await screen.findByText(/Found 2 likely buyers/);

    const items = within(screen.getByRole("list", { name: "Buyers ranked by fit" })).getAllByRole(
      "listitem",
    );
    await userEvent.click(within(items[0]).getByRole("button", { name: "Draft email" }));
    const panel = await within(items[0]).findByRole("region", {
      name: "Outreach email to High GmbH",
    });
    expect(await within(panel).findByText("Linen for High")).toBeInTheDocument();

    const emailCall = fetchMock.mock.calls.find(([p]) => p === "/api/email")!;
    expect(JSON.parse(String(emailCall[1].body))).toMatchObject({
      url: "https://high.de",
      company: "Lahore Linen Co",
      buyer: { company: "High GmbH", sells: "Linen" },
    });

    await userEvent.click(within(items[1]).getByRole("button", { name: "Draft email" }));
    await userEvent.click(within(items[0]).getByRole("button", { name: "Draft email" }));
    await waitFor(() =>
      expect(fetchMock.mock.calls.filter(([p]) => p === "/api/email")).toHaveLength(2),
    );
  });

  it("shows the email panel in the side column on desktop", async () => {
    stubViewport(true);
    stubApi({
      "/api/search": () => Response.json({ candidates }),
      "/api/enrich": enrich,
      "/api/email": () => Response.json({ draft: { subject: "S", body: "B", hooks: [] } }),
    });
    render(<BuyerFinder />);
    await search();
    await screen.findByText(/Found 2 likely buyers/);
    const aside = screen.getByRole("complementary");
    expect(aside).toHaveTextContent("Pick a buyer");
    await userEvent.click(screen.getAllByRole("button", { name: "Draft email" })[0]);
    expect(
      await within(aside).findByRole("region", { name: /Outreach email to High GmbH/ }),
    ).toBeInTheDocument();
  });

  it("explains when no buyer sites are found and lets the user try again", async () => {
    const fetchMock = stubApi({ "/api/search": () => Response.json({ candidates: [] }) });
    render(<BuyerFinder />);
    await search();
    expect(await screen.findByText(/No buyer sites found/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("moves non-buyers out of the main list and says so", async () => {
    stubApi({
      "/api/search": () => Response.json({ candidates: [candidates[0]] }),
      "/api/enrich": () =>
        Response.json({ lead: { ...lead("https://low.de", "Directory Ltd", 80), isBuyer: false } }),
    });
    render(<BuyerFinder />);
    await search();
    expect(await screen.findByText(/No strong buyers found/)).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Buyers ranked by fit" })).not.toBeInTheDocument();
    expect(screen.getByText(/Other results \(1\)/)).toBeInTheDocument();
  });

  it("shows the server error when search fails", async () => {
    stubApi({
      "/api/search": () =>
        Response.json({ error: "Search service failed, try again" }, { status: 502 }),
    });
    render(<BuyerFinder />);
    await search();
    expect(await screen.findByRole("status")).toHaveTextContent("Search service failed, try again");
    expect(screen.getByRole("button", { name: "Find buyers" })).toBeEnabled();
  });
});
