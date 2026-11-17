import { randomUUID } from "node:crypto";
import type { ChatMessage, MessageFeedback } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { listMessages, sendMessage, startConversation } from "../../helpers/agentClient.ts";
import { createScriptedModel } from "../../helpers/createScriptedModel.ts";
import { createTestToken } from "../../helpers/createTestToken.ts";
import { startAgentService } from "../../helpers/startAgentService.ts";
import { startFakeAccountingMcp } from "../../helpers/startFakeAccountingMcp.ts";

// Ratings live in agent_test (message_feedback); each test is its own new user, so files can run in parallel.
let mcp: Awaited<ReturnType<typeof startFakeAccountingMcp>>;
let service: Awaited<ReturnType<typeof startAgentService>>;

beforeAll(async () => {
  mcp = await startFakeAccountingMcp();

  service = await startAgentService({
    mcpUrl: mcp.url,
    model: createScriptedModel([{ text: "Rent was 12,000 SEK." }]),
  });
});

afterAll(async () => {
  await service.close();
  await mcp.close();
});

const buildUserHeaders = () => ({ authorization: `Bearer ${createTestToken(randomUUID())}` });

/** A chat with one answered question; returns the reply's id from the stream's last event. */
const startAnsweredChat = async (headers: Record<string, string>) => {
  const conversation = await startConversation(service.url, headers, "chat");
  const { events } = await sendMessage({
    baseUrl: service.url,
    conversationId: conversation.id,
    text: "rent?",
    headers,
  });
  const doneEvent = events.at(-1);

  return { conversationId: conversation.id, replyId: doneEvent?.type === "done" ? doneEvent.messageId : undefined };
};

const sendFeedback = (
  conversationId: string,
  messageId: string,
  { headers, body }: { headers: Record<string, string>; body: unknown }
) =>
  fetch(`${service.url}/agent/conversations/${conversationId}/messages/${messageId}/feedback`, {
    method: "PUT",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify(body),
  });

const readHistory = async (conversationId: string, headers: Record<string, string>) => {
  const response = await listMessages(service.url, conversationId, headers);

  return (await response.json()) as ChatMessage[];
};

describe("message feedback", () => {
  it("returns the history with each message's id, the reply's matching the id the stream ended with", async () => {
    const headers = buildUserHeaders();
    const { conversationId, replyId } = await startAnsweredChat(headers);
    const history = await readHistory(conversationId, headers);

    expect(history).toEqual([
      {
        id: expect.any(String),
        role: "user",
        text: "rent?",
        question: null,
        results: [],
        feedback: null,
        verification: null,
      },
      {
        id: replyId,
        role: "assistant",
        text: "Rent was 12,000 SEK.",
        question: null,
        results: [],
        feedback: null,
        verification: null,
      },
    ]);

    expect((await listMessages(service.url, conversationId, buildUserHeaders())).status).toBe(404);
  });

  it("saves a 👎 with what was wrong, shows it in the history, and a later 👍 replaces it", async () => {
    const headers = buildUserHeaders();
    const { conversationId, replyId } = await startAnsweredChat(headers);
    const downResponse = await sendFeedback(conversationId, replyId!, {
      headers,
      body: { rating: "down", comment: "Wrong month" },
    });

    expect(downResponse.status).toBe(200);

    expect((await downResponse.json()) as MessageFeedback).toEqual({
      messageId: replyId,
      rating: "down",
      comment: "Wrong month",
    });

    expect((await readHistory(conversationId, headers)).at(-1)?.feedback).toBe("down");

    const upResponse = await sendFeedback(conversationId, replyId!, { headers, body: { rating: "up" } });

    expect((await upResponse.json()) as MessageFeedback).toEqual({ messageId: replyId, rating: "up", comment: null });
    expect((await readHistory(conversationId, headers)).at(-1)?.feedback).toBe("up");
  });

  it("answers 404 for the user's own message, another user's conversation, or a reply that isn't there", async () => {
    const headers = buildUserHeaders();
    const { conversationId, replyId } = await startAnsweredChat(headers);
    const [userMessage] = await readHistory(conversationId, headers);
    const upVote = { rating: "up" };

    expect((await sendFeedback(conversationId, userMessage!.id!, { headers, body: upVote })).status).toBe(404);

    expect((await sendFeedback(conversationId, replyId!, { headers: buildUserHeaders(), body: upVote })).status).toBe(
      404
    );

    expect((await sendFeedback(conversationId, randomUUID(), { headers, body: upVote })).status).toBe(404);
  });

  it("answers 400 for a rating that isn't 👍 or 👎", async () => {
    const headers = buildUserHeaders();
    const { conversationId, replyId } = await startAnsweredChat(headers);
    const response = await sendFeedback(conversationId, replyId!, { headers, body: { rating: "meh" } });

    expect(response.status).toBe(400);
  });
});
