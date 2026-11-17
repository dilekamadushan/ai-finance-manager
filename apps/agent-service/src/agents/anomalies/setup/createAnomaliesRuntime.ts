import { createAnomalyDetectionRunner } from "../detection/createAnomalyDetectionRunner.ts";
import type { AnomaliesRuntime, AnomaliesRuntimeOptions } from "../types.ts";
import { createAnomaliesAgents } from "./createAnomaliesAgents.ts";

/** The anomalies feature: its two agents and the runner that starts checks ("Check now" or the schedule). */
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

  return { detectionRunner, logger: anomaliesLogger };
};
