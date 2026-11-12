import { formatMoney } from "@/lib/money/formatMoney.ts";

export const Money = ({ amount, currency }: { amount: string; currency?: string }) => (
  <span className="tabular-nums whitespace-nowrap">{formatMoney(amount, currency)}</span>
);
