import type { RecurringTransaction } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { RECURRING_PATH } from "../constants.ts";
import type { SaveRecurringTransactionOptions } from "../types.ts";

export const createRecurringTransaction = ({ request, idempotencyKey }: SaveRecurringTransactionOptions) =>
  requestJson<RecurringTransaction>(RECURRING_PATH, {
    method: "POST",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    body: JSON.stringify(request),
  });
