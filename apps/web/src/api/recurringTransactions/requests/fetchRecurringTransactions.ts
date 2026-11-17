import type { RecurringTransaction } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { RECURRING_PATH } from "../constants.ts";

export const fetchRecurringTransactions = () => requestJson<RecurringTransaction[]>(RECURRING_PATH);
