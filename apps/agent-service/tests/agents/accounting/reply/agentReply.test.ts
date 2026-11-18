import type { Logger } from "@spiich/logger";
import { DEMO_AUTH_TOKEN, DEMO_USER_ID } from "@spiich/shared";
import { afterEach, describe, expect, it } from "vitest";
import { listConversations, sendMessage, startConversation } from "../../../helpers/agentClient.ts";
import { createScriptedModel } from "../../../helpers/createScriptedModel.ts";
import { startAgentService } from "../../../helpers/startAgentService.ts";
import { createCapturingLogger } from "../../../helpers/createCapturingLogger.ts";
import { findClosedPortUrl } from "../../../helpers/findClosedPortUrl.ts";
import { startFakeAccountingMcp } from "../../../helpers/startFakeAccountingMcp.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../../../../accounting-api/tests/helpers/constants.ts";

const ERROR_LEVEL = 50;
const WARN_LEVEL = 40;

const RENT_DRAFT = {
  date: "2026-11-13",
  description: "Rent",
  lines: [
    { accountId: "acc-5010", side: "debit", amount: "200.00" },
    { accountId: "acc-1930", side: "credit", amount: "200.00" },
  ],
};

const UNBACKED_CLAIM = { claim: "999 SEK", reason: "no entry has it" };

/** The text the verifier was asked to check, with its evidence, from the scripted verifier's nth call. */
const readVerifierTask = (verifierModel: unknown, callIndex: number) => {
  const scriptedVerifier = verifierModel as ReturnType<typeof createScriptedModel>;
  const verifierCalls = [...scriptedVerifier.doGenerateCalls, ...scriptedVerifier.doStreamCalls];

  return JSON.stringify(verifierCalls[callIndex]?.prompt ?? "").replace(/\\n/g, "\n");
};

const RENT_SUGGESTION = {
  lines: [
    { accountId: "acc-5010", side: "debit", reason: "same as JE-1006" },
    { accountId: "acc-1930", side: "credit", reason: "same as JE-1006" },
  ],
};

// The agent loop's machinery with a scripted model: limits, stop rules and failures real Claude can't be made to show.
const closers: (() => Promise<unknown>)[] = [];

const startStack = async (options: {
  steps: Parameters<typeof createScriptedModel>[0];
  verifierSteps?: Parameters<typeof createScriptedModel>[0];
  failDraft?: boolean;
  maxSteps?: number;
  logger?: Logger;
}) => {
  const mcp = await startFakeAccountingMcp({ failDraft: options.failDraft });
  const model = createScriptedModel(options.steps);
  const service = await startAgentService({
    mcpUrl: mcp.url,
    model,
    maxSteps: options.maxSteps,
    logger: options.logger,
    verifierSteps: options.verifierSteps,
  });

  closers.push(service.close, mcp.close);

  return { mcp, model, service };
};

afterEach(async () => {
  await Promise.all(closers.splice(0).map((close) => close()));
});

describe("'pay rent 200 SEK'", () => {
  it("looks up accounts, saves a draft through accounting-mcp, and streams it", async () => {
    const { mcp, service } = await startStack({
      steps: [
        { tool: "list_accounts", input: {} },
        { tool: "create_draft_entry", input: RENT_DRAFT },
        { text: "Drafted JE-1060: rent 200 SEK, from your business account." },
      ],
    });
    const auth = { authorization: `Bearer ${DEMO_AUTH_TOKEN}`, "x-correlation-id": "agent-int-0001" };
    const conversation = await startConversation(service.url, auth);
    const { response, events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "pay rent 200 SEK",
      headers: auth,
    });

    expect(response.headers.get("content-type")).toContain("text/event-stream");

    expect(events).toEqual([
      { type: "tool", name: "list_accounts", status: "started" },
      { type: "tool", name: "list_accounts", status: "finished" },
      { type: "tool", name: "create_draft_entry", status: "started" },
      { type: "tool", name: "create_draft_entry", status: "finished" },
      { type: "draft", entry: expect.objectContaining({ number: "JE-1060", description: "Rent" }) },
      { type: "text", delta: "Drafted JE-1060: rent 200 SEK, from your business account." },
      { type: "verifying" },
      { type: "done", end: "answered", messageId: expect.any(String) },
    ]);

    expect(mcp.calls.map((call) => call.tool)).toEqual(["list_accounts", "create_draft_entry"]);

    // agent-service calls accounting-mcp with its own key for the user, never with the browser's token.
    expect(mcp.calls[1]!.headers).toEqual({
      authorization: undefined,
      accountingApiKey: TEST_ACCOUNTING_API_KEY,
      actingUserId: DEMO_USER_ID,
      correlationId: "agent-int-0001",
    });
  });
});

