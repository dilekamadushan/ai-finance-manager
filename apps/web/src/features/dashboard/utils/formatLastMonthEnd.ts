import { format, parseISO, subDays } from "date-fns";

/** The day before this month started: "Oct 31". */
export const formatLastMonthEnd = (monthStart: string) => format(subDays(parseISO(monthStart), 1), "MMM d");
