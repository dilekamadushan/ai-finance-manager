import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sendMessage, startConversation } from "../helpers/agentClient.ts";
import { createScriptedModel } from "../helpers/createScriptedModel.ts";
import { startAgentService } from "../helpers/startAgentService.ts";
import { startFakeAccountingMcp } from "../helpers/startFakeAccountingMcp.ts";

const OTHER_USER_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI5OTk5OTk5OS0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwOTkifQ.c2lnbmF0dXJl";

let mcp: Awaited<ReturnType<typeof startFakeAccountingMcp>>;
let service: Awaited<ReturnType<typeof startAgentService>>;

beforeAll(async () => {
  mcp = await startFakeAccountingMcp();
  service = await startAgentService({ mcpUrl: mcp.url, model: createScriptedModel([{ text: "Hi." }]) });
});

afterAll(async () => {
  await service.close();
  await mcp.close();
});

describe("conversations API (scripted model, in-memory storage)", () => {
  it("starts an entry conversation for the caller", async () => {
    const conversation = await startConversation(service.url);

    expect(conversation).toMatchObject({ id: expect.any(String), kind: "entry", title: null });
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
});
