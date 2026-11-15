import type { AgentResult, JournalEntryPage } from "@spiich/shared";

/** search_transactions returns a page of entries as structured content; an empty page shows nothing. */
export const readTransactionsResult = (result: unknown): AgentResult | null => {
  const data = (result as { structuredContent?: unknown } | null)?.structuredContent ?? result;
  const page = data as Partial<JournalEntryPage> | null;

  if (!page || !Array.isArray(page.items) || page.items.length === 0) return null;

  return { kind: "transactions", entries: page.items, total: page.total ?? page.items.length };
};
