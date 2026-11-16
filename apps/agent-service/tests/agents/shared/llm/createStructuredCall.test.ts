import type { MastraModelConfig } from "@mastra/core/llm";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { createStructuredCall } from "../../../../src/agents/shared/llm/createStructuredCall.ts";
import { createScriptedModel } from "../../../helpers/createScriptedModel.ts";

const RUN = {
  limits: { maxSteps: 1, maxOutputTokens: 500, modelMaxRetries: 0, timeoutMs: 5000 },
  abortSignal: AbortSignal.timeout(5000),
};
const verdictSchema = z.object({ confirmed: z.boolean(), reason: z.string() });

const createVerdictCall = (answer: string) =>
  createStructuredCall({
    name: "test-verdict",
    instructions: "Decide.",
    schema: verdictSchema,
    model: createScriptedModel([{ text: answer }]) as unknown as MastraModelConfig,
  });

describe("createStructuredCall", () => {
  it("returns the model's answer parsed by the schema", async () => {
    const decide = createVerdictCall('{"confirmed":true,"reason":"Entered twice."}');

    expect(await decide("Was it entered twice?", RUN)).toEqual({ confirmed: true, reason: "Entered twice." });
  });

  it("throws when the answer doesn't match the schema, instead of returning nothing", async () => {
    const decide = createVerdictCall("I think so.");

    await expect(decide("Was it entered twice?", RUN)).rejects.toThrow();
  });
});
