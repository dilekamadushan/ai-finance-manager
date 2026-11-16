import { format, parseISO } from "date-fns";
import { MONTH_LABEL_FORMAT } from "../constants.ts";

/** "2026-11" → "Nov". */
export const formatMonthLabel = (month: string) => format(parseISO(`${month}-01`), MONTH_LABEL_FORMAT);
