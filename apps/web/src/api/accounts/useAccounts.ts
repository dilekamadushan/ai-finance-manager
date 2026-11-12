import { useQuery } from "@tanstack/react-query";
import { accountKeys } from "./accountKeys.ts";
import { fetchAccounts } from "./fetchAccounts.ts";

export const useAccounts = () => useQuery({ queryKey: accountKeys.all, queryFn: fetchAccounts, staleTime: 60_000 });
