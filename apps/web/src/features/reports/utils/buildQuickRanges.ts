import { endOfMonth, format, startOfMonth, startOfQuarter, startOfYear, subMonths } from "date-fns";
import { ISO_DATE_FORMAT } from "../constants.ts";
import type { QuickRange } from "../types.ts";

const formatDate = (date: Date) => format(date, ISO_DATE_FORMAT);

/** Common periods ending today (last month ends on its last day). */
export const buildQuickRanges = (today: Date): QuickRange[] => {
  const lastMonth = subMonths(today, 1);

  return [
    { label: "This month", from: formatDate(startOfMonth(today)), to: formatDate(today) },
    { label: "Last month", from: formatDate(startOfMonth(lastMonth)), to: formatDate(endOfMonth(lastMonth)) },
    { label: "This quarter", from: formatDate(startOfQuarter(today)), to: formatDate(today) },
    { label: "Year to date", from: formatDate(startOfYear(today)), to: formatDate(today) },
  ];
};
