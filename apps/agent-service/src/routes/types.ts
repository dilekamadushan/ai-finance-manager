import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { AgentRuntime } from "../agent/types.ts";
import type { AgentLimits } from "../config/types.ts";

export type ConversationsDependencies = { agentRuntime: AgentRuntime; limits: AgentLimits; logger: Logger };

export type HealthDependencies = { pool: DatabasePool; logger: Logger };
