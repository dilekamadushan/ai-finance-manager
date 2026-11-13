import { HTTP_STATUS } from "@spiich/shared";

/** Constraints raised by the two ledger triggers; hitting one means an API check is missing. */
export const TRIGGER_CONSTRAINTS: readonly string[] = ["journal_entry_balanced", "journal_entry_immutable"];

export const CONSTRAINT_ERRORS: Record<string, { status: number; field?: string; message: string }> = {
  accounts_user_code_unique: {
    status: HTTP_STATUS.conflict,
    field: "code",
    message: "An account with this code already exists",
  },
  accounts_user_name_unique: {
    status: HTTP_STATUS.conflict,
    field: "name",
    message: "An account with this name already exists",
  },
  journal_entries_reverses_id_unique: { status: HTTP_STATUS.conflict, message: "This entry has already been reversed" },
  journal_entry_balanced: {
    status: HTTP_STATUS.unprocessable,
    message: "Debits and credits must be equal before posting",
  },
  journal_entry_immutable: {
    status: HTTP_STATUS.unprocessable,
    message: "Posted entries can't be changed; reverse the entry instead",
  },
};
