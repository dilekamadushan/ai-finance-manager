import type { RecurringTransaction } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { RECURRING_PATH } from "../constants.ts";
import type { ReplaceRecurringTransactionOptions } from "../types.ts";

export const replaceRecurringTransaction = ({
  recurringTransactionId,
  request,
  idempotencyKey,
}: ReplaceRecurringTransactionOptions) =>
  requestJson<RecurringTransaction>(`${RECURRING_PATH}/${recurringTransactionId}`, {
    method: "PUT",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    body: JSON.stringify(request),
  });
