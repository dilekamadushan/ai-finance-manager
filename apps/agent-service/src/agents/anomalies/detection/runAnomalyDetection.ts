import { createAccountingApiClient } from "@spiich/accounting-client";
import { listAnomalies, finishAnomalyDetectionRun } from "../../../services/anomaliesService.ts";
import { findAnomalies } from "../find/findAnomalies.ts";
import { judgeAnomalies } from "../judge/judgeAnomalies.ts";
import { verifyAnomalies } from "../verify/verifyAnomalies.ts";
import type { AnomalyDetectionRun, AnomalyDetectionSummary } from "../types.ts";
import { buildAnomalyDetectionRequestContext } from "./buildAnomalyDetectionRequestContext.ts";
import { loadPeriodRecords } from "./loadPeriodRecords.ts";
import { readUserProfile } from "./readUserProfile.ts";
import { resolveReversedAnomalies } from "./resolveReversedAnomalies.ts";

/** One run for one user: resolve → find → verify → judge → record. The whole run shares one time limit. */
export const runAnomalyDetection = async ({
  agents,
  dbClient,
  memory,
  run,
  identity,
  config,
  logger,
}: AnomalyDetectionRun): Promise<AnomalyDetectionSummary> => {
  const { userId } = identity;
  const { period, today } = run;
  const limits = config.anomalyDetection.limits;
  const abortSignal = AbortSignal.timeout(limits.timeoutMs);
  const apiClient = createAccountingApiClient({
    baseUrl: config.accountingApi.url,
    timeoutMs: config.accountingApi.timeoutMs,
    logger,
    serviceCredentials: { apiKey: config.accountingApi.serviceApiKey, userId },
  });

  await resolveReversedAnomalies({ dbClient, apiClient, userId, logger });

  const [{ items: dismissedAnomalies }, periodRecords, userProfile] = await Promise.all([
    listAnomalies({ dbClient, userId, statusFilter: "dismissed" }),
    loadPeriodRecords(apiClient, period),
    readUserProfile(memory, userId),
  ]);

  const { proposedFindings, toolResults, toolsUsed, finishReason } = await findAnomalies({
    finderAgent: agents.finderAgent,
    findingsModel: agents.findingsModel,
    taskInput: { period, today, dismissedAnomalies, periodRecords, userProfile },
    requestContext: buildAnomalyDetectionRequestContext(identity),
    limits,
    abortSignal,
    logger,
  });

  // What the finder was handed counts as evidence too: its entries resolve numbers and back figures.
  const evidence = [{ items: periodRecords.entries }, ...toolResults];
  const { verifiedFindings, droppedFindings } = verifyAnomalies(proposedFindings, evidence);

  if (droppedFindings.length > 0) logger.warn({ droppedFindings }, "anomaly findings dropped before judging");

  const confirmedAnomalies = await judgeAnomalies({
    judgeFinding: agents.judgeFinding,
    verifyClaims: agents.verifyClaims,
    findings: verifiedFindings,
    dismissedAnomalies,
    userProfile,
    apiClient,
    limits,
    abortSignal,
    logger,
  });

  const counts = {
    proposedCount: proposedFindings.length,
    verifiedCount: verifiedFindings.length,
    confirmedCount: confirmedAnomalies.length,
  };
  const { newAlertCount } = await finishAnomalyDetectionRun({
    dbClient,
    userId,
    runId: run.id,
    counts,
    confirmedAnomalies,
  });

  logger.info(
    { runId: run.id, ...period, ...counts, newAlertCount, toolsUsed, finishReason },
    "anomaly detection finished"
  );

  return {
    proposedCount: proposedFindings.length,
    verifiedCount: verifiedFindings.length,
    confirmedAnomalies,
    newAlertCount,
  };
};
