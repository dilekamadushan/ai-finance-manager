import { pgEnum } from "drizzle-orm/pg-core";

/** What started an anomaly check: the nightly schedule or the user's "Check now". */
export const checkRunTrigger = pgEnum("check_run_trigger", ["scheduled", "manual"]);
