import { getAmountSign } from "@/lib/money/getAmountSign.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import { getAbsoluteAmount } from "@/lib/money/getAbsoluteAmount.ts";
import type { ChangeDescription, DescribeChangeOptions } from "../types.ts";

/** "▲ 9%" (or the amount when there was nothing before), and whether that direction is good news. */
export const describeChange = ({ figure, higherIsBetter }: DescribeChangeOptions): ChangeDescription => {
  const direction = getAmountSign(figure.change);

  if (direction === 0) return { text: "No change", tone: "neutral" };

  const arrow = direction > 0 ? "▲" : "▼";
  const size =
    figure.changePercent === null
      ? formatWholeMoney(getAbsoluteAmount(figure.change))
      : `${getAbsoluteAmount(figure.changePercent)}%`;
  const isGood = direction > 0 === higherIsBetter;

  return { text: `${arrow} ${size}`, tone: isGood ? "good" : "bad" };
};
