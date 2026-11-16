import { MAX_PAGE_SIZE } from "@spiich/shared";
import type { AccountingApiClient } from "@spiich/accounting-client";
import type { AnomalyDetectionPeriod } from "../../../services/types.ts";
import type { PeriodRecords } from "../types.ts";

const buildPeriodSearch = (period: AnomalyDetectionPeriod, page: number) => ({
  status: "posted",
  from: period.from,
  to: period.to,
  page,
  pageSize: MAX_PAGE_SIZE,
});

/** Every posted entry in the period and the chart of accounts, so the finder sees the whole period. */
export const loadPeriodRecords = async (
  apiClient: AccountingApiClient,
  period: AnomalyDetectionPeriod
): Promise<PeriodRecords> => {
  const [accounts, firstPage] = await Promise.all([
    apiClient.listAccounts(),
    apiClient.searchEntries(buildPeriodSearch(period, 1)),
  ]);
  const pageCount = Math.ceil(firstPage.total / MAX_PAGE_SIZE);
  const laterPageNumbers = Array.from({ length: Math.max(pageCount - 1, 0) }, (_unused, index) => index + 2);
  const laterPages = await Promise.all(
    laterPageNumbers.map((page) => apiClient.searchEntries(buildPeriodSearch(period, page)))
  );

  return { accounts, entries: [firstPage, ...laterPages].flatMap((entryPage) => entryPage.items) };
};
