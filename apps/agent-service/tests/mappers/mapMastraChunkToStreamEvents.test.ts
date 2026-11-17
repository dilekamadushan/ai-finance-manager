import { describe, expect, it } from "vitest";
import { mapMastraChunkToStreamEvents } from "../../src/mappers/mapMastraChunkToStreamEvents.ts";
import { buildEntry } from "../helpers/buildEntry.ts";

describe("mapMastraChunkToStreamEvents", () => {
  it("passes text through as it streams", () => {
    expect(mapMastraChunkToStreamEvents({ type: "text-delta", payload: { text: "Drafted" } })).toEqual([
      { type: "text", delta: "Drafted" },
    ]);
  });

  it("turns ask_user into a question with its options", () => {
    const chunk = {
      type: "tool-call",
      payload: { toolName: "ask_user", args: { question: "Paid from which account?", options: ["1930", "2890"] } },
    };

    expect(mapMastraChunkToStreamEvents(chunk)).toEqual([
      { type: "question", question: "Paid from which account?", options: ["1930", "2890"] },
    ]);

    expect(
      mapMastraChunkToStreamEvents({ type: "tool-result", payload: { toolName: "ask_user", result: {} } })
    ).toEqual([]);
  });

  it("sends suggest_accounts' checked input as a suggestion, once the tool has run", () => {
    const lines = [
      { accountId: "acc-5010", side: "debit", reason: "same as JE-1006" },
      { accountId: "acc-1930", side: "credit", reason: "same as JE-1006" },
    ];

    expect(
      mapMastraChunkToStreamEvents({
        type: "tool-result",
        payload: { toolName: "suggest_accounts", result: { lines } },
      })
    ).toEqual([
      { type: "tool", name: "suggest_accounts", status: "finished" },
      { type: "suggestion", lines },
    ]);
  });

  it("sends the entries a search found as a result to show under the answer", () => {
    const entry = buildEntry();

    expect(
      mapMastraChunkToStreamEvents({
        type: "tool-result",
        payload: { toolName: "search_transactions", result: { structuredContent: { items: [entry], total: 3 } } },
      })
    ).toEqual([
      { type: "tool", name: "search_transactions", status: "finished" },
      { type: "result", result: { kind: "transactions", entries: [entry], total: 3 } },
    ]);
  });

  it("reports tool steps, and the saved entry when a draft is created", () => {
    const entry = buildEntry();

    expect(mapMastraChunkToStreamEvents({ type: "tool-call", payload: { toolName: "list_accounts" } })).toEqual([
      { type: "tool", name: "list_accounts", status: "started" },
    ]);

    expect(
      mapMastraChunkToStreamEvents({
        type: "tool-result",
        payload: { toolName: "create_draft_entry", result: { content: [], structuredContent: entry } },
      })
    ).toEqual([
      { type: "tool", name: "create_draft_entry", status: "finished" },
      { type: "draft", entry },
    ]);
  });

  it("marks failed tools without exposing the error", () => {
    expect(
      mapMastraChunkToStreamEvents({ type: "tool-error", payload: { toolName: "create_draft_entry", error: "boom" } })
    ).toEqual([{ type: "tool", name: "create_draft_entry", status: "failed" }]);

    expect(
      mapMastraChunkToStreamEvents({
        type: "tool-result",
        payload: { toolName: "calculate", result: { error: true, message: "Tool input validation failed" } },
      })
    ).toEqual([{ type: "tool", name: "calculate", status: "failed" }]);
  });

  it("hides Mastra's internal working-memory tool and other chunk types", () => {
    expect(mapMastraChunkToStreamEvents({ type: "tool-call", payload: { toolName: "updateWorkingMemory" } })).toEqual(
      []
    );

    expect(mapMastraChunkToStreamEvents({ type: "step-finish", payload: {} })).toEqual([]);
  });
});
