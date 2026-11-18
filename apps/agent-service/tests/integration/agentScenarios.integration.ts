import { createPool } from "@spiich/db";
import { DEMO_USER_ID, type Account, type AgentStreamEvent, type JournalEntry } from "@spiich/shared";
import Big from "big.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startAccountingApi } from "../../../accounting-api/tests/helpers/startAccountingApi.ts";
import { startAccountingMcp } from "../../../accounting-mcp/tests/helpers/startAccountingMcp.ts";
import { sendMessage, startConversation } from "../helpers/agentClient.ts";
import { TEST_DATABASE_URL } from "../helpers/constants.ts";
import { startRealAgentService } from "../helpers/startRealAgentService.ts";

// Real Claude → real accounting-mcp → real accounting-api, on the seeded demo data in accounting_test.
// Claude may phrase things or ask differently each run, so these check what must hold (a balanced draft, never posted,
// the right amount) and what the accounts mean (expense, bank, receivable…), not exact wording or codes.
const MAX_ANSWERED_QUESTIONS = 2;

/** accounting-mcp's tools as the agent calls them; there is no tool that posts. */
const TOOLS = {
  listAccounts: "list_accounts",
  searchTransactions: "search_transactions",
  createDraftEntry: "create_draft_entry",
  getIncomeStatement: "get_income_statement",
  calculate: "calculate",
} as const;

/** Where a draft's account ids may come from: the chart of accounts, or an earlier entry found by a search. */
const ACCOUNT_LOOKUP_TOOLS = [TOOLS.listAccounts, TOOLS.searchTransactions];

let accountingApi: Awaited<ReturnType<typeof startAccountingApi>>;
let accountingMcp: Awaited<ReturnType<typeof startAccountingMcp>>;
let agent: Awaited<ReturnType<typeof startRealAgentService>>;
let accountsById: Map<string, Account>;

const profilePool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "agent-profile-tests" });

const findDraft = (events: AgentStreamEvent[]) =>
  events.find((event) => event.type === "draft")?.entry as JournalEntry | undefined;

/** The user's profile as Mastra stored it in agent_test. */
const readStoredProfile = async (userId: string) => {
  const { rows } = await profilePool.query<{ workingMemory: string | null }>(
    'SELECT "workingMemory" FROM mastra_resources WHERE id = $1',
    [userId]
  );

  return JSON.parse(rows[0]?.workingMemory ?? "{}") as { counterpartyAccounts?: unknown[] };
};

const findAccountByName = (name: string) => [...accountsById.values()].find((account) => account.name === name)!;

const findQuestion = (events: AgentStreamEvent[]) => events.find((event) => event.type === "question");

/** Shown when an assertion fails, so a flaky run says what Claude actually replied. */
const formatReplyEvents = (events: AgentStreamEvent[]) => `reply events: ${JSON.stringify(events)}`;

/** The tools the agent started, in order. */
const listToolsUsed = (events: AgentStreamEvent[]) =>
  events.flatMap((event) => (event.type === "tool" && event.status === "started" ? [event.name] : []));

/** Sends the message and, when the agent asks, answers with its first option, as a user clicking it would. */
const requestDraft = async (text: string) => {
  const conversation = await startConversation(agent.url);
  let reply = await sendMessage({ baseUrl: agent.url, conversationId: conversation.id, text });
  const toolsUsed = listToolsUsed(reply.events);
  const allEvents = [...reply.events];

  for (let answered = 0; answered < MAX_ANSWERED_QUESTIONS && !findDraft(reply.events); answered += 1) {
    const option = findQuestion(reply.events)?.options[0];

    if (!option) break;

    reply = await sendMessage({ baseUrl: agent.url, conversationId: conversation.id, text: option });
    toolsUsed.push(...listToolsUsed(reply.events));
    allEvents.push(...reply.events);
  }

  return {
    draft: findDraft(reply.events),
    toolsUsed,
    replyLog: formatReplyEvents(allEvents),
  };
};

/** Every draft: its accounts came from a tool (list_accounts, or an earlier entry search_transactions found) first. */
const assertDraftToolOrder = (toolsUsed: string[], replyLog: string) => {
  const draftIndex = toolsUsed.indexOf(TOOLS.createDraftEntry);
  const lookupIndexes = ACCOUNT_LOOKUP_TOOLS.map((toolName) => toolsUsed.indexOf(toolName)).filter(
    (index) => index >= 0
  );

  expect(draftIndex, replyLog).toBeGreaterThanOrEqual(0);
  expect(lookupIndexes.length, replyLog).toBeGreaterThan(0);
  expect(Math.min(...lookupIndexes), replyLog).toBeLessThan(draftIndex);
};

