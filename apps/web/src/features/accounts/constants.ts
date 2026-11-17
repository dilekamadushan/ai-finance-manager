export const ACCOUNTS_PATH = "/accounts";

export const NEW_ACCOUNT_PATH = "/accounts/new";

export const SEARCH_PARAM = "search";

export const ARCHIVED_PARAM = "archived";

export const SHOWN = "1";

/** Each level of sub-account sits this much further right. */
export const INDENT_REM_PER_LEVEL = 1.25;

export const ROW_PADDING_REM = 0.5;

export const LOCKED_FIELD_HINT = "Can't change: entries already use this account.";

export const LIST_SKELETON_ROWS: readonly (readonly string[])[] = Array.from({ length: 8 }, () => [
  "h-4 w-14",
  "h-4 flex-1",
  "h-4 w-12",
]);

export const EDITOR_SKELETON_ROWS: readonly (readonly string[])[] = [
  ["h-11 w-32", "h-11 flex-1"],
  ["h-11 flex-1", "h-11 flex-1"],
  ["h-11 flex-1"],
];
