import { AsyncLocalStorage } from "node:async_hooks";
import type { LogContext } from "./types.ts";

export const logContext = new AsyncLocalStorage<LogContext>();
