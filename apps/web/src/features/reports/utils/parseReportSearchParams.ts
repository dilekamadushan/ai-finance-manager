import { VIA_REPORTS } from "../constants.ts";
import type { ReportSearch, ViaReport } from "../types.ts";

const isViaReport = (value: string | null): value is ViaReport => value !== null && value in VIA_REPORTS;

const readOptional = (searchParams: URLSearchParams, key: string) => searchParams.get(key) || undefined;

const setPeriodEnd = (from: string | undefined, to: string | undefined) => {
  if (from && to && to < from) return from;

  return to;
};

export const parseReportSearchParams = (searchParams: URLSearchParams): ReportSearch => {
  const pageNumber = Number(searchParams.get("page"));
  const via = searchParams.get("via");
  const from = readOptional(searchParams, "from");
  const to = readOptional(searchParams, "to");

  return {
    asOf: readOptional(searchParams, "asOf"),
    from,
    to: setPeriodEnd(from, to),
    page: Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1,
    via: isViaReport(via) ? via : undefined,
  };
};
