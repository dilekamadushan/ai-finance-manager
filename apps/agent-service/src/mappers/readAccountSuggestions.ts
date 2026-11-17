import type { AccountSuggestion } from "@spiich/shared";

/** suggest_accounts' result (its validated input) as suggestion lines; anything else becomes none. */
export const readAccountSuggestions = (result: unknown): AccountSuggestion[] => {
  const { lines } = (result ?? {}) as { lines?: unknown };

  return Array.isArray(lines) ? (lines as AccountSuggestion[]) : [];
};
