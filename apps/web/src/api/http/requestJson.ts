import { readApiError } from "./readApiError.ts";
import { sendRequest } from "./sendRequest.ts";

/** Every failure becomes an ApiError, so callers handle one error type. */
export const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await sendRequest(path, init);

  if (response.ok) return (await response.json()) as T;

  throw await readApiError(response);
};
