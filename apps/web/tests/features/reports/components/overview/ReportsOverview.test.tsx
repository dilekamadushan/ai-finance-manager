import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ReportsOverview } from "@/features/reports/index.ts";
import { testAccounts } from "../../../../fixtures.ts";
import {
  buildAccountLedger,
  buildBalanceSheet,
  buildIncomeStatement,
  buildTrialBalance,
} from "../../../../helpers/buildReports.ts";
import { mockFetch } from "../../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../../helpers/renderWithProviders.tsx";

const mockReports = () =>
  mockFetch([
    { method: "GET", path: "/api/reports/income-statement", body: buildIncomeStatement() },
    { method: "GET", path: "/api/reports/balance-sheet", body: buildBalanceSheet() },
    { method: "GET", path: "/api/reports/trial-balance", body: buildTrialBalance() },
    { method: "GET", path: "/api/accounts", body: testAccounts },
    { method: "GET", path: "/api/accounts/acc-1010/ledger", body: buildAccountLedger() },
  ]);

describe("Reports overview", () => {
  it("shows every report as a tile with its key figure and a link to open it", async () => {
    mockReports();
    renderWithProviders(<ReportsOverview />, { route: "/reports" });

    const incomeStatement = screen.getByRole("region", { name: "Income statement" });
    const balanceSheet = screen.getByRole("region", { name: "Balance sheet" });
    const trialBalance = screen.getByRole("region", { name: "Trial balance" });

    expect(await within(incomeStatement).findByText(/8,000\.00/)).toBeInTheDocument();

    expect(within(incomeStatement).getByRole("link", { name: /Open income statement/ })).toHaveAttribute(
      "href",
      "/reports/income-statement"
    );

    expect(await within(balanceSheet).findByText(/Assets = liabilities \+ equity/)).toBeInTheDocument();
    expect(await within(trialBalance).findByText("Balanced")).toBeInTheDocument();
    expect(within(trialBalance).getByText(/3 accounts/)).toBeInTheDocument();
  });

  it("starts the ledger tile on the first asset account and shows its balance today", async () => {
    mockReports();
    renderWithProviders(<ReportsOverview />, { route: "/reports" });

    const ledger = screen.getByRole("region", { name: "Account ledger" });

    expect(await within(ledger).findByText(/Balance today/)).toHaveTextContent(/8,000\.00/);
    expect(within(ledger).getByLabelText("Account")).toHaveValue("acc-1010");

    expect(within(ledger).getByRole("link", { name: /Open account ledger/ })).toHaveAttribute(
      "href",
      "/reports/ledger/acc-1010"
    );
  });

  it("suggests questions that open Ask AI with the question filled in", () => {
    mockReports();
    renderWithProviders(<ReportsOverview />, { route: "/reports" });

    expect(screen.getByRole("link", { name: "How much cash do we have right now?" })).toHaveAttribute(
      "href",
      "/chat?question=How+much+cash+do+we+have+right+now%3F"
    );
  });

  // Clicking anywhere on a tile needs real layout (the link stretches over the card): the e2e test covers it.
  it("lets the ledger tile's account picker change the account without opening the report", async () => {
    const user = userEvent.setup();

    mockReports();
    renderWithProviders(<ReportsOverview />, { route: "/reports" });

    const ledger = screen.getByRole("region", { name: "Account ledger" });

    await within(ledger).findByText(/Balance today/);
    await user.selectOptions(within(ledger).getByLabelText("Account"), "acc-6000");

    expect(screen.getByTestId("location")).toHaveTextContent(/^\/reports$/);

    expect(await within(ledger).findByRole("link", { name: /Open account ledger/ })).toHaveAttribute(
      "href",
      "/reports/ledger/acc-6000"
    );
  });
});
