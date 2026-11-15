import type { ProblemDetails } from "@spiich/shared";
import { ApiError } from "./ApiError.ts";

/** A failed response as an ApiError: the API's problem details, or the bare status (e.g. an HTML 502). */
export const readApiError = async (response: Response) => {
  const problem = (await response.json().catch(() => null)) as ProblemDetails | null;

  return new ApiError(problem ?? { title: response.statusText || "Request failed", status: response.status });
};
