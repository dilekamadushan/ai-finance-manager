/** A two-line entry as the manual form takes it: accounts by their label in the picker, e.g. "5010 · Office rent". */
export type TwoLineEntry = { description: string; debitAccount: string; creditAccount: string; amount: string };
