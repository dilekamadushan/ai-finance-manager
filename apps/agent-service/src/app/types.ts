import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { AgentRuntime } from "../agent/types.ts";
import type { Config } from "../config/types.ts";

export type AppDependencies = {
  config: Config;
  logger: Logger;
  agentRuntime: AgentRuntime;
  healthPool: DatabasePool;
};