describe("asking the user", () => {
  it("stops the turn after ask_user, and the answer continues the same conversation", async () => {
    const { model, service } = await startStack({
      steps: [
        { tool: "ask_user", input: { question: "Paid from which account?", options: ["1930 Business account"] } },
        { text: "Thanks, drafting it from 1930." },
      ],
    });
    const conversation = await startConversation(service.url);
    const first = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent 200" });

    expect(first.events).toEqual([
      { type: "question", question: "Paid from which account?", options: ["1930 Business account"] },
      { type: "done", end: "asked", messageId: expect.any(String) },
    ]);

    expect(model.doStreamCalls).toHaveLength(1);

    const second = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "1930 Business account",
    });

    expect(second.events.at(-1)).toEqual({ type: "done", end: "answered", messageId: expect.any(String) });
    expect(JSON.stringify(model.doStreamCalls[1]!.prompt)).toContain("Paid from which account?");
  });
});

describe("limits and failures", () => {
  it("stops a model that keeps calling tools at the step limit and says so", async () => {
    const { model, service } = await startStack({ steps: [{ tool: "list_accounts", input: {} }], maxSteps: 2 });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "pay rent 200 SEK",
    });

    expect(model.doStreamCalls).toHaveLength(2);
    expect(events.at(-2)).toMatchObject({ type: "text", delta: expect.stringContaining("limit") });
    expect(events.at(-1)).toEqual({ type: "done", end: "limit", messageId: expect.any(String) });
  });

  it("says so when the answer was cut off at the output token limit", async () => {
    const { service } = await startStack({ steps: [{ text: "Rent is usually booked as", finishReason: "length" }] });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent" });

    expect(events.at(-3)).toMatchObject({ type: "text", delta: expect.stringContaining("cut off") });
    expect(events.at(-2)).toEqual({ type: "verifying" });
    expect(events.at(-1)).toEqual({ type: "done", end: "limit", messageId: expect.any(String) });
  });

  it("says so when the model ends without an answer, a question or a draft", async () => {
    const { service } = await startStack({ steps: [{ text: "" }] });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent" });

    expect(events.at(-2)).toMatchObject({ type: "text", delta: expect.stringContaining("couldn't give an answer") });
    expect(events.at(-1)).toEqual({ type: "done", end: "answered", messageId: expect.any(String) });
  });

  it("gives the last allowed model call no tools, so the model answers instead of being cut off", async () => {
    const { model, service } = await startStack({
      steps: [{ tool: "list_accounts", input: {} }, { text: "I need the date to draft this." }],
      maxSteps: 2,
    });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent" });

    expect(model.doStreamCalls[0]!.toolChoice).not.toEqual({ type: "none" });
    expect(model.doStreamCalls[1]!.toolChoice).toEqual({ type: "none" });
    expect(events.at(-1)).toEqual({ type: "done", end: "answered", messageId: expect.any(String) });
  });

  it("says the answer is being checked, then sends the claims the records don't back to show under it", async () => {
    const { logger, lines } = createCapturingLogger();
    const { service } = await startStack({
      logger,
      steps: [{ tool: "create_draft_entry", input: RENT_DRAFT }, { text: "Drafted JE-1060 for 999 SEK." }],
      verifierSteps: [{ text: JSON.stringify({ unsupportedClaims: [UNBACKED_CLAIM] }) }],
    });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "pay rent 200 SEK",
    });

    expect(events.slice(-4)).toEqual([
      { type: "text", delta: "Drafted JE-1060 for 999 SEK." },
      { type: "verifying" },
      { type: "verification", verification: { status: "unbacked", claims: [UNBACKED_CLAIM] } },
      { type: "done", end: "answered", messageId: expect.any(String) },
    ]);

    expect(lines.filter((line) => line.level === WARN_LEVEL)).toEqual([
      expect.objectContaining({
        msg: "answer has claims its evidence doesn't back",
        unsupportedClaims: [UNBACKED_CLAIM],
      }),
    ]);
  });

  it("hands the verifier the answer, the user's words and what the tools returned, named by tool", async () => {
    const { service } = await startStack({
      steps: [{ tool: "list_accounts", input: {} }, { text: "Drafted it to 5010 Office rent." }],
    });
    const conversation = await startConversation(service.url);

    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent 200 SEK" });

    const verifierTask = readVerifierTask(service.verifierModel, 0);

    expect(verifierTask).toContain("Drafted it to 5010 Office rent.");
    expect(verifierTask).toContain("the user said: pay rent 200 SEK");
    expect(verifierTask).toContain("list_accounts returned:");
  });

  it("counts what earlier turns looked up, but never the agent's own earlier answers", async () => {
    const { service } = await startStack({
      steps: [
        { tool: "list_accounts", input: {} },
        { text: "Your rent is usually 7777 SEK. Which date was it paid?" },
        { text: "Drafted it for today." },
      ],
    });
    const conversation = await startConversation(service.url);

    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent 200 SEK" });
    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "today" });

    const evidence = readVerifierTask(service.verifierModel, 1).split("Evidence:")[1];

    expect(evidence).toContain("list_accounts returned:");
    expect(evidence).not.toContain("7777");
  });

  it("says the answer couldn't be checked when the verifier fails, and still answers", async () => {
    const { logger, lines } = createCapturingLogger();
    const { service } = await startStack({
      logger,
      steps: [{ text: "Rent was 12,000 SEK." }],
      verifierSteps: [{ text: "Not sure." }],
    });
    const conversation = await startConversation(service.url, {}, "chat");
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "rent?" });

    expect(events.slice(-3)).toEqual([
      { type: "verifying" },
      { type: "verification", verification: { status: "unchecked" } },
      { type: "done", end: "answered", messageId: expect.any(String) },
    ]);

    expect(lines.filter((line) => line.level === WARN_LEVEL)).toEqual([
      expect.objectContaining({ msg: "claims could not be verified" }),
    ]);
  });

  it("lets the model see a failed tool and explain it, instead of failing the reply", async () => {
    const { service } = await startStack({
      failDraft: true,
      steps: [
        { tool: "create_draft_entry", input: RENT_DRAFT },
        { text: "I couldn't save the draft: the account wasn't found." },
      ],
    });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "pay rent 200 SEK",
    });

    expect(events).toContainEqual({ type: "tool", name: "create_draft_entry", status: "failed" });
    expect(events.some((event) => event.type === "draft")).toBe(false);
    expect(events.at(-1)).toEqual({ type: "done", end: "answered", messageId: expect.any(String) });
  });

  it("turns a model failure into a clear error event with the correlation id", async () => {
    const { service } = await startStack({ steps: [{ error: { statusCode: 429, message: "rate limited" } }] });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "pay rent 200 SEK",
      headers: {
        "x-correlation-id": "agent-int-0002",
      },
    });

    expect(events.at(-1)).toEqual({
      type: "error",
      message: expect.stringContaining("too many requests"),
      correlationId: "agent-int-0002",
    });
  });

  it("tells the user their records can't be reached when accounting-mcp is down, and logs it once as an error", async () => {
    const { logger, lines } = createCapturingLogger();
    const mcpUrl = await findClosedPortUrl();
    const service = await startAgentService({ mcpUrl, model: createScriptedModel([{ text: "unused" }]), logger });

    closers.push(service.close);

    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "pay rent" });
    const errorLines = lines.filter((line) => line.level === ERROR_LEVEL);

    expect(events.at(-1)).toMatchObject({
      type: "error",
      message: expect.stringContaining("can't reach your records"),
    });

    expect(errorLines).toEqual([
      expect.objectContaining({
        failure: "tools_unavailable",
        msg: "agent reply failed",
        conversationId: conversation.id,
      }),
    ]);
  });
});

