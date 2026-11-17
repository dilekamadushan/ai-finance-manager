import { ENTRY_SIDE_SHORT_LABELS, type AccountCorrectionRequest } from "@spiich/shared";

/** The accounts the user chose, as the profile keeps them: "Dr 5460 Cleaning / Cr 1930 Business account". */
export const buildUsualAccounts = (accounts: AccountCorrectionRequest["accounts"]) =>
  accounts.map((line) => `${ENTRY_SIDE_SHORT_LABELS[line.side]} ${line.account}`).join(" / ");
