import { HTTP_STATUS } from "@spiich/shared";
import { DomainError } from "./DomainError.ts";

export const createNotFoundError = (detail: string) =>
  new DomainError({ status: HTTP_STATUS.notFound, title: "Not found", detail });
