import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { ARCHIVED_PARAM, SEARCH_PARAM, SHOWN } from "../constants.ts";

/** Search and "Show archived" live in the URL, so a refresh or Back keeps them. */
export const useAccountFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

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
    setSearch: (search: string) => setParam(SEARCH_PARAM, search),
    setShowArchived: (showArchived: boolean) => setParam(ARCHIVED_PARAM, showArchived ? SHOWN : ""),
  };
};
