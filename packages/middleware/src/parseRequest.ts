import type { z } from "zod";
import { createValidationError } from "@spiich/errors";

/** Validates one part of a request (body, query or params) against its schema; a failure is a 400 with each field. */
export const parseRequest = <Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> => {
  const parsedInput = schema.safeParse(input);

  if (parsedInput.success) return parsedInput.data;

  throw createValidationError(
    parsedInput.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))
  );
};
