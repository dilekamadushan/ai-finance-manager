import type { z } from "zod";
import { createValidationError } from "./createValidationError.ts";

export const parseRequest = <Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> => {
  const result = schema.safeParse(input);

  if (result.success) return result.data;

  throw createValidationError(
    result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))
  );
};
