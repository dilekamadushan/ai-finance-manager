import { createAnomalyDetectionRunner } from "../detection/createAnomalyDetectionRunner.ts";
import { createAnomalyDetectionAfterPosting } from "../detection/createAnomalyDetectionAfterPosting.ts";
import type { AnomaliesRuntime, AnomaliesRuntimeOptions } from "../types.ts";
import { createAnomaliesAgents } from "./createAnomaliesAgents.ts";

/** The anomalies feature: its agents, the runner that starts checks, and the check that follows posting. */
export const createAnomaliesRuntime = ({
  config,
  logger,
  dbClient,
  toolLoader,
  memory,
  finderModel,
  judgeModel,
  verifierModel,
}: AnomaliesRuntimeOptions): AnomaliesRuntime => {
  const anomaliesLogger = logger.child({ feature: "anomalies" });
  const agents = createAnomaliesAgents({ config, toolLoader, finderModel, judgeModel, verifierModel });
  const detectionRunner = createAnomalyDetectionRunner({ agents, dbClient, memory, config, logger: anomaliesLogger });

  const detectionAfterPosting = createAnomalyDetectionAfterPosting({
    runner: detectionRunner,
    delayMs: config.anomalyDetection.afterPostingDelayMs,
    logger: anomaliesLogger,
  });

  return { detectionRunner, detectionAfterPosting, logger: anomaliesLogger };
};
