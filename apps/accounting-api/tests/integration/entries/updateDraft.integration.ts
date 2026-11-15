import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

let context: TestContext;
let otherUser: TestContext;
const accounts: Record<string, string> = {};

const createAccount = async (body: object) => (await context.api.post("/api/accounts").send(body)).body.id;

const buildRentLines = (debit: string, credit: string) => [
  { accountId: accounts.rent, side: "debit", amount: debit },
  { accountId: accounts.bank, side: "credit", amount: credit },
];

const createDraft = async () =>
  (
    await context.api
      .post("/api/entries/drafts")
      .set("idempotency-key", randomUUID())
      .send({ date: "2026-11-01", description: "Office rent, from the AI", lines: buildRentLines("12000", "12000") })
      .expect(201)
  ).body;

const updateDraft = (api: TestContext["api"], entryId: string, body: object) =>
  api.put(`/api/entries/${entryId}`).set("idempotency-key", randomUUID()).send(body);

beforeAll(async () => {
  context = await createTestContext();
  otherUser = await createTestContext();
  accounts.bank = await createAccount({ code: "1930", name: "Bank", type: "asset" });
  accounts.rent = await createAccount({ code: "5010", name: "Rent", type: "expense" });
});

afterAll(async () => {
  await context.close();
  await otherUser.close();
});

describe("PUT /api/entries/:id", () => {
  it("replaces a draft's date, description and lines, keeping its id and number", async () => {
    const draft = await createDraft();

    const { body: updatedDraft } = await updateDraft(context.api, draft.id, {
      date: "2026-11-03",
      description: "Office rent, November",
      lines: buildRentLines("13000", "13000"),
    }).expect(200);

    expect(updatedDraft).toMatchObject({
      id: draft.id,
      number: draft.number,
      status: "draft",
      date: "2026-11-03",
      description: "Office rent, November",
      total: "13000.0000",
    });

    expect(updatedDraft.lines).toHaveLength(2);
  });

  it("lets the updated draft be posted with its new amounts, as one entry", async () => {
    const draft = await createDraft();

    await updateDraft(context.api, draft.id, {
      date: "2026-11-03",
      description: "Office rent, edited",
      lines: buildRentLines("12500", "12500"),
    }).expect(200);

    const { body: postedEntry } = await context.api
      .post(`/api/entries/${draft.id}/post`)
      .set("idempotency-key", randomUUID())
      .expect(200);

    expect(postedEntry).toMatchObject({ id: draft.id, status: "posted", total: "12500.0000" });
  });

  it("keeps a draft unbalanced if that is how it was saved; posting checks the balance", async () => {
    const draft = await createDraft();

    await updateDraft(context.api, draft.id, {
      date: "2026-11-03",
      description: "Still being worked on",
      lines: buildRentLines("12000", "1200"),
    }).expect(200);

    await context.api.post(`/api/entries/${draft.id}/post`).set("idempotency-key", randomUUID()).expect(422);
  });

  it("refuses to change a posted entry (409), someone else's draft (404), and a line on an unknown account (422)", async () => {
    const draft = await createDraft();
    const validBody = { date: "2026-11-03", description: "Rent", lines: buildRentLines("12000", "12000") };

    await context.api.post(`/api/entries/${draft.id}/post`).set("idempotency-key", randomUUID()).expect(200);

    const posted = await updateDraft(context.api, draft.id, validBody).expect(409);

    expect(posted.body.detail).toBe("Posted entries can't be changed; reverse the entry instead");

    const otherDraft = await createDraft();

    await updateDraft(otherUser.api, otherDraft.id, validBody).expect(404);

    await updateDraft(context.api, otherDraft.id, {
      ...validBody,
      lines: [{ accountId: randomUUID(), side: "debit", amount: "12000" }, buildRentLines("12000", "12000")[1]],
    }).expect(422);
  });

  it("requires an Idempotency-Key like every write", async () => {
    const draft = await createDraft();

    await context.api
      .put(`/api/entries/${draft.id}`)
      .send({ date: "2026-11-03", description: "Rent", lines: buildRentLines("12000", "12000") })
      .expect(428);
  });
});
