import { MutationCache, QueryClient, type Mutation, type MutationFunctionContext } from "@tanstack/react-query";
import { shouldRetryRequest } from "@/api/http/shouldRetryRequest.ts";
import "./types.ts";

/* eslint-disable max-params -- React Query calls this with its own fixed arguments. */
// Returning the promise keeps the mutation pending until the stale queries have been refetched.
const invalidateAfterMutation = (
  _data: unknown,
  _variables: unknown,
  _result: unknown,
  mutation: Mutation<unknown, unknown, unknown, unknown>,
  context: MutationFunctionContext
) => {
  const queryKeys = mutation.meta?.invalidates;

  if (!queryKeys) return;

  return Promise.all(queryKeys.map((queryKey) => context.client.invalidateQueries({ queryKey })));
};
/* eslint-enable max-params */

// Mutations never retry on their own: the user retries, reusing the same Idempotency-Key.
export const createQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({ onSuccess: invalidateAfterMutation }),
    defaultOptions: {
      queries: { retry: shouldRetryRequest, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });
