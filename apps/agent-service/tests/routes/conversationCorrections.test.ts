import { DEMO_AUTH_TOKEN } from "@spiich/shared";
import { afterEach, describe, expect, it } from "vitest";
import { sendMessage, startConversation } from "../helpers/agentClient.ts";
import { createCapturingLogger } from "../helpers/createCapturingLogger.ts";
import { createScriptedModel } from "../helpers/createScriptedModel.ts";
import { startAgentService } from "../helpers/startAgentService.ts";
import { startFakeAccountingMcp } from "../helpers/startFakeAccountingMcp.ts";
import type { ScriptedStep } from "../helpers/types.ts";

const WARN_LEVEL = 40;
const NO_CONTENT = 204;

const OTHER_USER_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI5OTk5OTk5OS0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwOTkifQ.c2lnbmF0dXJl";

const CLEANING_DESCRIPTION = "Paid 450 SEK to Städbolaget AB for office cleaning";

const CLEANING_CORRECTION = {
  description: CLEANING_DESCRIPTION,
  accounts: [
    { side: "debit", account: "6550 Contractors" },
    { side: "credit", account: "1930 Business account" },
  ],
};

const closers: (() => Promise<unknown>)[] = [];

const startStack = async (steps: ScriptedStep[]) => {
  const { logger, lines } = createCapturingLogger();
  const mcp = await startFakeAccountingMcp();
  const model = createScriptedModel(steps);
  const service = await startAgentService({ mcpUrl: mcp.url, model, logger });

  closers.push(service.close, mcp.close);

  return { model, service, lines };
};

const sendCorrection = (baseUrl: string, conversationId: string, body: unknown = CLEANING_CORRECTION) =>
  fetch(`${baseUrl}/agent/conversations/${conversationId}/corrections`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

afterEach(async () => {
  await Promise.all(closers.splice(0).map((close) => close()));
});

describe("POST /agent/conversations/:id/corrections", () => {
  it("saves the user's accounts under the counterparty, and the AI sees them in its next reply", async () => {
    const { model, service, lines } = await startStack([
      { text: '{"counterparty":"Städbolaget AB"}' },
      { text: "Drafting it as before." },
    ]);
    const conversation = await startConversation(service.url);
    const response = await sendCorrection(service.url, conversation.id);

    expect(response.status).toBe(NO_CONTENT);

    expect(lines).toContainEqual(
      expect.objectContaining({ msg: "account correction saved", counterparty: "Städbolaget AB" })
    );

    const nextConversation = await startConversation(service.url);

    await sendMessage({ baseUrl: service.url, conversationId: nextConversation.id, text: "Paid Städbolaget AB 520" });

    const promptSeen = JSON.stringify(model.doStreamCalls[0]!.prompt);

    expect(promptSeen).toContain("Städbolaget AB");
    expect(promptSeen).toContain("Dr 6550 Contractors / Cr 1930 Business account");
  });

  it("saves under the whole description when the counterparty can't be found, and warns", async () => {
    const { model, service, lines } = await startStack([{ text: "Not sure who that is." }, { text: "Noted." }]);
    const conversation = await startConversation(service.url);
    const response = await sendCorrection(service.url, conversation.id);

    expect(response.status).toBe(NO_CONTENT);

    expect(lines.filter((line) => line.level === WARN_LEVEL)).toEqual([
      expect.objectContaining({ msg: "counterparty not found" }),
    ]);

    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "Paid them again" });

    expect(JSON.stringify(model.doStreamCalls[0]!.prompt)).toContain(CLEANING_DESCRIPTION);
  });

  it("answers 404 for another user's conversation and 400 for a correction without two accounts", async () => {
    const { service } = await startStack([{ text: '{"counterparty":"Städbolaget AB"}' }]);
    const theirs = await startConversation(service.url, { authorization: `Bearer ${OTHER_USER_TOKEN}` });
    const mine = await startConversation(service.url, { authorization: `Bearer ${DEMO_AUTH_TOKEN}` });
    const oneAccount = { ...CLEANING_CORRECTION, accounts: CLEANING_CORRECTION.accounts.slice(0, 1) };

    expect((await sendCorrection(service.url, theirs.id)).status).toBe(404);
    expect((await sendCorrection(service.url, mine.id, oneAccount)).status).toBe(400);
  });
});
