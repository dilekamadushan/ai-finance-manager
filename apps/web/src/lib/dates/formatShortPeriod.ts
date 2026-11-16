import { format, isSameMonth, parseISO } from "date-fns";

/** "Oct 1–16", or "Oct 30–Nov 2" across months. */
export const formatShortPeriod = (from: string, to: string) => {
  const fromDate = parseISO(from);
  const toDate = parseISO(to);

  if (isSameMonth(fromDate, toDate)) return `${format(fromDate, "MMM d")}–${format(toDate, "d")}`;

  return `${format(fromDate, "MMM d")}–${format(toDate, "MMM d")}`;
};
