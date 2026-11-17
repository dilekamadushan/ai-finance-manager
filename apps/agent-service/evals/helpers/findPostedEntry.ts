import type { JournalEntryPage } from "@spiich/shared";
import type { EvalStack } from "../types.ts";

/** The newest posted entry whose description has `search`, so a case can ask about a real entry number. */
export const findPostedEntry = async (stack: EvalStack, search: string) => {
  const query = new URLSearchParams({ search, status: "posted" });
  const response = await fetch(`${stack.accountingApiUrl}/api/entries?${query.toString()}`);
  const entries = (await response.json()) as JournalEntryPage;

  if (!entries.items[0]) throw new Error(`No posted entry matches ${search}`);

  return entries.items[0];
};
