import { describe, expect, it } from "vitest";
import { fetchAccountSuggestions } from "@/api/agent/requests/fetchAccountSuggestions.ts";
import { ApiError } from "@/api/http/ApiError.ts";
import { mockFetch } from "../../helpers/mockFetch.ts";

const RENT_LINES = [
  { accountId: "acc-6000", side: "debit", reason: "same as JE-1006" },
  { accountId: "acc-1010", side: "credit", reason: "same as JE-1006" },
];

const mockSuggestionReply = (sseEvents: unknown[]) =>
  mockFetch([
    { method: "POST", path: "/agent/conversations", body: { id: "c-s1", type: "suggestion" } },
    { method: "POST", path: "/agent/conversations/c-s1/messages", sseEvents },
  ]);

describe("fetchAccountSuggestions", () => {
  it("starts a suggestion conversation, sends the description, and returns the suggested lines", async () => {
    const requests = mockSuggestionReply([
      { type: "tool", name: "search_transactions", status: "started" },
      { type: "suggestion", lines: RENT_LINES },
      { type: "done", end: "answered" },
    ]);

    expect(await fetchAccountSuggestions("Office rent", new AbortController().signal)).toEqual(RENT_LINES);
    expect(requests.map((request) => request.body)).toEqual([{ type: "suggestion" }, { text: "Office rent" }]);
  });

  it("returns no lines when the reply ended without a suggestion", async () => {
    mockSuggestionReply([{ type: "done", end: "answered" }]);

    expect(await fetchAccountSuggestions("Office rent", new AbortController().signal)).toEqual([]);
  });

  it("turns an error inside the stream into an ApiError with its correlation id, like any failed request", async () => {
    mockSuggestionReply([{ type: "error", message: "The AI is unavailable.", correlationId: "corr-42" }]);

    const failure = await fetchAccountSuggestions("Office rent", new AbortController().signal).catch(
      (error: unknown) => error
    );

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ message: "The AI is unavailable.", correlationId: "corr-42" });
  });
});
