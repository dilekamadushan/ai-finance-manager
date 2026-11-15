import type { PeriodChange, ReportPeriodValues } from "../types.ts";

/** The search values for one changed date; the other date moves to the same day when the period would end before it starts. */
export const buildPeriodChange = ({ key, value, periodInUse }: PeriodChange): ReportPeriodValues => {
  if (key === "from") {
    if (value && periodInUse.to && value > periodInUse.to) return { from: value, to: value };

    return { from: value };
  }

  if (value && periodInUse.from && value < periodInUse.from) return { from: value, to: value };

  return { to: value };
};
