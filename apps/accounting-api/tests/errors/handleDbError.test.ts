import { DatabaseError, DomainError } from "@spiich/errors";
import { describe, expect, it } from "vitest";
import { handleDbError } from "../../src/errors/handleDbError.ts";
import { createCapturingLogger } from "../helpers/createCapturingLogger.ts";

const ERROR_LEVEL = 50;

const runHandler = (error: unknown) => {
  const { logger, lines } = createCapturingLogger();

  try {
    handleDbError(error, { logger, operation: "createAccount" });
  } catch (thrown) {
    return { thrown, lines };
  }

  return { thrown: undefined, lines };
};

describe("handleDbError", () => {
  it("answers a known constraint with its 409 and field, without logging (the request line shows it)", () => {
    const { thrown, lines } = runHandler({
      code: "23505",
      constraint: "accounts_user_code_unique",
      message: "duplicate",
    });

    expect(thrown).toBeInstanceOf(DomainError);

    expect(thrown).toMatchObject({
      status: 409,
      fieldErrors: [{ field: "code", message: "An account with this code already exists" }],
    });

    expect(lines).toEqual([]);
  });

  it("answers the balance trigger with a 422", () => {
    const { thrown } = runHandler({ code: "23514", constraint: "journal_entry_balanced", message: "not balanced" });

    expect(thrown).toMatchObject({ status: 422 });
  });

  it("logs any other database failure once with its operation, and wraps it for a 500", () => {
    const timeout = { code: "57014", constraint: null, message: "timeout" };
    const { thrown, lines } = runHandler(timeout);

    expect(thrown).toBeInstanceOf(DatabaseError);
    expect((thrown as DatabaseError).cause).toBe(timeout);

    expect(lines).toEqual([
      expect.objectContaining({ level: ERROR_LEVEL, operation: "createAccount", msg: "database operation failed" }),
    ]);
  });
});
