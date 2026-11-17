import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DashboardView } from "@/features/dashboard/index.ts";
import { buildAnomalyList } from "../../../helpers/buildAnomalies.ts";
import {
  buildDashboardAccounts,
  buildDashboardSummary,
  buildDashboardTrends,
} from "../../../helpers/buildDashboard.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { buildTrialBalance } from "../../../helpers/buildReports.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";
import type { MockRoute } from "../../../helpers/types.ts";

const DASHBOARD_ROUTES: MockRoute[] = [
  { method: "GET", path: "/api/dashboard/summary", body: buildDashboardSummary() },
  { method: "GET", path: "/api/dashboard/trends", body: buildDashboardTrends() },
  { method: "GET", path: "/api/dashboard/accounts", body: buildDashboardAccounts() },
  { method: "GET", path: "/api/reports/trial-balance", body: buildTrialBalance() },
  { method: "GET", path: "/api/entries", body: { items: [buildEntry()], total: 1, page: 1, pageSize: 5 } },
  { method: "GET", path: "/agent/anomalies", body: buildAnomalyList([]) },
  { method: "GET", path: "/agent/anomalies/detection-runs/current", body: { running: false, lastCheckFailed: false } },
];

const renderDashboard = (overrides: MockRoute[] = []) => {
  const requests = mockFetch([...DASHBOARD_ROUTES, ...overrides]);

  renderWithProviders(<DashboardView />);

  return requests;
};

describe("Dashboard", () => {
  it("shows each key figure with its change, cash against last month's close", async () => {
    renderDashboard();

    const cash = screen.getByRole("region", { name: "Cash" });
    const expenses = screen.getByRole("region", { name: "Expenses" });

    expect(await within(cash).findByText(/SEK\s340,043/)).toBeInTheDocument();
    expect(within(cash).getByText("▼ 9.6% vs Oct 31")).toBeInTheDocument();
    expect(within(expenses).getByText("▲ 186.5% vs Oct 1–16")).toBeInTheDocument();
  });

  it("says the records balance while debits equal credits, and links to the gap when they don't", async () => {
    renderDashboard();

    expect(await screen.findByText("Records balance: debits = credits")).toBeInTheDocument();
  });

  it("links to the trial balance when the records don't balance", async () => {
    renderDashboard([
      { method: "GET", path: "/api/reports/trial-balance", body: buildTrialBalance({ difference: "10.0000" }) },
    ]);

    expect(await screen.findByRole("link", { name: /Records don't balance/ })).toHaveAttribute(
      "href",
      "/reports/trial-balance"
    );
  });

  it("names the biggest change and opens Ask AI with a question about it", async () => {
    renderDashboard();

    const biggestChange = await screen.findByRole("region", { name: "Biggest change" });

    expect(biggestChange).toHaveTextContent(/Consulting services \(revenue\) is down SEK\s44,500/);

    expect(within(biggestChange).getByRole("link", { name: "Ask AI about this →" })).toHaveAttribute(
      "href",
      expect.stringContaining("/chat?question=Why+did+Consulting+services+change")
    );
  });

  it("shows health and the year so far, with a way to the drafts waiting", async () => {
    renderDashboard();

    const health = await screen.findByRole("region", { name: "Health" });

    expect(await within(health).findByText("Profitable")).toBeInTheDocument();
    expect(within(health).getByText("24.8%")).toBeInTheDocument();

    expect(within(health).getByRole("link", { name: /Drafts waiting to post\s*2/ })).toHaveAttribute(
      "href",
      "/transactions?status=draft"
    );

    expect(screen.getByRole("region", { name: "Year to date" })).toHaveTextContent(/SEK\s518,236\.00/);
  });

  it("opens each account's ledger and shows the biggest expenses against last month", async () => {
    renderDashboard();

    const accounts = await screen.findByRole("region", { name: "Accounts at a glance" });
    const expenses = screen.getByRole("region", { name: "Where the money goes" });

    expect(await within(accounts).findByRole("link", { name: /1930 Business account/ })).toHaveAttribute(
      "href",
      "/reports/ledger/acc-1930"
    );

    expect(within(accounts).getByText("Profit so far")).toBeInTheDocument();
    expect(within(expenses).getByRole("link", { name: /Salaries.*new/ })).toBeInTheDocument();
    expect(within(expenses).getByRole("link", { name: /Software subscriptions.*▲ SEK\s16,650/ })).toBeInTheDocument();
  });

  it("keeps the other cards when one fails to load", async () => {
    renderDashboard([
      { method: "GET", path: "/api/dashboard/trends", status: 500, body: { title: "Boom", status: 500 } },
    ]);

    expect(await screen.findByText(/Couldn't load the trends/)).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Cash" })).getByText(/SEK\s340,043/)).toBeInTheDocument();
  });

  it("listens for ledger changes while open", async () => {
    const requests = renderDashboard();

    await screen.findByText("Records balance: debits = credits");

    expect(requests.map((request) => request.url)).toContain("/api/dashboard/events");
  });

  it("opens Add with AI with the description filled in", async () => {
    const user = userEvent.setup();

    renderDashboard();

    await user.type(screen.getByLabelText(/Describe what happened/), "Paid 2,400 rent");
    await user.click(screen.getByRole("button", { name: "Draft it" }));

    expect(screen.getByTestId("location")).toHaveTextContent("/entries/new?mode=ai&description=Paid+2%2C400+rent");
  });
});
