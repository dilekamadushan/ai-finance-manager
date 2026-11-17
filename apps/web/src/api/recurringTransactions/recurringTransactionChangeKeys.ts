import { LEDGER_CHANGE_KEYS } from "../entries/ledgerChangeKeys.ts";
import { recurringTransactionQueries } from "./recurringTransactionQueries.ts";

/** Saving or resuming a recurring transaction can save its first draft at once, so the ledger views refresh too. */
export const RECURRING_TRANSACTION_CHANGE_KEYS = [recurringTransactionQueries.all(), ...LEDGER_CHANGE_KEYS];
