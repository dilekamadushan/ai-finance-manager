import type { ProblemDetails } from "@spiich/shared";
import { ApiError } from "./ApiError.ts";
import { NETWORK_ERROR_STATUS } from "./constants.ts";

const NETWORK_ERROR = new ApiError({
  title: "Can't reach the server",
  status: NETWORK_ERROR_STATUS,
  detail: "Check your connection and try again.",
});

const sendRequest = async (path: string, init?: RequestInit) => {
  try {
    return await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  } catch {
    throw NETWORK_ERROR;
  }
};

/** Every failure becomes an ApiError: problem details from the API, or the bare status (e.g. an HTML 502). */
export const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await sendRequest(path, init);

  if (response.ok) return (await response.json()) as T;

  const problem = (await response.json().catch(() => null)) as ProblemDetails | null;

  throw new ApiError(problem ?? { title: response.statusText || "Request failed", status: response.status });
};
