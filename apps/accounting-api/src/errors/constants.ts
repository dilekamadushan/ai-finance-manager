import { HTTP_STATUS } from "@spiich/shared";
import type { ConstraintError } from "./types.ts";

/** Database constraints and the two ledger triggers that answer a request with 409/422 instead of a 500. */
export const CONSTRAINT_ERRORS: Record<string, ConstraintError> = {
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
