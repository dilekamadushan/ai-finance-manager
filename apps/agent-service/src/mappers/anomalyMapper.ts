import type { Anomaly, AnomalyEntry } from "@spiich/shared";
import { ENTRY_NUMBER_DIGITS } from "./constants.ts";
import type { AnomalyRow, NewAnomalyRow } from "../repositories/types.ts";
import type { ConfirmedAnomaly } from "./types.ts";

const readEntryNumber = (entry: AnomalyEntry) => Number(ENTRY_NUMBER_DIGITS.exec(entry.number)?.[0] ?? 0);

/** A duplicate is stored the same way whichever copy was named first: the later entry is the flagged one. */
const readFlaggedAndOtherEntry = ({ entry, relatedEntry }: ConfirmedAnomaly) => {
  if (relatedEntry && readEntryNumber(relatedEntry) > readEntryNumber(entry)) {
    return { flaggedEntry: relatedEntry, otherEntry: entry };
  }

  return { flaggedEntry: entry, otherEntry: relatedEntry };
};

export const buildNewAnomalyRow = (
  userId: string,
  runId: string,
  confirmedAnomaly: ConfirmedAnomaly
): NewAnomalyRow => {
  const { flaggedEntry, otherEntry } = readFlaggedAndOtherEntry(confirmedAnomaly);

  return {
    userId,
    foundInRunId: runId,
    type: confirmedAnomaly.type,
    severity: confirmedAnomaly.severity,
    title: confirmedAnomaly.title,
    reason: confirmedAnomaly.reason,
    figuresChecked: confirmedAnomaly.figuresChecked,
    entryId: flaggedEntry.id,
    entryNumber: flaggedEntry.number,
    entryDate: flaggedEntry.date,
    entryDescription: flaggedEntry.description,
    entryTotal: flaggedEntry.total,
    relatedEntryId: otherEntry?.id ?? null,
    relatedEntryNumber: otherEntry?.number ?? null,
    relatedEntryDate: otherEntry?.date ?? null,
    relatedEntryDescription: otherEntry?.description ?? null,
    relatedEntryTotal: otherEntry?.total ?? null,
  };
};

const readRelatedEntry = (row: AnomalyRow): AnomalyEntry | null => {
  if (!row.relatedEntryId) return null;

  return {
    id: row.relatedEntryId,
    number: row.relatedEntryNumber ?? "",
    date: row.relatedEntryDate ?? "",
    description: row.relatedEntryDescription ?? "",
    total: row.relatedEntryTotal ?? "0",
  };
};

export const mapAnomaly = (row: AnomalyRow): Anomaly => ({
  id: row.id,
  type: row.type,
  severity: row.severity,
  title: row.title,
  reason: row.reason,
  figuresChecked: row.figuresChecked,
  status: row.status,
  dismissNote: row.dismissNote,
  foundAt: row.foundAt.toISOString(),
  entry: {
    id: row.entryId,
    number: row.entryNumber,
    date: row.entryDate,
    description: row.entryDescription,
    total: row.entryTotal,
  },
  relatedEntry: readRelatedEntry(row),
});
