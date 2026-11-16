import { DESCRIPTION_SEARCH_PARAM, NEW_ENTRY_PATH } from "../constants.ts";

export const buildAiEntryPath = (description: string) =>
  `${NEW_ENTRY_PATH}?${new URLSearchParams({ mode: "ai", [DESCRIPTION_SEARCH_PARAM]: description })}`;
