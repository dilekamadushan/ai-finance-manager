import type { Account } from "@spiich/shared";

export const testAccounts: Account[] = [
  {
    id: "acc-1010",
    code: "1010",
    name: "Checking",
    type: "asset",
    parentId: null,
    currency: "SEK",
    archived: false,

    hasEntries: false,
  },
  {
    id: "acc-6000",
    code: "6000",
    name: "Rent",
    type: "expense",
    parentId: null,
    currency: "SEK",
    archived: false,

    hasEntries: false,
  },
  {
    id: "acc-6100",
    code: "6100",
    name: "Office supplies",
    type: "expense",
    parentId: null,
    currency: "SEK",
    archived: false,

    hasEntries: false,
  },
];
