import type { FieldError } from "@spiich/shared";
import type { DomainErrorOptions } from "./types.ts";

export class DomainError extends Error {
  readonly status: number;
  readonly title: string;
  readonly fieldErrors: FieldError[];

  constructor({ status, title, detail, fieldErrors = [] }: DomainErrorOptions) {
    super(detail ?? title);
    this.status = status;
    this.title = title;
    this.fieldErrors = fieldErrors;
  }
}
