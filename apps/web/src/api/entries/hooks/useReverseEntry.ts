import { useMutation } from "@tanstack/react-query";
import { entryQueries } from "../entryQueries.ts";
import { reverseEntry } from "../requests/reverseEntry.ts";

export const useReverseEntry = () =>
  useMutation({ mutationFn: reverseEntry, meta: { invalidates: entryQueries.all() } });
