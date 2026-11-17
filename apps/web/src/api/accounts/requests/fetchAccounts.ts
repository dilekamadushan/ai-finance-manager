import type { Account } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ACCOUNTS_PATH } from "../constants.ts";

export const fetchAccounts = () => requestJson<Account[]>(`${ACCOUNTS_PATH}?includeArchived=true`);
