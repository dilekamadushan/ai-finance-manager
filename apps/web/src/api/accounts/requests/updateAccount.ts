import type { Account } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { ACCOUNTS_PATH } from "../constants.ts";
import type { UpdateAccountOptions } from "../types.ts";

export const updateAccount = ({ accountId, request, idempotencyKey }: UpdateAccountOptions) =>
  requestJson<Account>(`${ACCOUNTS_PATH}/${accountId}`, {
    method: "PATCH",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    body: JSON.stringify(request),
  });
