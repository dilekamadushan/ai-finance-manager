import { useCallback } from "react";
import { useSearchParams } from "react-router";
import type { TransactionListParams } from "@/api/transactions/types.ts";
import { PAGE_SIZE } from "../constants.ts";

type FilterKey = "search" | "status" | "page" | "selected";

/** Filters live in the URL so they survive a refresh and can be shared. */
export const useTransactionFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const params: TransactionListParams = {
    search: searchParams.get("search") ?? "",
    status: (searchParams.get("status") as TransactionListParams["status"] | null) ?? "all",
    page: Number(searchParams.get("page") ?? "1"),
    pageSize: PAGE_SIZE,
  };
  const setFilter = useCallback(
    (key: FilterKey, value: string) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value) next.set(key, value);
          else next.delete(key);
          if (key === "search" || key === "status") next.delete("page");
          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  return { params, selectedId: searchParams.get("selected"), setFilter };
};
