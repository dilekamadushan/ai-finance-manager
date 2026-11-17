import Big from "big.js";
import { useWatch, type Control } from "react-hook-form";
import { ZERO_AMOUNT } from "@/lib/money/constants.ts";
import { sumAmounts } from "@/lib/money/sumAmounts.ts";
import type { EntryFormValues } from "../types.ts";

export const useEntryTotals = (control: Control<EntryFormValues>) => {
  const lines = useWatch({ control, name: "lines" });

  const debits = sumAmounts(lines.map((line) => line.debit));
  const credits = sumAmounts(lines.map((line) => line.credit));
  const difference = Big(debits).minus(credits).abs().toFixed(2);

  const hasAmounts = debits !== ZERO_AMOUNT || credits !== ZERO_AMOUNT;

  return { debits, credits, difference, hasAmounts, isBalanced: hasAmounts && difference === ZERO_AMOUNT };
};
