import { ApiError } from "./ApiError.ts";
import type { ProblemDetails } from "./types.ts";

export const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (response.ok) return (await response.json()) as T;
  const problem = (await response.json().catch(() => null)) as ProblemDetails | null;
  throw new ApiError(problem ?? { title: "Request failed", status: response.status });
};
