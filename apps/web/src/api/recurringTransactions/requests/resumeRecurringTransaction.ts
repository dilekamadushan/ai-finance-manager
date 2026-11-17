import type { RecurringTransaction } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { RECURRING_PATH } from "../constants.ts";
import type { RecurringTransactionActionOptions } from "../types.ts";

export const resumeRecurringTransaction = ({
  recurringTransactionId,
  idempotencyKey,
}: RecurringTransactionActionOptions) =>
  requestJson<RecurringTransaction>(`${RECURRING_PATH}/${recurringTransactionId}/resume`, {
    method: "POST",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
  });
