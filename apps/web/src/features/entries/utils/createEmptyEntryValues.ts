import { BASE_CURRENCY, getTodayIsoDate } from "@spiich/shared";
import { createEmptyLine } from "./createEmptyLine.ts";
import type { EntryFormValues } from "../types.ts";

export const createEmptyEntryValues = (): EntryFormValues => ({
  date: getTodayIsoDate(),
  description: "",
  currency: BASE_CURRENCY,
  lines: [createEmptyLine(), createEmptyLine()],
});
