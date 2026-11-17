import { z } from "zod";

/** Who a transaction's description is about, so a correction is saved under that name in the user's profile. */
export const counterpartySchema = z.object({
  counterparty: z.string().min(1).describe("The customer, supplier or payee as written, e.g. 'Nordlys AB'"),
});
