import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createScriptedModel } from "../../helpers/createScriptedModel.ts";
import { createTestToken } from "../../helpers/createTestToken.ts";
import { startAgentService } from "../../helpers/startAgentService.ts";
import { startFakeAccountingMcp } from "../../helpers/startFakeAccountingMcp.ts";

const POLL_INTERVAL_MS = 100;
const POLL_LIMIT = 100;

let mcp: Awaited<ReturnType<typeof startFakeAccountingMcp>>;
let service: Awaited<ReturnType<typeof startAgentService>>;

const requestAs = (userId: string, path: string, init: RequestInit = {}) =>
  fetch(`${service.url}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${createTestToken(userId)}`, "content-type": "application/json" },
  });

const readStatusWhenCheckEnds = async (userId: string) => {
  for (let attempt = 0; attempt < POLL_LIMIT; attempt += 1) {
    const detectionStatus = await (await requestAs(userId, "/agent/anomalies/detection-runs/current")).json();

    if (!detectionStatus.running) return detectionStatus;

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error("The check didn't end");
};

beforeAll(async () => {
  mcp = await startFakeAccountingMcp({});
  // accounting-api isn't running here (UNUSED_ACCOUNTING_API_URL), so every check fails reading the records.
  service = await startAgentService({ mcpUrl: mcp.url, model: createScriptedModel([{ text: "unused" }]) });
});

afterAll(async () => {
  await service.close();
  await mcp.close();
});

describe("anomalies routes", () => {
  it("lists a new user's alerts as empty and never checked", async () => {
    const response = await requestAs(randomUUID(), "/agent/anomalies");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [], lastCheckedAt: null });
  });

  it("starts a check with Check now, and says when the last check didn't finish", async () => {
    const userId = randomUUID();
    const response = await requestAs(userId, "/agent/anomalies/detection-runs", { method: "POST" });

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ status: "started" });
    expect(await readStatusWhenCheckEnds(userId)).toEqual({ running: false, lastCheckFailed: true });
  });

  it("schedules a check after posting without starting one now", async () => {
    const userId = randomUUID();
    const response = await requestAs(userId, "/agent/anomalies/detection-runs/after-posting", { method: "POST" });
    const detectionStatus = await (await requestAs(userId, "/agent/anomalies/detection-runs/current")).json();

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ status: "scheduled" });
    expect(detectionStatus).toEqual({ running: false, lastCheckFailed: false });
  });

  it("answers 404 for an alert that isn't the caller's and 400 for a bad id", async () => {
    const userId = randomUUID();
    const missing = await requestAs(userId, `/agent/anomalies/${randomUUID()}/dismiss`, { method: "POST", body: "{}" });
    const badId = await requestAs(userId, "/agent/anomalies/not-a-uuid/dismiss", { method: "POST", body: "{}" });

    expect(missing.status).toBe(404);
    expect(badId.status).toBe(400);
  });
});
