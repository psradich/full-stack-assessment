// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DestinationBrowser } from "./DestinationBrowser";

vi.mock("next/navigation", () => {
  const router = { push: vi.fn(), replace: vi.fn() };
  const params = new URLSearchParams();

  return {
    useRouter: () => router,
    usePathname: () => "/",
    useSearchParams: () => params,
  };
});

const bali = {
  id: 1,
  name: "Bali",
  country: "Indonesia",
  region: "Asia",
  costLevel: "Budget",
  activities: ["Surfing"],
  averageDailyBudget: 70,
  annualVisitors: 6200000,
};

const page = (data: (typeof bali)[]) =>
  Response.json({
    data,
    pagination: {
      page: 1,
      pageSize: 12,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  });

// Answers the filter options request, and takes results from the given queue.
function mockApi(...results: Response[]) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.endsWith("/filters")
        ? Response.json({ regions: [], activities: [], costLevels: [] })
        : results.shift(),
    ),
  );
}

describe("DestinationBrowser", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("formats the budget and visitor numbers", async () => {
    mockApi(page([bali]));
    render(<DestinationBrowser />);

    expect(await screen.findByText("$70")).toBeTruthy();
    expect(screen.getByText("6,200,000")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("1 destination");
  });

  it("says when nothing matches", async () => {
    mockApi(page([]));
    render(<DestinationBrowser />);

    expect(
      await screen.findByText("No destinations match your filters."),
    ).toBeTruthy();
  });

  it("offers a retry after a failure", async () => {
    mockApi(new Response(null, { status: 500 }), page([bali]));
    render(<DestinationBrowser />);

    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Bali")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });
});