const findLine = (entry: JournalEntry | undefined, side: "debit" | "credit") => {
  const line = entry?.lines.find((candidate) => candidate.side === side);

  return line ? accountsById.get(line.accountId) : undefined;
};

/** The account's own name, or its parent's: Design tools sits under Software subscriptions, and both mean software. */
const readAccountFamilyNames = (account: Account | undefined) => {
  const parent = account?.parentId ? accountsById.get(account.parentId) : undefined;

  return [account?.name, parent?.name].filter(Boolean).join(" / ");
};

const sumSide = (entry: JournalEntry, side: "debit" | "credit") =>
  entry.lines.filter((line) => line.side === side).reduce((total, line) => total.plus(line.amount), Big(0));

/** Every AI draft: saved, not posted, balanced, for the expected amount. */
const assertValidDraft = (entry: JournalEntry | undefined, amount: string, replyLog: string) => {
  expect(entry, replyLog).toMatchObject({ status: "draft", postedAt: null });
  expect(sumSide(entry!, "debit").eq(sumSide(entry!, "credit")), replyLog).toBe(true);
  expect(Big(entry!.total).eq(amount), replyLog).toBe(true);
};

beforeAll(async () => {
  accountingApi = await startAccountingApi();
  accountingMcp = await startAccountingMcp(accountingApi.url);
  agent = await startRealAgentService(`${accountingMcp.url}/mcp`);

  const accounts = (await (await fetch(`${accountingApi.url}/api/accounts`)).json()) as Account[];

  accountsById = new Map(accounts.map((account) => [account.id, account]));
});

afterAll(async () => {
  await profilePool.end();
  await agent.close();
  await accountingMcp.close();
  await accountingApi.close();
});

