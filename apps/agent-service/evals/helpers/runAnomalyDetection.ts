import type { AnomalyDetectionStatus, AnomalyList } from "@spiich/shared";
import { ANOMALY_CHECK_POLL_MS, ANOMALY_CHECK_TIMEOUT_MS } from "../constants.ts";
import type { EvalStack } from "../types.ts";

const readDetectionStatus = async (stack: EvalStack) => {
  const response = await fetch(`${stack.agentUrl}/agent/anomalies/detection-runs/current`);

  return (await response.json()) as AnomalyDetectionStatus;
};

const readStatusWhenCheckEnds = async (stack: EvalStack) => {
  const deadline = Date.now() + ANOMALY_CHECK_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const detectionStatus = await readDetectionStatus(stack);

    if (!detectionStatus.running) return detectionStatus;

    await new Promise((resolve) => setTimeout(resolve, ANOMALY_CHECK_POLL_MS));
  }

  throw new Error("The anomaly check didn't end in time");
};

/** "Check now" as the user clicks it, then the open alerts it raised. */
export const runAnomalyDetection = async (stack: EvalStack) => {
  await fetch(`${stack.agentUrl}/agent/anomalies/detection-runs`, { method: "POST" });

  const detectionStatus = await readStatusWhenCheckEnds(stack);

  if (detectionStatus.lastCheckFailed) throw new Error("The anomaly check failed");

  const response = await fetch(`${stack.agentUrl}/agent/anomalies?status=open`);

  const anomalyList = (await response.json()) as AnomalyList;

  return anomalyList.items;
};
