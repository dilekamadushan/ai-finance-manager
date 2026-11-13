import type { AgentEntryReply } from "@/api/agent/types.ts";

const RULES: { pattern: RegExp; debit: string; credit: string; reasoning: string }[] = [
  {
    pattern: /rent/i,
    debit: "6000",
    credit: "1010",
    reasoning: "Past rent entries used 6000 Rent, paid from 1010 Checking.",
  },
  {
    pattern: /suppl/i,
    debit: "6100",
    credit: "1010",
    reasoning: "Your last office supplies entries used 6100 Office Supplies.",
  },
  {
    pattern: /software|subscription/i,
    debit: "6200",
    credit: "2110",
    reasoning: "Software is usually 6200, paid by the Amex card (2110).",
  },
  {
    pattern: /received|from .*corp|invoice/i,
    debit: "1010",
    credit: "1100",
    reasoning: "Customer payments go to 1010 Checking and clear 1100 Receivables.",
  },
];

const today = () => new Date().toISOString().slice(0, 10);

/** Mock of the agent: a few keyword rules, enough to demo the flow. */
export const draftFromText = (text: string): AgentEntryReply => {
  const amount = text.replace(/,/g, "").match(/\d+(\.\d{1,2})?/)?.[0];
  if (!amount) return { type: "question", text: "How much was it?", options: [] };
  const rule = RULES.find((candidate) => candidate.pattern.test(text));
  if (!rule) {
    return { type: "question", text: "What was this for?", options: ["Rent", "Office supplies", "Software"] };
  }
  const fixed = amount.includes(".") ? amount : `${amount}.00`;
  return {
    type: "draft",
    text: "Draft ready. Check it on the right and post when it looks right.",
    reasoning: rule.reasoning,
    draft: {
      date: today(),
      description: text.slice(0, 80),
      lines: [
        { accountId: `acc-${rule.debit}`, side: "debit", amount: fixed, memo: null },
        { accountId: `acc-${rule.credit}`, side: "credit", amount: fixed, memo: null },
      ],
    },
  };
};
