import { HTTP_STATUS } from "@spiich/shared";
import { expect } from "vitest";
import { startConversation } from "../../tests/helpers/agentClient.ts";
import type { EvalCorrection, EvalStack } from "../types.ts";

/** What the web sends after the user posted an AI draft with other accounts. */
export const saveCorrection = async (
  stack: EvalStack,
  { description, debitAccount, creditAccount }: EvalCorrection
) => {
  const conversation = await startConversation(stack.agentUrl);
  const response = await fetch(`${stack.agentUrl}/agent/conversations/${conversation.id}/corrections`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      description,
      accounts: [
        { side: "debit", account: debitAccount },
        { side: "credit", account: creditAccount },
      ],
    }),
  });

  expect(response.status).toBe(HTTP_STATUS.noContent);
};
