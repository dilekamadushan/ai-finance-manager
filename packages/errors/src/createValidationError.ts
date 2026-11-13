import type { FieldError } from "@spiich/shared";
import { HTTP_STATUS } from "@spiich/shared";
import { DomainError } from "./DomainError.ts";

export const createValidationError = (fieldErrors: FieldError[]) =>
  new DomainError({ status: HTTP_STATUS.badRequest, title: "Invalid request", fieldErrors });
