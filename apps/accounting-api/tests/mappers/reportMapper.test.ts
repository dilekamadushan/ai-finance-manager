import { describe, expect, it } from "vitest";
import {
  buildAccountLedger,
  buildBalanceSheet,
  buildIncomeStatement,
  buildTrialBalance,
} from "../../src/mappers/reportMapper.ts";
import type { AccountTotalsRow } from "../../src/repositories/types.ts";

const buildRow = ({ code, type, debits, credits }: Omit<AccountTotalsRow, "accountId" | "name">): AccountTotalsRow => ({
  accountId: `account-${code}`,
  code,
  name: `Account ${code}`,
  type,
  debits,
  credits,
});

// Owner put in 50,000; rent 12,000 paid; sales 20,000 received; a card purchase of 100 USD at 10.5 = 1,050.
const ROWS: AccountTotalsRow[] = [
  buildRow({ code: "1930", type: "asset", debits: "70000.000000000000", credits: "12000.000000000000" }),
  buildRow({ code: "2081", type: "equity", debits: "0", credits: "50000.000000000000" }),
  buildRow({ code: "2890", type: "liability", debits: "0", credits: "1050.000000000000" }),
  buildRow({ code: "3001", type: "revenue", debits: "3000.000000000000", credits: "23000.000000000000" }),
  buildRow({ code: "5010", type: "expense", debits: "12000.000000000000", credits: "0" }),
  buildRow({ code: "5420", type: "expense", debits: "1050.000000000000", credits: "0" }),
  buildRow({ code: "6000", type: "expense", debits: "500.000000000000", credits: "500.000000000000" }),
];

describe("buildTrialBalance", () => {
  it("puts each net balance in its debit or credit column, drops zero balances, and balances", () => {
    const trialBalance = buildTrialBalance({ asOf: "2026-12-31", rows: ROWS });

    expect(trialBalance.rows.map((row) => [row.code, row.debit, row.credit])).toEqual([
      ["1930", "58000.0000", "0.0000"],
      ["2081", "0.0000", "50000.0000"],
      ["2890", "0.0000", "1050.0000"],
      ["3001", "0.0000", "20000.0000"],
      ["5010", "12000.0000", "0.0000"],
      ["5420", "1050.0000", "0.0000"],
    ]);

    expect(trialBalance).toMatchObject({
      currency: "SEK",
      totalDebits: "71050.0000",
      totalCredits: "71050.0000",
      difference: "0.0000",
    });
  });

  it("totals from exact amounts, so converted lines that round differently still balance", () => {
    const trialBalance = buildTrialBalance({
      asOf: "2026-12-31",
      rows: [
        buildRow({ code: "1930", type: "asset", debits: "100.000033333333", credits: "0" }),
        buildRow({ code: "5010", type: "expense", debits: "100.000033333333", credits: "0" }),
        buildRow({ code: "3001", type: "revenue", debits: "0", credits: "200.000066666666" }),
      ],
    });

    expect(trialBalance.difference).toBe("0.0000");
    expect(trialBalance.totalDebits).toBe(trialBalance.totalCredits);
  });
});

describe("buildIncomeStatement", () => {
  it("shows revenue and expenses on their normal side and their difference as net income", () => {
    const statement = buildIncomeStatement({ from: "2026-01-01", to: "2026-12-31", rows: ROWS });

    expect(statement.revenue).toEqual({
      lines: [{ accountId: "account-3001", code: "3001", name: "Account 3001", type: "revenue", amount: "20000.0000" }],
      total: "20000.0000",
    });

    expect(statement.expenses.total).toBe("13050.0000");
    expect(statement.expenses.lines.map((line) => line.code)).toEqual(["5010", "5420"]);
    expect(statement.netIncome).toBe("6950.0000");
  });
});

describe("buildBalanceSheet", () => {
  it("adds unclosed profit to equity as current earnings, so assets equal liabilities plus equity", () => {
    const sheet = buildBalanceSheet({ asOf: "2026-12-31", rows: ROWS });

    expect(sheet.assets.total).toBe("58000.0000");
    expect(sheet.liabilities.total).toBe("1050.0000");
    expect(sheet.equity.total).toBe("50000.0000");
    expect(sheet.currentEarnings).toBe("6950.0000");
    expect(sheet.totalEquity).toBe("56950.0000");
    expect(sheet.totalLiabilitiesAndEquity).toBe("58000.0000");
    expect(sheet.difference).toBe("0.0000");
  });
});

describe("buildAccountLedger", () => {
  it("formats entry numbers and rounds amounts and balances to four decimals", () => {
    const ledger = buildAccountLedger({
      account: { accountId: "account-1930", code: "1930", name: "Bank", type: "asset" },
      from: "2026-02-01",
      to: "2026-12-31",
      page: 1,
      pageSize: 20,
      summary: {
        openingBalance: "51000.000000000000",
        closingBalance: "39000.000000000000",
        periodDebits: "0",
        periodCredits: "12000.000000000000",
        lineCount: 1,
      },
      lines: [
        {
          entryId: "entry-1",
          number: "1003",
          entryDate: "2026-02-01",
          description: "Rent",
          side: "credit",
          amount: "12000.000000000000",
          balance: "39000.000000000000",
        },
      ],
    });

    expect(ledger).toMatchObject({
      openingBalance: "51000.0000",
      closingBalance: "39000.0000",
      periodDebits: "0.0000",
      periodCredits: "12000.0000",
      total: 1,
    });

    expect(ledger.lines).toEqual([
      {
        entryId: "entry-1",
        entryNumber: "JE-1003",
        date: "2026-02-01",
        description: "Rent",
        side: "credit",
        amount: "12000.0000",
        balance: "39000.0000",
      },
    ]);
  });
});
