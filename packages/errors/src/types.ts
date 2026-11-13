import type { FieldError } from "@spiich/shared";

export type DomainErrorOptions = { status: number; title: string; detail?: string; fieldErrors?: FieldError[] };
