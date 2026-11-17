import type { Account } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { ACCOUNTS_PATH } from "../constants.ts";
import type { AccountActionOptions } from "../types.ts";

export const archiveAccount = ({ accountId, idempotencyKey }: AccountActionOptions) =>
  requestJson<Account>(`${ACCOUNTS_PATH}/${accountId}/archive`, {
    method: "POST",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
  });
