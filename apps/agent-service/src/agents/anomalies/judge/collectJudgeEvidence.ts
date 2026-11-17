import type { AccountingApiClient } from "@spiich/accounting-client";
import { DAY_MS, JUDGE_HISTORY_DAYS, JUDGE_HISTORY_LINES } from "../constants.ts";
import { ISO_DATE_LENGTH } from "../../shared/constants.ts";
import type { JudgeEvidence, VerifiedFinding } from "../types.ts";

const getHistoryStart = (entryDate: string) =>
  new Date(Date.parse(entryDate) - JUDGE_HISTORY_DAYS * DAY_MS).toISOString().slice(0, ISO_DATE_LENGTH);

/** The flagged entry, a duplicate's other copy, and the history of the account it spends on. */
export const collectJudgeEvidence = async (
  apiClient: AccountingApiClient,
  finding: VerifiedFinding
): Promise<JudgeEvidence> => {
  const [flaggedEntry, relatedEntry] = await Promise.all([
    apiClient.getEntry(finding.entryId),
    finding.relatedEntryId ? apiClient.getEntry(finding.relatedEntryId) : null,
  ]);
  const flaggedAccountId = flaggedEntry.lines.find((line) => line.side === "debit")?.accountId;
  const historySearch = {
    from: getHistoryStart(flaggedEntry.date),
    to: flaggedEntry.date,
    pageSize: JUDGE_HISTORY_LINES,
  };

  let accountHistory: JudgeEvidence["accountHistory"] = null;

  if (flaggedAccountId) accountHistory = await apiClient.getAccountLedger(flaggedAccountId, historySearch);

  return { flaggedEntry, relatedEntry, accountHistory };
};
