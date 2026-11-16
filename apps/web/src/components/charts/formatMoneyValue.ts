import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";

/** The default tooltip value: the number as money. */
export const formatMoneyValue = (value: unknown) => formatWholeMoney(String(value));
