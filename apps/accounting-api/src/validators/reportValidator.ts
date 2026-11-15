import { createUnprocessableError } from "@spiich/errors";
import { PERIOD_OUT_OF_ORDER } from "./constants.ts";
import type { ReportPeriod } from "./types.ts";

/** The schema checks a period when both dates are given; this checks it once a left-out date became its default. */
export const assertValidPeriod = ({ from, to }: ReportPeriod) => {
  if (from > to) {
    throw createUnprocessableError(PERIOD_OUT_OF_ORDER, [{ field: "from", message: PERIOD_OUT_OF_ORDER }]);
  }
};
