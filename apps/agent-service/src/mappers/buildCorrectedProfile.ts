import type { CounterpartyAccounts, WorkingMemoryProfile } from "./types.ts";

/** The profile with the user's accounts for this counterparty, replacing what was saved for it before. */
export const buildCorrectedProfile = (profile: WorkingMemoryProfile, correction: CounterpartyAccounts) => {
  const counterpartyKey = correction.counterparty.toLowerCase();
  const otherCounterparties = (profile.counterpartyAccounts ?? []).filter(
    (saved) => saved.counterparty.toLowerCase() !== counterpartyKey
  );

  return JSON.stringify({ ...profile, counterpartyAccounts: [...otherCounterparties, correction] });
};
