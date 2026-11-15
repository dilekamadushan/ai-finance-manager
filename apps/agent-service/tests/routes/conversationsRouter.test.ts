import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { listConversations, listMessages, sendMessage, startConversation } from "../helpers/agentClient.ts";
import { createScriptedModel } from "../helpers/createScriptedModel.ts";
import { startAgentService } from "../helpers/startAgentService.ts";
import { startFakeAccountingMcp } from "../helpers/startFakeAccountingMcp.ts";

const OTHER_USER_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI5OTk5OTk5OS0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwOTkifQ.c2lnbmF0dXJl";

let mcp: Awaited<ReturnType<typeof startFakeAccountingMcp>>;
let service: Awaited<ReturnType<typeof startAgentService>>;
let model: ReturnType<typeof createScriptedModel>;

beforeAll(async () => {
  mcp = await startFakeAccountingMcp();
  model = createScriptedModel([{ text: "Hi." }]);
  service = await startAgentService({ mcpUrl: mcp.url, model });
});

const listToolNames = (call: { tools?: { name: string }[] } | undefined) =>
  (call?.tools ?? []).map((tool) => tool.name);

afterAll(async () => {
  await service.close();
  await mcp.close();
});

describe("conversations API (scripted model, in-memory storage)", () => {
  it("starts an entry conversation for the caller", async () => {
    const conversation = await startConversation(service.url);

    expect(conversation).toMatchObject({ id: expect.any(String), type: "entry", title: null });
  });

  it("answers 404 for another user's conversation, and 400 for a bad id or empty message", async () => {
    const theirs = await startConversation(service.url, { authorization: `Bearer ${OTHER_USER_TOKEN}` });

    expect(
      (await sendMessage({ baseUrl: service.url, conversationId: theirs.id, text: "hello" })).response.status
    ).toBe(404);

    expect(
      (await sendMessage({ baseUrl: service.url, conversationId: "not-a-uuid", text: "hello" })).response.status
    ).toBe(400);

    const mine = await startConversation(service.url);

    expect((await sendMessage({ baseUrl: service.url, conversationId: mine.id, text: "   " })).response.status).toBe(
      400
    );
  });

  it("lists the caller's conversations of one type, most recently active first", async () => {
    const olderChat = await startConversation(service.url, {}, "chat");
    const entry = await startConversation(service.url);
    const newerChat = await startConversation(service.url, {}, "chat");

    await startConversation(service.url, { authorization: `Bearer ${OTHER_USER_TOKEN}` }, "chat");
    await sendMessage({ baseUrl: service.url, conversationId: olderChat.id, text: "what did we pay for rent?" });

    const chats = await listConversations(service.url, "chat");
    const chatIds = chats.map((conversation) => conversation.id);

    expect(chatIds.slice(0, 2)).toEqual([olderChat.id, newerChat.id]);
    expect(chatIds).not.toContain(entry.id);
    expect(chats.every((conversation) => conversation.type === "chat")).toBe(true);
    expect(chats[0]?.title).toBe("what did we pay for rent?");
  });

  it("returns a conversation's history as chat messages, and 404 for someone else's", async () => {
    const conversation = await startConversation(service.url, {}, "chat");

    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "hello" });

    const response = await listMessages(service.url, conversation.id);

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual([
      { role: "user", text: "hello", question: null, results: [] },
      { role: "assistant", text: "Hi.", question: null, results: [] },
    ]);

    const theirs = await listMessages(service.url, conversation.id, {
      authorization: `Bearer ${OTHER_USER_TOKEN}`,
    });

    expect(theirs.status).toBe(404);
  });

  it("gives a chat the read tools only, and an entry conversation the draft tool too", async () => {
    const chat = await startConversation(service.url, {}, "chat");
    const entry = await startConversation(service.url);
    const callsBefore = model.doStreamCalls.length;

    await sendMessage({ baseUrl: service.url, conversationId: chat.id, text: "rent?" });
    await sendMessage({ baseUrl: service.url, conversationId: entry.id, text: "pay rent" });

    const [chatCall, entryCall] = model.doStreamCalls.slice(callsBefore);

    expect(listToolNames(chatCall)).toContain("search_transactions");
    expect(listToolNames(chatCall)).not.toContain("create_draft_entry");
    expect(listToolNames(entryCall)).toContain("create_draft_entry");
  });
});
