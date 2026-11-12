import type { Account, AccountType } from "@spiich/shared";

const account = (code: string, name: string, type: AccountType): Account => ({
  id: `acc-${code}`,
  code,
  name,
  type,
  parentId: null,
  currency: code === "1030" ? "EUR" : "USD",
  archived: false,
});

export const accounts: Account[] = [
  account("1010", "Checking", "asset"),
  account("1020", "Savings", "asset"),
  account("1030", "EUR account", "asset"),
  account("1100", "Accounts receivable", "asset"),
  account("1200", "Prepaid expenses", "asset"),
  account("2000", "Accounts payable", "liability"),
  account("2110", "Amex credit card", "liability"),
  account("2120", "Visa credit card", "liability"),
  account("3000", "Owner's capital", "equity"),
  account("4000", "Sales", "revenue"),
  account("4100", "Services", "revenue"),
  account("6000", "Rent", "expense"),
  account("6100", "Office supplies", "expense"),
  account("6200", "Software", "expense"),
  account("6300", "Payroll", "expense"),
  account("6400", "Contractors", "expense"),
  account("6500", "Advertising", "expense"),
];