describe("a failed tool call", () => {
  it("gives the model the reason, marks the call failed, logs one warning, and still answers", async () => {
    const { logger, lines } = createCapturingLogger();
    const { model, service } = await startStack({
      logger,
      steps: [
        { tool: "calculate", input: { operation: "percentChange", values: ["0", "100"] } },
        { text: "There was no revenue last quarter, so there is no % change." },
      ],
    });
    const conversation = await startConversation(service.url, {}, "chat");
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "How did revenue change?",
    });
    const lastPrompt = JSON.stringify(model.doStreamCalls.at(-1)?.prompt);

    expect(lastPrompt).toContain("A percentage change from zero has no value");
    expect(events).toContainEqual({ type: "tool", name: "calculate", status: "failed" });
    expect(events.at(-1)).toEqual({ type: "done", end: "answered", messageId: expect.any(String) });

    expect(lines.filter((line) => line.level === WARN_LEVEL)).toEqual([
      expect.objectContaining({
        msg: "tool call failed",
        toolName: "calculate",
        reason: expect.stringContaining("from zero"),
        conversationId: conversation.id,
      }),
    ]);
  });

  it("treats input the tool's schema rejected as failed too, and logs the reason without the input", async () => {
    const { logger, lines } = createCapturingLogger();
    const { service } = await startStack({
      logger,
      steps: [
        { tool: "calculate", input: { operation: "add", values: ["12,000", "1"] } },
        { tool: "calculate", input: { operation: "add", values: ["12000", "1"] } },
        { text: "That makes 12,001." },
      ],
    });
    const conversation = await startConversation(service.url, {}, "chat");
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "12000 + 1?" });
    const warnLines = lines.filter((line) => line.level === WARN_LEVEL);

    expect(events.filter((event) => event.type === "tool" && event.status !== "started")).toEqual([
      { type: "tool", name: "calculate", status: "failed" },
      { type: "tool", name: "calculate", status: "finished" },
    ]);

    expect(warnLines).toEqual([expect.objectContaining({ msg: "tool call failed", toolName: "calculate" })]);
    expect(warnLines[0]?.reason).toContain("Plain numbers like 12000");
    expect(warnLines[0]?.reason).not.toContain("Provided arguments");
  });
});

