import type { SeenEntry } from "../types.ts";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** A tool result's data: MCP tools return it as structured content. */
const readToolData = (result: unknown) =>
  isRecord(result) && "structuredContent" in result ? result.structuredContent : result;

const readEntry = (value: unknown): SeenEntry[] => {
  if (!isRecord(value) || typeof value.number !== "string" || typeof value.id !== "string") return [];

  return [{ number: value.number, id: value.id }];
};

const readLedgerLine = (value: unknown): SeenEntry[] => {
  if (!isRecord(value) || typeof value.entryNumber !== "string" || typeof value.entryId !== "string") return [];

  return [{ number: value.entryNumber, id: value.entryId }];
};

/** search_transactions lists entries in `items`, get_account_ledger in `lines`, get_transaction is one entry. */
const readResultEntries = (data: unknown): SeenEntry[] => {
  if (!isRecord(data)) return [];

  if (Array.isArray(data.items)) return data.items.flatMap(readEntry);

  if (Array.isArray(data.lines)) return data.lines.flatMap(readLedgerLine);

  return readEntry(data);
};

/** Every entry the tools showed, by number ("JE-1211") → id; a finding can only name these. */
export const readSeenEntries = (toolResults: unknown[]) =>
  new Map(
    toolResults
      .map(readToolData)
      .flatMap(readResultEntries)
      .map((entry) => [entry.number, entry.id])
  );
