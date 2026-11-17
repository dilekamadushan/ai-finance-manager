import type { Logger } from "@spiich/logger";
import type { RecurringSettings } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

export type RecurringScheduleOptions = { dbClient: DbClient; logger: Logger; settings: RecurringSettings };

export type ScheduleState = { timer: NodeJS.Timeout | null };

export type RecurringSchedule = { stop: () => void };
