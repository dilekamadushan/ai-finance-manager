import type { DashboardAccountChange } from "@spiich/shared";
import { getAmountSign } from "@/lib/money/getAmountSign.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import { getAbsoluteAmount } from "@/lib/money/getAbsoluteAmount.ts";
import type { ChangeDescription } from "../types.ts";

/** "new", "same", or how much more or less than the same days of last month; spending more is the bad news. */
export const describeExpenseChange = (expense: DashboardAccountChange): ChangeDescription => {
  if (getAmountSign(expense.previous) === 0) return { text: "new", tone: "neutral" };

  const direction = getAmountSign(expense.change);

  if (direction === 0) return { text: "same", tone: "neutral" };

  const size = formatWholeMoney(getAbsoluteAmount(expense.change));

  return direction > 0 ? { text: `▲ ${size}`, tone: "bad" } : { text: `▼ ${size}`, tone: "good" };
};
