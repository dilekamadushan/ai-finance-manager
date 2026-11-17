import type { ChatMessage } from "@spiich/shared";
import { describe, expect, it, vi } from "vitest";
import { applyAgentEvent } from "@/features/agent-chat/utils/applyAgentEvent.ts";
import type { ChangeReply } from "@/features/agent-chat/types.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";

const EMPTY_REPLY: ChatMessage = { role: "assistant", text: "", question: null, results: [] };

const buildActions = () => {
  let reply = EMPTY_REPLY;

  return {
    readReply: () => reply,
    actions: {
      updateReply: (changeReply: ChangeReply) => {
        reply = changeReply(reply);
      },
      setAgentStatus: vi.fn(),
      setReplyErrorMessage: vi.fn(),
      onDraft: vi.fn(),
    },
  };
};

describe("applyAgentEvent", () => {
  it("keeps a finished tool step on the status line until the answer starts", () => {
    const { actions } = buildActions();

    applyAgentEvent({ type: "tool", name: "search_transactions", status: "started" }, actions);
    applyAgentEvent({ type: "tool", name: "search_transactions", status: "finished" }, actions);

    expect(actions.setAgentStatus.mock.calls).toEqual([
      ["Checking earlier entries…"],
      ["Checked earlier entries, writing the answer…"],
    ]);

    applyAgentEvent({ type: "text", delta: "You paid" }, actions);

    expect(actions.setAgentStatus).toHaveBeenLastCalledWith(null);
  });

  it("says when a tool failed, and shows Thinking for a tool it has no name for", () => {
    const { actions } = buildActions();

    applyAgentEvent({ type: "tool", name: "get_transaction", status: "failed" }, actions);
    applyAgentEvent({ type: "tool", name: "something_new", status: "started" }, actions);

    expect(actions.setAgentStatus.mock.calls).toEqual([
      ["Couldn't read the entry, writing the answer…"],
      ["Thinking…"],
    ]);
  });

  it("adds the entries a search found to the reply", () => {
    const { readReply, actions } = buildActions();
    const result = { kind: "transactions" as const, entries: [buildEntry()], total: 1 };

    applyAgentEvent({ type: "result", result }, actions);

    expect(readReply().results).toEqual([result]);
  });

  it("shows a question as the reply text when the agent only asked", () => {
    const { readReply, actions } = buildActions();

    applyAgentEvent({ type: "question", question: "Which year?", options: ["2025", "2026"] }, actions);

    expect(readReply()).toMatchObject({ text: "Which year?", question: { options: ["2025", "2026"] } });
  });

  it("hands a draft to onDraft, and shows a reply error with its reference", () => {
    const { actions } = buildActions();
    const entry = buildEntry();

    applyAgentEvent({ type: "draft", entry }, actions);
    applyAgentEvent({ type: "error", message: "The AI is busy.", correlationId: "abc-1" }, actions);

    expect(actions.onDraft).toHaveBeenCalledWith(entry);
    expect(actions.setReplyErrorMessage).toHaveBeenCalledWith("The AI is busy. (reference abc-1)");
    expect(actions.setAgentStatus).toHaveBeenLastCalledWith(null);
  });

  it("gives the finished reply the id it was saved under, so it can be rated", () => {
    const { actions, readReply } = buildActions();

    applyAgentEvent({ type: "text", delta: "Rent was 12,000 SEK." }, actions);
    applyAgentEvent({ type: "done", end: "answered", messageId: "reply-1" }, actions);

    expect(readReply()).toMatchObject({ id: "reply-1", feedback: null, text: "Rent was 12,000 SEK." });
  });

  it("says the answer is being checked, then puts the warning on the reply", () => {
    const { actions, readReply } = buildActions();
    const verification = {
      status: "unbacked" as const,
      claims: [{ claim: "Rent was 45,000 SEK", reason: "not in records" }],
    };

    applyAgentEvent({ type: "text", delta: "Rent was 45,000 SEK." }, actions);
    applyAgentEvent({ type: "verifying" }, actions);

    expect(actions.setAgentStatus).toHaveBeenLastCalledWith("Checking against your records…");

    applyAgentEvent({ type: "verification", verification }, actions);
    applyAgentEvent({ type: "done", end: "answered", messageId: "reply-1" }, actions);

    expect(readReply()).toMatchObject({ text: "Rent was 45,000 SEK.", verification, id: "reply-1" });
    expect(actions.setAgentStatus).toHaveBeenLastCalledWith(null);
  });
});
