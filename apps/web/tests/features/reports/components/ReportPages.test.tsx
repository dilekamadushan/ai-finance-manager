import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import {
  AccountLedgerReport,
  BalanceSheetReport,
  IncomeStatementReport,
  TrialBalanceReport,
} from "@/features/reports/index.ts";
import { buildQuickRanges } from "@/features/reports/utils/buildQuickRanges.ts";
import { testAccounts } from "../../../fixtures.ts";
import {
  buildAccountLedger,
  buildBalanceSheet,
  buildIncomeStatement,
  buildTrialBalance,
} from "../../../helpers/buildReports.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";

const readLocation = () => screen.getByTestId("location").textContent;

const LEDGER_ROUTES = (
  <Routes>
    <Route path="/reports/ledger" element={<AccountLedgerReport />} />
    <Route path="/reports/ledger/:accountId" element={<AccountLedgerReport />} />
  </Routes>
);

describe("Trial balance page", () => {
  it("links back to Reports, sums up the check beside the table, and opens an account's ledger in context", async () => {
    const requests = mockFetch([{ method: "GET", path: "/api/reports/trial-balance", body: buildTrialBalance() }]);

    renderWithProviders(<TrialBalanceReport />, { route: "/reports/trial-balance" });

    const table = await screen.findByRole("table", { name: "Trial balance" });

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Reports");
    expect(screen.getByRole("link", { name: "Reports" })).toHaveAttribute("href", "/reports");
    expect(screen.getByRole("region", { name: "In balance" })).toHaveTextContent(/Debits SEK\s20,000\.00 = Credits/);

    expect(within(table).getByRole("link", { name: /1010 Checking/ })).toHaveAttribute(
      "href",
      "/reports/ledger/acc-1010?via=trial-balance&to=2026-11-15"
    );

    fireEvent.change(screen.getByLabelText("As of (default)"), { target: { value: "2026-06-30" } });

    expect(readLocation()).toBe("/reports/trial-balance?asOf=2026-06-30");
    expect(await screen.findByRole("table", { name: "Trial balance" })).toBeInTheDocument();
    expect(requests.some((request) => request.url.endsWith("/trial-balance?asOf=2026-06-30"))).toBe(true);
  });

  it("says so when the figures don't balance", async () => {
    mockFetch([
      { method: "GET", path: "/api/reports/trial-balance", body: buildTrialBalance({ difference: "0.0100" }) },
    ]);

    renderWithProviders(<TrialBalanceReport />, { route: "/reports/trial-balance" });

    expect(await screen.findByRole("region", { name: "In balance" })).toHaveTextContent("Out of balance");
  });

  it("shows an error with a retry when the report fails to load", async () => {
    mockFetch([
      { method: "GET", path: "/api/reports/trial-balance", status: 500, body: { title: "Server error", status: 500 } },
    ]);

    renderWithProviders(<TrialBalanceReport />, { route: "/reports/trial-balance" });

    expect(await screen.findByText("Couldn't load the trial balance")).toBeInTheDocument();
  });
});

describe("Income statement page", () => {
  it("shows net income beside the table, and a quick range sets both dates", async () => {
    const user = userEvent.setup();
    const yearToDate = buildQuickRanges(new Date()).find((range) => range.label === "Year to date")!;

    mockFetch([{ method: "GET", path: "/api/reports/income-statement", body: buildIncomeStatement() }]);
    renderWithProviders(<IncomeStatementReport />, { route: "/reports/income-statement" });

    const table = await screen.findByRole("table", { name: "Income statement" });

    expect(within(table).getByRole("row", { name: /Net income/ })).toHaveTextContent(/8,000\.00/);
    expect(screen.getByRole("region", { name: "Net income" })).toHaveTextContent(/8,000\.00/);
    expect(screen.getByLabelText("From (default)")).toHaveValue("2026-01-01");
    expect(screen.getByLabelText("To (default)")).toHaveValue("2026-11-15");

    await user.click(screen.getByRole("button", { name: "Year to date" }));

    expect(readLocation()).toBe(`/reports/income-statement?from=${yearToDate.from}&to=${yearToDate.to}`);
    expect(screen.getByRole("button", { name: "Year to date" })).toHaveAttribute("aria-pressed", "true");
  });

  it("never offers an end before the start, and moving From past To moves To along", async () => {
    mockFetch([{ method: "GET", path: "/api/reports/income-statement", body: buildIncomeStatement() }]);
    renderWithProviders(<IncomeStatementReport />, { route: "/reports/income-statement" });

    await screen.findByRole("table", { name: "Income statement" });

    expect(screen.getByLabelText("From (default)")).toHaveAttribute("max", "2026-11-15");
    expect(screen.getByLabelText("To (default)")).toHaveAttribute("min", "2026-01-01");

    fireEvent.change(screen.getByLabelText("From (default)"), { target: { value: "2026-12-01" } });

    expect(readLocation()).toBe("/reports/income-statement?from=2026-12-01&to=2026-12-01");
  });
});