describe("a question asked in plain text", () => {
  it("is sent as a question and ends the turn as asked, with one warning", async () => {
    const { logger, lines } = createCapturingLogger();
    const { service } = await startStack({
      logger,
      steps: [{ text: "I can help with that. What was the payment for, and how much was it?" }],
    });
    const conversation = await startConversation(service.url);
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "paid something",
    });

    expect(events).toContainEqual({
      type: "question",
      question: "What was the payment for, and how much was it?",
      options: [],
    });

    expect(events.at(-1)).toEqual({ type: "done", end: "asked", messageId: expect.any(String) });

    expect(lines.filter((line) => line.level === WARN_LEVEL)).toEqual([
      expect.objectContaining({
        msg: "agent asked in plain text instead of ask_user",
        conversationId: conversation.id,
      }),
    ]);
  });
});

describe("suggesting accounts for the manual form", () => {
  it("looks up history and accounts, streams the suggestion, and ends the turn without a model call more", async () => {
    const { model, mcp, service } = await startStack({
      steps: [
        { tool: "search_transactions", input: { search: "rent" } },
        { tool: "list_accounts", input: {} },
        { tool: "suggest_accounts", input: RENT_SUGGESTION },
        { text: "This must never be reached." },
      ],
    });
    const conversation = await startConversation(service.url, {}, "suggestion");
    const { events } = await sendMessage({
      baseUrl: service.url,
      conversationId: conversation.id,
      text: "Office rent for December",
    });

    expect(events.slice(-2)).toEqual([
      { type: "suggestion", lines: RENT_SUGGESTION.lines },
      { type: "done", end: "answered", messageId: expect.any(String) },
    ]);

    expect(events.filter((event) => event.type === "text")).toEqual([]);
    expect(model.doStreamCalls).toHaveLength(3);
    expect(mcp.calls.map((call) => call.tool)).not.toContain("create_draft_entry");
  });

  it("drops a suggested account that no tool returned, and warns once", async () => {
    const { logger, lines } = createCapturingLogger();
    const inventedLine = { accountId: "acc-9999", side: "debit", reason: "looks right" };
    const { service } = await startStack({
      steps: [
        { tool: "list_accounts", input: {} },
        { tool: "suggest_accounts", input: { lines: [...RENT_SUGGESTION.lines, inventedLine] } },
      ],
      logger,
    });
    const conversation = await startConversation(service.url, {}, "suggestion");
    const { events } = await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "Rent" });

    expect(events.find((event) => event.type === "suggestion")).toEqual({
      type: "suggestion",
      lines: RENT_SUGGESTION.lines,
    });

    expect(lines.filter((line) => line.level === WARN_LEVEL)).toEqual([
      expect.objectContaining({ droppedCount: 1, msg: "suggested accounts not found in evidence" }),
    ]);
  });

  it("offers only the read tools and suggest_accounts: it can't draft, ask or calculate", async () => {
    const { model, service } = await startStack({ steps: [{ tool: "suggest_accounts", input: RENT_SUGGESTION }] });
    const conversation = await startConversation(service.url, {}, "suggestion");

    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "Rent" });

    const offeredTools = (model.doStreamCalls[0]!.tools ?? []).map((tool) => tool.name);

    expect(offeredTools).toEqual(expect.arrayContaining(["suggest_accounts", "list_accounts", "search_transactions"]));
    expect(offeredTools).not.toEqual(expect.arrayContaining(["create_draft_entry"]));
    expect(offeredTools).not.toContain("ask_user");
    expect(offeredTools).not.toContain("calculate");
  });

  it("keeps suggestion conversations out of the Add with AI and Ask AI history", async () => {
    const { service } = await startStack({ steps: [{ tool: "suggest_accounts", input: RENT_SUGGESTION }] });
    const conversation = await startConversation(service.url, {}, "suggestion");

    await sendMessage({ baseUrl: service.url, conversationId: conversation.id, text: "Rent" });

    const entryConversations = await listConversations(service.url, "entry");
    const chatConversations = await listConversations(service.url, "chat");
    const listedIds = [...entryConversations, ...chatConversations].map((listed) => listed.id);

    expect(listedIds).not.toContain(conversation.id);
  });
});
