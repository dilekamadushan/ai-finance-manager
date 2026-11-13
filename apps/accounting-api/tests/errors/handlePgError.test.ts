import { DatabaseError, DomainError } from "@spiich/errors";
import { createLogger } from "@spiich/logger";
import { describe, expect, it } from "vitest";
import { handlePgError } from "../../src/errors/handlePgError.ts";

const logger = createLogger({ service: "test", level: "silent" });

const getThrownError = (error: unknown) => {
  try {
    handlePgError(error, logger);
  } catch (thrown) {
    return thrown;
  }
};

describe("handlePgError", () => {
  it("throws a 409 with the field for a known unique constraint", () => {
    const error = getThrownError({ code: "23505", constraint: "accounts_user_code_unique", message: "duplicate" });

    expect(error).toBeInstanceOf(DomainError);
    expect((error as DomainError).status).toBe(409);

    expect((error as DomainError).fieldErrors).toEqual([
      { field: "code", message: "An account with this code already exists" },
    ]);
  });

  it("throws a 422 for the ledger balance trigger", () => {
    const error = getThrownError({ code: "23514", constraint: "journal_entry_balanced", message: "not balanced" });

    expect((error as DomainError).status).toBe(422);
  });

  it("rethrows rule errors unchanged", () => {
    const ruleError = new DomainError({ status: 422, title: "Unbalanced" });

    expect(getThrownError(ruleError)).toBe(ruleError);
  });

  it("wraps unknown database errors in a DatabaseError with the original as cause", () => {
    const timeout = { code: "57014", constraint: null, message: "timeout" };
    const error = getThrownError(timeout);

    expect(error).toBeInstanceOf(DatabaseError);
    expect((error as DatabaseError).cause).toBe(timeout);
  });
});