describe("Balance sheet page", () => {
  it("states assets = liabilities + equity beside the table", async () => {
    mockFetch([{ method: "GET", path: "/api/reports/balance-sheet", body: buildBalanceSheet() }]);

    renderWithProviders(<BalanceSheetReport />, { route: "/reports/balance-sheet" });

    expect(await screen.findByRole("table", { name: "Balance sheet" })).toBeInTheDocument();

    expect(screen.getByRole("region", { name: "Assets = liabilities + equity" })).toHaveTextContent(
      /Assets SEK\s8,000\.00 = Liabilities SEK\s0\.00 \+ Equity SEK\s8,000\.00/
    );
  });
});

describe("Account ledger page", () => {
  it("keeps the report it came from in the breadcrumb, sums up the period, and pages through the lines", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "GET", path: "/api/accounts/acc-1010/ledger", body: buildAccountLedger({ total: 30 }) },
    ]);

    renderWithProviders(LEDGER_ROUTES, {
      route: "/reports/ledger/acc-1010?via=income-statement&from=2026-01-01&to=2026-11-15",
    });

    const table = await screen.findByRole("table", { name: "Ledger for 1010 Checking" });
    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });

    expect(within(breadcrumb).getByRole("link", { name: "Income statement" })).toHaveAttribute(
      "href",
      "/reports/income-statement?from=2026-01-01&to=2026-11-15"
    );

    expect(within(breadcrumb).getByText("1010 Checking")).toHaveAttribute("aria-current", "page");

    const summary = screen.getByRole("region", { name: "Summary" });

    expect(within(summary).getByText("Opening balance · Nov 1, 2026")).toBeInTheDocument();
    expect(within(summary).getByText("Closing balance · Nov 15, 2026")).toBeInTheDocument();
    expect(within(summary).getByText("Increases (debits)").parentElement).toHaveTextContent(/20,000\.00/);
    expect(within(summary).getByText("Decreases (credits)").parentElement).toHaveTextContent(/12,000\.00/);

    expect(within(table).getByRole("link", { name: "JE-1006" })).toHaveAttribute(
      "href",
      "/transactions?selected=entry-rent"
    );

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(readLocation()).toBe("/reports/ledger/acc-1010?via=income-statement&from=2026-01-01&to=2026-11-15&page=2");
    expect(requests.some((request) => request.url.includes("/ledger?from=2026-01-01&to=2026-11-15&page=2"))).toBe(true);
  });

  it("asks for an account when none is chosen, and opens the chosen account's ledger", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "GET", path: "/api/accounts/acc-1010/ledger", body: buildAccountLedger() },
    ]);

    renderWithProviders(LEDGER_ROUTES, { route: "/reports/ledger" });

    expect(screen.getByText(/Choose an account to see its lines/)).toBeInTheDocument();

    await screen.findAllByRole("option", { name: "1010 · Checking" });
    await user.selectOptions(screen.getAllByLabelText("Account")[0]!, "acc-1010");

    expect(readLocation()).toBe("/reports/ledger/acc-1010");
    expect(await screen.findByRole("table", { name: "Ledger for 1010 Checking" })).toBeInTheDocument();
  });
});
