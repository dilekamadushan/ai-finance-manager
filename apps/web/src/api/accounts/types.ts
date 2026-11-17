import type { CreateAccountRequest, UpdateAccountRequest } from "@spiich/shared";

/** One user action: a new key per click, reused if that same request is retried. */
export type CreateAccountOptions = { request: CreateAccountRequest; idempotencyKey: string };

export type AccountActionOptions = { accountId: string; idempotencyKey: string };

/** Only the fields being changed. */
export type UpdateAccountOptions = AccountActionOptions & { request: UpdateAccountRequest };
