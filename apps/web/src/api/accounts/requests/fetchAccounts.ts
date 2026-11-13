import type { Account } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";

export const fetchAccounts = () => requestJson<Account[]>("/api/accounts");
