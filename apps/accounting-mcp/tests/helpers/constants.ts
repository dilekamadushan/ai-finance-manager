export const ENTRY_ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";
export const RENT_ACCOUNT_ID = "1c833ea4-250a-495c-8a7a-1dbc77d8aeb4";
export const BANK_ACCOUNT_ID = "2d944fb5-361b-4a6d-9b8b-2ecd88e9bfc5";

export const RENT_DRAFT = {
  date: "2026-11-13",
  description: "Office rent, December",
  lines: [
    { accountId: RENT_ACCOUNT_ID, side: "debit", amount: "12000" },
    { accountId: BANK_ACCOUNT_ID, side: "credit", amount: "12000" },
  ],
};

/** pino's numeric levels. */
export const LOG_LEVEL = { info: 30, warn: 40, error: 50 } as const;
