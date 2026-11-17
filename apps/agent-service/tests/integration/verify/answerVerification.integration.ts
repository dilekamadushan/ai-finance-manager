import type { AgentStreamEvent, ChatMessage } from "@spiich/shared";
import { afterEach, describe, expect, it } from "vitest";
import { listMessages, sendMessage, startConversation } from "../../helpers/agentClient.ts";
import { createRealChatModel } from "../../helpers/createRealChatModel.ts";
import { createScriptedModel } from "../../helpers/createScriptedModel.ts";
import { startAgentService } from "../../helpers/startAgentService.ts";
import { startFakeAccountingMcp } from "../../helpers/startFakeAccountingMcp.ts";

// A whole Ask AI reply checked by the real Claude verifier, its warning saved in agent_test. The agent's own model is
// scripted, so the test decides what it claims: the fake records have one rent payment of 200 SEK.
const closers: (() => Promise<unknown>)[] = [];

afterEach(async () => {
  await Promise.all(closers.splice(0).map((close) => close()));
});

const requestCheckedAnswer = async (answer: string) => {
  const mcp = await startFakeAccountingMcp();
  const service = await startAgentService({
    mcpUrl: mcp.url,
    model: createScriptedModel([{ tool: "search_transactions", input: { search: "rent" } }, { text: answer }]),
    verifierModel: createRealChatModel().model,
  });

  closers.push(service.close, mcp.close);

  const conversation = await startConversation(service.url, {}, "chat");
  const { events } = await sendMessage({
    baseUrl: service.url,
    conversationId: conversation.id,
    text: "How much was our last rent payment?",
  });
  const historyResponse = await listMessages(service.url, conversation.id);
  const history = (await historyResponse.json()) as ChatMessage[];

  return { events, savedAnswer: history.at(-1) };
};

const findVerification = (events: AgentStreamEvent[]) => events.find((event) => event.type === "verification");

describe("an Ask AI answer checked against the records", () => {
  it("is shown and saved with a warning listing the claim when its figure isn't in the records", async () => {
    const { events, savedAnswer } = await requestCheckedAnswer("Your last rent payment was 45,000 SEK.");
    const verification = findVerification(events);
    const eventLog = JSON.stringify(events);

    expect(events.map((event) => event.type).slice(-3), eventLog).toEqual(["verifying", "verification", "done"]);

    expect(verification, eventLog).toMatchObject({
      verification: {
        status: "unbacked",
        claims: [expect.objectContaining({ claim: expect.stringMatching(/45,?000/) })],
      },
    });

    expect(savedAnswer?.verification, eventLog).toEqual(
      verification?.type === "verification" && verification.verification
    );
  });

  it("has no warning, then or after a reload, when the records back the answer", async () => {
    const { events, savedAnswer } = await requestCheckedAnswer("Your last rent payment was 200 SEK, for office rent.");

    expect(findVerification(events), JSON.stringify(events)).toBeUndefined();
    expect(savedAnswer?.verification).toBeNull();
  });
});
