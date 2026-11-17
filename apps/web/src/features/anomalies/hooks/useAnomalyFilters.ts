import { ANOMALY_STATUS_FILTERS } from "@spiich/shared";
import type { AnomalyStatusFilter } from "@spiich/shared";
import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { SELECTED_SEARCH_PARAM, STATUS_SEARCH_PARAM } from "../constants.ts";

const isStatusFilter = (value: string | null): value is AnomalyStatusFilter =>
  ANOMALY_STATUS_FILTERS.some((statusFilter) => statusFilter === value);

/** The Alerts page's status filter and the alert a link opened, both kept in the URL. */
export const useAnomalyFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const statusParam = searchParams.get(STATUS_SEARCH_PARAM);
  const status: AnomalyStatusFilter = isStatusFilter(statusParam) ? statusParam : "open";

  const setStatus = useCallback(
    (nextStatus: AnomalyStatusFilter) => setSearchParams({ [STATUS_SEARCH_PARAM]: nextStatus }, { replace: true }),
    [setSearchParams]
  );

  return { status, selectedId: searchParams.get(SELECTED_SEARCH_PARAM), setStatus };
};
