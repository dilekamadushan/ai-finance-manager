import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { ARCHIVED_PARAM, NEW_ACCOUNT, PANEL_PARAM, SEARCH_PARAM, SHOWN } from "../constants.ts";

/** Search, "Show archived" and the open panel live in the URL, so a refresh or Back keeps them. */
export const useAccountFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const panel = searchParams.get(PANEL_PARAM);

  const setParam = useCallback(
    (key: string, value: string) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);

          if (value) next.set(key, value);
          else next.delete(key);

          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  return {
    search: searchParams.get(SEARCH_PARAM) ?? "",
    showArchived: searchParams.get(ARCHIVED_PARAM) === SHOWN,
    isAdding: panel === NEW_ACCOUNT,
    openId: panel && panel !== NEW_ACCOUNT ? panel : null,
    setSearch: (search: string) => setParam(SEARCH_PARAM, search),
    setShowArchived: (showArchived: boolean) => setParam(ARCHIVED_PARAM, showArchived ? SHOWN : ""),
    openPanel: (value: string) => setParam(PANEL_PARAM, value),
    closePanel: () => setParam(PANEL_PARAM, ""),
  };
};
