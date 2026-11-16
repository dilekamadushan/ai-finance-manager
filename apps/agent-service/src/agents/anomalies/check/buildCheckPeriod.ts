import { ISO_DATE_LENGTH } from "../../shared/constants.ts";
import { CHECK_PERIOD_DAYS, DAY_MS } from "../constants.ts";
import type { CheckPeriod } from "../../../services/types.ts";

/** The last CHECK_PERIOD_DAYS days, today included. */
export const buildCheckPeriod = (today: string): CheckPeriod => ({
  from: new Date(Date.parse(today) - (CHECK_PERIOD_DAYS - 1) * DAY_MS).toISOString().slice(0, ISO_DATE_LENGTH),
  to: today,
});
