import { Money } from "@/components/common/Money.tsx";
import type { ReportAmountProps } from "../../types.ts";

/** A figure in the base currency and, for an account in another currency, the same figure in its own underneath. */
export const ReportAmount = ({ amount, ownAmount, currency }: ReportAmountProps) => (
  <>
    <Money amount={amount} />
    {ownAmount === null ? null : (
      <span className="block text-xs text-text-muted">
        <Money amount={ownAmount} currency={currency} />
      </span>
    )}
  </>
);
