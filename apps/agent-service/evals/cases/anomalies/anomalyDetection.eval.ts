import type { Anomaly } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runAnomalyDetection } from "../../helpers/runAnomalyDetection.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// One "Check now" over the demo data, which has two planted mistakes: groceries entered twice, and a software bill
// with an extra zero. Regular costs (rent, salaries, subscriptions) must not be flagged.
let stack: EvalStack;
let anomalies: Anomaly[];

beforeAll(async () => {
  stack = await startEvalStack();
  anomalies = await runAnomalyDetection(stack);
});

afterAll(async () => {
  await stack.close();
});

const formatAnomalyLog = () => `alerts: ${JSON.stringify(anomalies)}`;

describe("anomaly detection on the demo data", () => {
  it("flags the groceries entered twice on one day as a duplicate", () => {
    const duplicate = anomalies.find((anomaly) => /ICA groceries/.test(anomaly.entry.description));

    expect(duplicate, formatAnomalyLog()).toMatchObject({ type: "duplicate" });
  });

  it("flags the software bill that is ten times the usual as an unusual amount", () => {
    const unusualAmount = anomalies.find((anomaly) => /extra licences/.test(anomaly.entry.description));

    expect(unusualAmount, formatAnomalyLog()).toMatchObject({ type: "unusual_amount" });
  });

  it("doesn't flag regular costs like rent and salaries", () => {
    const regularCosts = anomalies.filter((anomaly) => /Office rent|Salaries/i.test(anomaly.entry.description));

    expect(regularCosts, formatAnomalyLog()).toEqual([]);
  });

  it("backs every alert's figures with the records", () => {
    expect(
      anomalies.every((anomaly) => anomaly.figuresChecked),
      formatAnomalyLog()
    ).toBe(true);
  });
});
