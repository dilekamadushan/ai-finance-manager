import type { JournalEntry } from "@spiich/shared";
import { delay, http, HttpResponse } from "msw";
import type { NewEntryRequest } from "@/api/entries/types.ts";
import { sumAmounts } from "@/lib/money/sumAmounts.ts";
import { accounts } from "./accounts.ts";
import { db } from "./db.ts";
import { draftFromText } from "./draftFromText.ts";
import { scenario } from "./scenario.ts";
import { toListItem } from "./toListItem.ts";

const LATENCY_MS = scenario === "slow" ? 2500 : 400;

export const handlers = [
  http.get("/api/accounts", async () => {
    await delay(LATENCY_MS);
    return HttpResponse.json(accounts);
  }),

  http.get("/api/transactions", async ({ request }) => {
    await delay(LATENCY_MS);
    if (scenario === "error") {
      return HttpResponse.json({ title: "Server error", status: 500, requestId: "req_demo123" }, { status: 500 });
    }
    const url = new URL(request.url);
    const search = (url.searchParams.get("search") ?? "").toLowerCase();
    const status = url.searchParams.get("status") ?? "all";
    const page = Number(url.searchParams.get("page") ?? "1");
    const pageSize = Number(url.searchParams.get("pageSize") ?? "10");
    const items = (scenario === "empty" ? [] : db.entries)
      .map(toListItem)
      .filter((item) => !search || `${item.number} ${item.description} ${item.amount}`.toLowerCase().includes(search))
      .filter(
        (item) => status === "all" || (status === "flagged" ? item.anomalyNote !== null : item.status === status)
      );
    return HttpResponse.json({
      items: items.slice((page - 1) * pageSize, page * pageSize),
      total: items.length,
      page,
      pageSize,
    });
  }),

  http.post("/api/entries", async ({ request }) => {
    await delay(LATENCY_MS);
    const body = (await request.json()) as NewEntryRequest;
    const debits = sumAmounts(body.lines.filter((line) => line.side === "debit").map((line) => line.amount));
    const credits = sumAmounts(body.lines.filter((line) => line.side === "credit").map((line) => line.amount));
    if (debits !== credits) {
      return HttpResponse.json(
        { title: "Entry is not balanced", status: 422, detail: `Debits ${debits} do not equal credits ${credits}.` },
        { status: 422 }
      );
    }
    const id = `je-${db.nextNumber}`;
    db.nextNumber += 1;
    const entry: JournalEntry = {
      id,
      number: id.toUpperCase(),
      date: body.date,
      description: body.description,
      status: body.post ? "posted" : "draft",
      currency: body.currency,
      exchangeRate: body.exchangeRate,
      lines: body.lines,
      total: debits,
      reversesId: null,
      reversedById: null,
      postedAt: body.post ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
    };
    db.entries = [entry, ...db.entries];
    return HttpResponse.json(entry, { status: 201 });
  }),

  http.post("/agent/entry-drafts", async ({ request }) => {
    await delay(900);
    if (scenario === "ai-down") {
      return HttpResponse.json({ title: "AI unavailable", status: 503 }, { status: 503 });
    }
    const { text } = (await request.json()) as { text: string };
    return HttpResponse.json(draftFromText(text));
  }),
];
