import { useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { FILTER_KEYS } from "../constants.ts";
import { parseListParams } from "../utils/parseListParams.ts";
import type { FilterKey } from "../types.ts";

/** Filters and the selected entry live in the URL so they survive a refresh and can be shared. */
export const useTransactionFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = parseListParams(searchParams);
  // Writes start from the URL as it is now: a delayed write (debounced search, a finished reversal) must not undo another.
  const latestSearchParams = useRef(searchParams);

  useEffect(() => {
    latestSearchParams.current = searchParams;
  }, [searchParams]);

  const setFilter = useCallback(
    (key: FilterKey, value: string) =>
      setSearchParams(
        () => {
          const next = new URLSearchParams(latestSearchParams.current);

          if (value) next.set(key, value);
          else next.delete(key);

          if (key === "search" || key === "status") next.delete("page");

          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const clearFilters = useCallback(
    () =>
      setSearchParams(
        () => {
          const next = new URLSearchParams(latestSearchParams.current);

          FILTER_KEYS.forEach((key) => next.delete(key));

          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  return { params, selectedId: searchParams.get("selected"), setFilter, clearFilters };
};
