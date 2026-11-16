import { formatDistanceToNow, parseISO } from "date-fns";

/** "3 hours ago", for when something last happened. */
export const formatTimeAgo = (isoTimestamp: string) => formatDistanceToNow(parseISO(isoTimestamp), { addSuffix: true });
