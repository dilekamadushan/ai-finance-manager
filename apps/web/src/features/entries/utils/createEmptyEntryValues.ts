import { BASE_CURRENCY } from "@spiich/shared";
import { getTodayIsoDate } from "@/lib/dates/getTodayIsoDate.ts";
import { createEmptyLine } from "./createEmptyLine.ts";
import type { EntryFormValues } from "../types.ts";

export const createEmptyEntryValues = (): EntryFormValues => ({
  date: getTodayIsoDate(),
  description: "",
  currency: BASE_CURRENCY,
  exchangeRate: "1",
  lines: [createEmptyLine(), createEmptyLine()],
});
