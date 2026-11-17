import { createAccountRequestSchema } from "./createAccountRequestSchema.ts";

/** Only the fields being changed; the currency is set when the account is created. */
export const updateAccountRequestSchema = createAccountRequestSchema
  .omit({ currency: true })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, { error: "Change at least one field" });
