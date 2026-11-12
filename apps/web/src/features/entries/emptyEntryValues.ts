import { BASE_CURRENCY } from "@spiich/shared";
import { emptyLine } from "./emptyLine.ts";
import type { EntryFormValues } from "./types.ts";

export const emptyEntryValues = (): EntryFormValues => ({
  date: new Date().toISOString().slice(0, 10),
  description: "",
  currency: BASE_CURRENCY,
  exchangeRate: "1",
  lines: [emptyLine(), emptyLine()],
});
