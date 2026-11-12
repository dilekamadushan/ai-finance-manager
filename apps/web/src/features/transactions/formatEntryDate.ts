import { format, parseISO } from "date-fns";

export const formatEntryDate = (isoDate: string) => format(parseISO(isoDate), "MMM d, yyyy");
