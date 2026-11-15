import { describe, expect, it } from "vitest";
import { readTransactionsResult } from "../../src/mappers/readTransactionsResult.ts";
import { buildEntry } from "../helpers/buildEntry.ts";

describe("readTransactionsResult", () => {
  it("reads the entries a search found, from structured content", () => {
    const entry = buildEntry();

    expect(readTransactionsResult({ content: [], structuredContent: { items: [entry], total: 7 } })).toEqual({
      kind: "transactions",
      entries: [entry],
      total: 7,
    });
  });

  it("shows nothing for an empty page or something that isn't a page", () => {
    expect(readTransactionsResult({ structuredContent: { items: [], total: 0 } })).toBeNull();
    expect(readTransactionsResult({ error: "boom" })).toBeNull();
    expect(readTransactionsResult(null)).toBeNull();
  });
});
