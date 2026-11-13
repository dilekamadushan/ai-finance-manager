import { HTTP_STATUS } from "@spiich/shared";
import { DomainError } from "./DomainError.ts";

export const createConflictError = (detail: string) =>
  new DomainError({ status: HTTP_STATUS.conflict, title: "Conflict", detail });
