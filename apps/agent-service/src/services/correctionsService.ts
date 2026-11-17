import type { AccountingAgentRuntime } from "../agents/accounting/types.ts";
import { buildCorrectedProfile } from "../mappers/buildCorrectedProfile.ts";
import { buildUsualAccounts } from "../mappers/buildUsualAccounts.ts";
import { readWorkingMemoryProfile } from "../mappers/readWorkingMemoryProfile.ts";
import { findConversation } from "./conversationsService.ts";
import type { AccountCorrectionOptions } from "./types.ts";

/** Who the description is about; when the model can't say, the whole description is the name, so nothing is lost. */
const findCounterpartyOrDescription = async (accountingAgentRuntime: AccountingAgentRuntime, description: string) => {
  const { findCounterparty, limits, logger } = accountingAgentRuntime;

  try {
    const { counterparty } = await findCounterparty(description, {
      limits,
      abortSignal: AbortSignal.timeout(limits.timeoutMs),
    });

    return counterparty;
  } catch (error) {
    logger.warn({ reason: error instanceof Error ? error.message : String(error) }, "counterparty not found");

    return description;
  }
};

/** Saves the accounts the user chose for an AI draft's counterparty in their profile, so the AI uses them next time. */
export const recordAccountCorrection = async ({
  accountingAgentRuntime,
  userId,
  conversationId,
  correction,
}: AccountCorrectionOptions) => {
  const { memory, logger } = accountingAgentRuntime;

  await findConversation({ memory, userId, conversationId });

  const counterparty = await findCounterpartyOrDescription(accountingAgentRuntime, correction.description);
  const profileText = await memory.getWorkingMemory({ threadId: conversationId, resourceId: userId });
  const profile = readWorkingMemoryProfile(profileText);

  if (!profile) {
    logger.warn({ conversationId }, "account correction not saved: the profile couldn't be read");

    return;
  }

  const usualAccounts = buildUsualAccounts(correction.accounts);
  const correctedProfile = buildCorrectedProfile(profile, { counterparty, usualAccounts });

  await memory.updateWorkingMemory({ threadId: conversationId, resourceId: userId, workingMemory: correctedProfile });

  logger.info({ conversationId, counterparty }, "account correction saved");
};
