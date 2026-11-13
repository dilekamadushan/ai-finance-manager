import { ledgerSchema } from "./ledgerSchema.ts";

export const idempotencyStatus = ledgerSchema.enum("idempotency_status", ["in_progress", "completed"]);
