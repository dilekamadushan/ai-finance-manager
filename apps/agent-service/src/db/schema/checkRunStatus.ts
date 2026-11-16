import { pgEnum } from "drizzle-orm/pg-core";

export const checkRunStatus = pgEnum("check_run_status", ["running", "finished", "failed"]);
