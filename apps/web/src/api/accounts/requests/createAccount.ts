import type { Account } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { ACCOUNTS_PATH } from "../constants.ts";
import type { CreateAccountOptions } from "../types.ts";

export const createAccount = ({ request, idempotencyKey }: CreateAccountOptions) =>
  requestJson<Account>(ACCOUNTS_PATH, {
    method: "POST",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    body: JSON.stringify(request),
  });
