import { buildPeriodChange } from "../../utils/buildPeriodChange.ts";
import type { PeriodDateInputsProps } from "../../types.ts";
import { ReportDateInput } from "./ReportDateInput.tsx";

/** From and To for a period report; the calendar won't offer an end before the start, and moving one moves the other. */
export const PeriodDateInputs = ({ from, to, usedPeriod, onChange }: PeriodDateInputsProps) => {
  const periodInUse = { from: from ?? usedPeriod?.from, to: to ?? usedPeriod?.to };

  return (
    <>
      <ReportDateInput
        label="From"
        value={from}
        usedValue={usedPeriod?.from}
        max={periodInUse.to}
        onChange={(value) => onChange(buildPeriodChange({ key: "from", value, periodInUse }))}
      />
      <ReportDateInput
        label="To"
        value={to}
        usedValue={usedPeriod?.to}
        min={periodInUse.from}
        onChange={(value) => onChange(buildPeriodChange({ key: "to", value, periodInUse }))}
      />
    </>
  );
};
