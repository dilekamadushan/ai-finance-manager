import Big from "big.js";
import { useWatch, type Control } from "react-hook-form";
import { sumAmounts } from "@/lib/money/sumAmounts.ts";
import type { EntryFormValues } from "../types.ts";

/** Live debit and credit totals, calculated during render (no effect needed). */
export const useEntryTotals = (control: Control<EntryFormValues>) => {
  const lines = useWatch({ control, name: "lines" });
  const debits = sumAmounts(lines.map((line) => line.debit));
  const credits = sumAmounts(lines.map((line) => line.credit));
  const difference = Big(debits).minus(credits).abs().toFixed(2);
  return { debits, credits, difference, isBalanced: difference === "0.00" && debits !== "0.00" };
};
