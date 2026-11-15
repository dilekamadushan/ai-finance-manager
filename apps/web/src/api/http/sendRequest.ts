import { ApiError } from "./ApiError.ts";
import { ABORT_ERROR_NAME, NETWORK_ERROR_STATUS } from "./constants.ts";

const NETWORK_ERROR = new ApiError({
  title: "Can't reach the server",
  status: NETWORK_ERROR_STATUS,
  detail: "Check your connection and try again.",
});

/** fetch with JSON headers; no response at all becomes an ApiError with status 0, a cancelled request stays an abort. */
export const sendRequest = async (path: string, init?: RequestInit) => {
  try {
    return await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  } catch (error) {
    if (error instanceof Error && error.name === ABORT_ERROR_NAME) throw error;

    throw NETWORK_ERROR;
  }
};