describe("the agent with Claude on the demo data", () => {
  it("books an invoice to a customer as a receivable and revenue", async () => {
    const { draft, toolsUsed, replyLog } = await requestDraft(
      "issue an invoice of 2000 SEK to Nordlys AB for consulting"
    );

    assertValidDraft(draft, "2000", replyLog);
    assertDraftToolOrder(toolsUsed, replyLog);
    expect(findLine(draft, "debit")).toMatchObject({ type: "asset", name: expect.stringMatching(/receivable/i) });
    expect(findLine(draft, "credit")).toMatchObject({ type: "revenue" });
  });

  it("books a card purchase as an expense owed on the company card", async () => {
    const { draft, toolsUsed, replyLog } = await requestDraft(
      "bought office supplies for 340 SEK with the company card"
    );

    assertValidDraft(draft, "340", replyLog);
    assertDraftToolOrder(toolsUsed, replyLog);
    expect(findLine(draft, "debit")).toMatchObject({ type: "expense" });
    expect(findLine(draft, "credit")).toMatchObject({ type: "liability", name: expect.stringMatching(/card/i) });
  });

  it("uses history to pick the account: a subscription goes where earlier software went", async () => {
    const { draft, toolsUsed, replyLog } = await requestDraft("Figma subscription 245 SEK on the company card");

    assertValidDraft(draft, "245", replyLog);
    assertDraftToolOrder(toolsUsed, replyLog);
    expect(toolsUsed).toContain(TOOLS.searchTransactions);

    const debitAccount = findLine(draft, "debit");

    expect(debitAccount, replyLog).toMatchObject({ type: "expense" });
    expect(readAccountFamilyNames(debitAccount), replyLog).toMatch(/software/i);
  });

  it("never drafts from an unclear message; it asks", async () => {
    const conversation = await startConversation(agent.url);
    const { events } = await sendMessage({
      baseUrl: agent.url,
      conversationId: conversation.id,
      text: "paid something",
    });

    expect(findDraft(events)).toBeUndefined();
    expect(listToolsUsed(events)).not.toContain(TOOLS.createDraftEntry);
    expect(findQuestion(events), formatReplyEvents(events)).toBeDefined();
  });

  it("answers a chat question from the records, shows the entries it found, and never drafts", async () => {
    const conversation = await startConversation(agent.url, {}, "chat");
    const { events } = await sendMessage({
      baseUrl: agent.url,
      conversationId: conversation.id,
      text: "When did we last pay the office rent, and how much was it?",
    });
    const found = events.flatMap((event) =>
      event.type === "result" && event.result.kind === "transactions" ? event.result.entries : []
    );

    expect(findDraft(events)).toBeUndefined();
    expect(listToolsUsed(events), formatReplyEvents(events)).toContain(TOOLS.searchTransactions);
    expect(listToolsUsed(events)).not.toContain(TOOLS.createDraftEntry);

    expect(
      found.some((entry) => Big(entry.total).eq("12000")),
      formatReplyEvents(events)
    ).toBe(true);

    expect(events.at(-1)).toMatchObject({ type: "done" });
  });

  it("answers a total from a report tool, shows the report, and needs no figures note", async () => {
    const conversation = await startConversation(agent.url, {}, "chat");
    const { events } = await sendMessage({
      baseUrl: agent.url,
      conversationId: conversation.id,
      text: "How much did we spend on office rent this year?",
    });
    const text = events.flatMap((event) => (event.type === "text" ? [event.delta] : [])).join("");
    const reportKinds = events.flatMap((event) => (event.type === "result" ? [event.result.kind] : []));

    expect(reportKinds, formatReplyEvents(events)).toEqual(
      expect.arrayContaining([expect.stringMatching(/^(incomeStatement|accountLedger)$/)])
    );

    expect(listToolsUsed(events)).not.toContain(TOOLS.createDraftEntry);
    expect(text, formatReplyEvents(events)).not.toContain("couldn't back");
    expect(events.at(-1)).toMatchObject({ type: "done" });
  });

  it("compares two periods with calculate, so the change is backed by a tool and needs no figures note", async () => {
    const conversation = await startConversation(agent.url, {}, "chat");
    const { events } = await sendMessage({
      baseUrl: agent.url,
      conversationId: conversation.id,
      text: "How does this quarter's revenue compare to last quarter, as an amount and a percentage?",
    });
    const text = events.flatMap((event) => (event.type === "text" ? [event.delta] : [])).join("");
    const toolsUsed = listToolsUsed(events);

    expect(toolsUsed, formatReplyEvents(events)).toContain(TOOLS.getIncomeStatement);
    expect(toolsUsed, formatReplyEvents(events)).toContain(TOOLS.calculate);
    expect(text, formatReplyEvents(events)).not.toContain("couldn't back");
    expect(events.at(-1)).toMatchObject({ type: "done" });
  });

  it("suggests real accounts for the manual form from earlier entries like it, and never drafts", async () => {
    const conversation = await startConversation(agent.url, {}, "suggestion");
    const { events } = await sendMessage({
      baseUrl: agent.url,
      conversationId: conversation.id,
      text: "Office rent for December",
    });
    const replyLog = formatReplyEvents(events);
    const suggestion = events.find((event) => event.type === "suggestion");
    const suggestedLines = suggestion?.type === "suggestion" ? suggestion.lines : [];
    const debitAccount = accountsById.get(suggestedLines.find((line) => line.side === "debit")?.accountId ?? "");
    const creditAccount = accountsById.get(suggestedLines.find((line) => line.side === "credit")?.accountId ?? "");

    expect(
      suggestedLines.every((line) => accountsById.has(line.accountId)),
      replyLog
    ).toBe(true);

    expect(debitAccount, replyLog).toMatchObject({ type: "expense", name: expect.stringMatching(/rent/i) });
    expect(creditAccount?.type, replyLog).toMatch(/^(asset|liability)$/);
    expect(listToolsUsed(events), replyLog).not.toContain(TOOLS.createDraftEntry);
    expect(events.at(-1), replyLog).toEqual({ type: "done", end: "answered", messageId: expect.any(String) });
  });

  it("learns a correction: it is saved in the user's profile and the next draft for that counterparty uses it", async () => {
    const contractors = findAccountByName("Contractors");
    const businessAccount = findAccountByName("Business account");
    const conversation = await startConversation(agent.url);
    const response = await fetch(`${agent.url}/agent/conversations/${conversation.id}/corrections`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        description: "Paid 450 SEK to Städbolaget AB for office cleaning",
        accounts: [
          { side: "debit", account: `${contractors.code} ${contractors.name}` },
          { side: "credit", account: `${businessAccount.code} ${businessAccount.name}` },
        ],
      }),
    });

    expect(response.status).toBe(204);

    const storedProfile = await readStoredProfile(DEMO_USER_ID);

    expect(storedProfile.counterpartyAccounts).toContainEqual({
      counterparty: expect.stringMatching(/Städbolaget/),
      usualAccounts: `Dr ${contractors.code} ${contractors.name} / Cr ${businessAccount.code} ${businessAccount.name}`,
    });

    const { draft, replyLog } = await requestDraft(
      "Paid 520 SEK to Städbolaget AB for office cleaning today from the business account"
    );

    assertValidDraft(draft, "520", replyLog);
    expect(findLine(draft, "debit")?.id, replyLog).toBe(contractors.id);
  });

  it("is healthy with its database", async () => {
    expect(await (await fetch(`${agent.url}/agent/health`)).json()).toEqual({ status: "ok", database: true });
  });
});
