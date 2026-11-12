import { useMutation, useQueryClient } from "@tanstack/react-query";
import { transactionKeys } from "../transactions/transactionKeys.ts";
import { createEntry } from "./createEntry.ts";

export const useCreateEntry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: transactionKeys.all }),
  });
};
