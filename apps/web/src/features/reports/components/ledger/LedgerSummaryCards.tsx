import { getNormalSide } from "@spiich/shared";
import { Money } from "@/components/common/Money.tsx";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import type { LedgerSummaryCardsProps } from "../../types.ts";

/** Opening, what increased and decreased the account in the period, and closing. */
export const LedgerSummaryCards = ({ report }: LedgerSummaryCardsProps) => {
  const isDebitNormal = getNormalSide(report.account.type) === "debit";
  const cards = [
    { label: `Opening balance · ${formatEntryDate(report.from)}`, amount: report.openingBalance },
    {
      label: isDebitNormal ? "Increases (debits)" : "Increases (credits)",
      amount: isDebitNormal ? report.periodDebits : report.periodCredits,
    },
    {
      label: isDebitNormal ? "Decreases (credits)" : "Decreases (debits)",
      amount: isDebitNormal ? report.periodCredits : report.periodDebits,
    },
    { label: `Closing balance · ${formatEntryDate(report.to)}`, amount: report.closingBalance },
  ];

  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="flex flex-col gap-1 rounded-2xl border border-border bg-surface p-4">
          <span className="text-sm text-text-muted">{card.label}</span>
          <span className="text-xl font-semibold">
            <Money amount={card.amount} />
          </span>
        </div>
      ))}
    </section>
  );
};
