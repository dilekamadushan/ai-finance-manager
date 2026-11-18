import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrialBalanceTable } from "@/features/reports/components/trialBalance/TrialBalanceTable.tsx";
import { buildTrialBalance } from "../../../../helpers/buildReports.ts";
import { renderWithProviders } from "../../../../helpers/renderWithProviders.tsx";

const EUR_ACCOUNT_ROW = {
  accountId: "acc-1940",
  code: "1940",
  name: "EUR account",
  type: "asset" as const,
  currency: "EUR" as const,
  debit: "9300.0000",
  credit: "0.0000",
  ownBalance: "800.0000",
};

describe("TrialBalanceTable", () => {
  it("shows an account in another currency in SEK with its own-currency balance underneath", () => {
    const report = buildTrialBalance();

    renderWithProviders(<TrialBalanceTable report={{ ...report, rows: [...report.rows, EUR_ACCOUNT_ROW] }} />);

    const eurRow = screen.getByRole("row", { name: /EUR account/ });
    const checkingRow = screen.getByRole("row", { name: /Checking/ });

    expect(eurRow).toHaveTextContent(/9,300\.00/);
    expect(eurRow).toHaveTextContent(/€\s?800\.00/);
    expect(within(checkingRow).queryByText(/€/)).not.toBeInTheDocument();
  });
});
