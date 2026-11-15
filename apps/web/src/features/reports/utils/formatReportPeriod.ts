import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import type { ReportPeriodSource } from "../types.ts";

/** "On Nov 15, 2026" for a report on one day, "Nov 1, 2026 – Nov 15, 2026" for a period. */
export const formatReportPeriod = (report: ReportPeriodSource) => {
  if ("asOf" in report) return `On ${formatEntryDate(report.asOf)}`;

  return `${formatEntryDate(report.from)} – ${formatEntryDate(report.to)}`;
};
