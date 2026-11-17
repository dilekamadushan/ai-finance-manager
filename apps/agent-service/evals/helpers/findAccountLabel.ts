import type { EvalStack } from "../types.ts";

/** An account by its exact name, as a correction names it: "6550 Contractors". */
export const findAccountLabel = (stack: EvalStack, name: string) => {
  const account = [...stack.accountsById.values()].find((candidate) => candidate.name === name);

  if (!account) throw new Error(`No account named ${name} in the demo data`);

  return `${account.code} ${account.name}`;
};
