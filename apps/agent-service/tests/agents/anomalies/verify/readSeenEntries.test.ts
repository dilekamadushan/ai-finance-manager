import { describe, expect, it } from "vitest";
import { readSeenEntries } from "../../../../src/agents/anomalies/verify/readSeenEntries.ts";

describe("readSeenEntries", () => {
  it("reads entries from a search, a ledger and a single entry, as MCP structured content or plain data", () => {
    const seenEntries = readSeenEntries([
      { structuredContent: { items: [{ id: "entry-1", number: "JE-1001" }] } },
      { lines: [{ entryId: "entry-2", entryNumber: "JE-1002" }] },
      { structuredContent: { id: "entry-3", number: "JE-1003" } },
      { content: [{ type: "text", text: "not an entry" }] },
    ]);

    expect([...seenEntries]).toEqual([
      ["JE-1001", "entry-1"],
      ["JE-1002", "entry-2"],
      ["JE-1003", "entry-3"],
    ]);
  });
});
