import type { FieldError } from "@spiich/shared";
import { HTTP_STATUS } from "@spiich/shared";
import { DomainError } from "./DomainError.ts";

export const createUnprocessableError = (detail: string, fieldErrors: FieldError[] = []) =>
  new DomainError({ status: HTTP_STATUS.unprocessable, title: "Request can't be processed", detail, fieldErrors });
