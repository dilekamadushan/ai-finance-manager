import { ACCOUNTS_PATH } from "../constants.ts";

export const buildAccountPath = (accountId: string) => `${ACCOUNTS_PATH}/${accountId}`;
