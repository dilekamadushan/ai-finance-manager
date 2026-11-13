import type { Logger } from "@spiich/logger";
import type { Config } from "../config/types.ts";

export type McpRouterDependencies = { config: Config; logger: Logger };

export type HealthDependencies = { config: Config; logger: Logger };
