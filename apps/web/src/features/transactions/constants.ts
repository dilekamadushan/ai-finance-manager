import type { EntryStatusFilter } from "@spiich/shared";

export const PAGE_SIZE = 10;

export const FIRST_PAGE = 1;

export const SEARCH_DEBOUNCE_MS = 300;

export const STATUS_FILTERS: readonly { value: EntryStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "posted", label: "Posted" },
  { value: "draft", label: "Drafts" },
];

/** URL keys cleared by "Clear filters"; the selected entry stays open. */
export const FILTER_KEYS = ["search", "status", "page"] as const;

/** Loading shapes: one table row (date, number, description, amount, status) per row on a page. */
export const TABLE_SKELETON_ROWS: readonly (readonly string[])[] = Array.from({ length: PAGE_SIZE }, () => [
  "h-4 w-14",
  "h-4 w-16",
  "h-4 flex-1",
  "h-4 w-20",
  "h-6 w-16 rounded-full",
]);

/** Loading shapes for the detail panel: number and date, title, status, two lines, action. */
export const DETAIL_SKELETON_ROWS: readonly (readonly string[])[] = [
  ["h-4 w-32"],
  ["h-7 w-3/4"],
  ["h-6 w-16 rounded-full"],
  ["h-4 flex-1", "h-4 w-20", "h-4 w-20"],
  ["h-4 flex-1", "h-4 w-20", "h-4 w-20"],
  ["h-11 w-36 rounded-lg"],
];
