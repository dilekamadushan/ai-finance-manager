import { RECURRING_FREQUENCIES } from "@spiich/shared";
import { ledgerSchema } from "./ledgerSchema.ts";

export const recurringFrequency = ledgerSchema.enum("recurring_frequency", RECURRING_FREQUENCIES);
