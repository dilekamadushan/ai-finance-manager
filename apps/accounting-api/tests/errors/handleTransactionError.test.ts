import { DatabaseError, DomainError } from "@spiich/errors";
import { describe, expect, it } from "vitest";
import { handleTransactionError } from "../../src/errors/handleTransactionError.ts";
import { createCapturingLogger } from "../helpers/createCapturingLogger.ts";

const runHandler = (error: unknown) => {
  const { logger, lines } = createCapturingLogger();

  try {
    handleTransactionError(error, { logger, operation: "postEntry" });
  } catch (thrown) {
    return { thrown, lines };
  }

  return { thrown: undefined, lines };
};

describe("handleTransactionError", () => {
  it("passes a rule's refusal from inside the transaction on unchanged, without logging", () => {
    const refusal = new DomainError({ status: 409, title: "Conflict", detail: "This entry is already posted" });
    const { thrown, lines } = runHandler(refusal);

    expect(thrown).toBe(refusal);
    expect(lines).toEqual([]);
  });

  it("handles a database failure like any other database error", () => {
    const { thrown, lines } = runHandler({ code: "08006", constraint: null, message: "connection lost" });

    expect(thrown).toBeInstanceOf(DatabaseError);
    expect(lines).toHaveLength(1);
  });
});
