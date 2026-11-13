import { useMutation } from "@tanstack/react-query";
import { entryQueries } from "../entryQueries.ts";
import { postEntry } from "../requests/postEntry.ts";

export const usePostEntry = () => useMutation({ mutationFn: postEntry, meta: { invalidates: entryQueries.all() } });
