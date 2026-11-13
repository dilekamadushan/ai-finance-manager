import { createLogger } from "@spiich/logger";
import { config } from "./config/config.ts";
import { SERVICE_NAME } from "./config/constants.ts";

export const logger = createLogger({ service: SERVICE_NAME, level: config.logLevel });
