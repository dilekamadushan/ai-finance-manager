import { DomainError } from "@spiich/errors";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseRequest } from "../../src/requests/parseRequest.ts";

const QUERY_SCHEMA = z.object({
  page: z.coerce.number().int().positive(),
  lines: z.array(z.object({ amount: z.string() })),
});

describe("parseRequest", () => {
  it("returns the parsed input, coerced by the schema", () => {
    expect(parseRequest(QUERY_SCHEMA, { page: "2", lines: [{ amount: "10.00" }] })).toEqual({
      page: 2,
      lines: [{ amount: "10.00" }],
    });
  });

  it("throws a 400 listing each invalid field by its path", () => {
    let thrown: unknown;

    try {
      parseRequest(QUERY_SCHEMA, { page: "0", lines: [{}] });
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(DomainError);
    expect((thrown as DomainError).status).toBe(400);

    expect((thrown as DomainError).fieldErrors.map((fieldError) => fieldError.field)).toEqual([
      "page",
      "lines.0.amount",
    ]);
  });
});
