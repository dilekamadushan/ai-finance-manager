import type { JournalEntry } from "@spiich/shared";

type Seed = [
  date: string,
  description: string,
  debitCode: string,
  creditCode: string,
  amount: string,
  status?: "draft",
];

const RECENT: Seed[] = [
  ["2026-11-11", "Office supplies", "6100", "2110", "340.00", "draft"],
  ["2026-11-10", "Acme Corp · invoice #1042", "1010", "1100", "15000.00"],
  ["2026-11-08", "Figma subscription", "6200", "2110", "45.00"],
  ["2026-11-06", "Office Depot", "6100", "2110", "340.00"],
  ["2026-11-06", "Office Depot", "6100", "2110", "340.00"],
  ["2026-11-05", "Card sales deposit", "1010", "4000", "7328.00"],
  ["2026-11-04", "Berlin client · consulting", "1030", "4100", "9072.00"],
  ["2026-11-03", "Payroll · October", "6300", "1010", "9800.00"],
  ["2026-11-01", "Office rent · November", "6000", "1010", "4800.00"],
];

const MONTHLY: Seed[] = ["10", "09", "08", "07", "06"].flatMap((month): Seed[] => [
  [`2026-${month}-12`, "Software subscriptions", "6200", "2110", "1180.00"],
  [`2026-${month}-03`, "Payroll", "6300", "1010", "9800.00"],
  [`2026-${month}-01`, "Office rent", "6000", "1010", "2400.00"],
]);

export const seedEntries = (): JournalEntry[] =>
  [...RECENT, ...MONTHLY].map(([date, description, debitCode, creditCode, amount, status], index) => ({
    id: `je-${1049 - index}`,
    number: `JE-${1049 - index}`,
    date,
    description,
    status: status ?? "posted",
    currency: debitCode === "1030" ? "EUR" : "USD",
    exchangeRate: debitCode === "1030" ? "1.08" : "1",
    lines: [
      { accountId: `acc-${debitCode}`, side: "debit", amount, memo: null },
      { accountId: `acc-${creditCode}`, side: "credit", amount, memo: null },
    ],
    total: amount,
    reversesId: null,
    reversedById: null,
    postedAt: status ? null : `${date}T09:00:00Z`,
    createdAt: `${date}T09:00:00Z`,
  }));
