export type FieldError = { field: string; message: string };

/** Error body from the API (RFC 9457 problem details). */
export type ProblemDetails = {
  title: string;
  status: number;
  detail?: string;
  errors?: FieldError[];
  requestId?: string;
};
