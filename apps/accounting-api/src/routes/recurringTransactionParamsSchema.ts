import { z } from "zod";

export const recurringTransactionParamsSchema = z.object({
  recurringTransactionId: z.uuid({ error: "Not a valid recurring transaction id" }),
});
