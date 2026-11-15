import type { ReportQuery } from "../types.ts";

/** A report path with only the params that are set, e.g. /reports/income-statement?from=2026-01-01 */
export const buildReportPath = (path: string, query: ReportQuery = {}) => {
  const search = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && !(key === "page" && value === 1)) search.set(key, String(value));
  });

  return search.size > 0 ? `${path}?${search.toString()}` : path;
};
