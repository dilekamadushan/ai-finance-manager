import { createAnomalyCheckRunner } from "../check/createAnomalyCheckRunner.ts";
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
}: AnomaliesRuntimeOptions): AnomaliesRuntime => {
  const anomaliesLogger = logger.child({ feature: "anomalies" });
  const agents = createAnomaliesAgents({ config, toolLoader, finderModel, judgeModel });
  const checkRunner = createAnomalyCheckRunner({ agents, dbClient, memory, config, logger: anomaliesLogger });

  return { checkRunner, logger: anomaliesLogger };
};
