import type { Logger } from "@spiich/logger";
import type { Config } from "../config/types.ts";

export type AppDependencies = { config: Config; logger: Logger };
