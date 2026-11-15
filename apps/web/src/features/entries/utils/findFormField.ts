import type { Path } from "react-hook-form";
import { FORM_FIELDS, SERVER_LINE_FIELD_PATTERN } from "../constants.ts";
import type { EntryFormValues } from "../types.ts";

/** Maps an API field error ("description", "lines.1.amount") to the form field that shows it, if there is one. */
export const findFormField = (field: string): Path<EntryFormValues> | null => {
  if (FORM_FIELDS.some((formField) => formField === field)) return field as Path<EntryFormValues>;

  const line = SERVER_LINE_FIELD_PATTERN.exec(field);

  if (!line) return null;

  const [, index, lineField] = line;

  return `lines.${Number(index)}.${lineField === "amount" ? "debit" : lineField}` as Path<EntryFormValues>;
};
