import Big from "big.js";
import { AMOUNT_DECIMALS, PERCENT, PERCENT_DECIMALS } from "./constants.ts";
import type { Calculation } from "./types.ts";

const sumValues = (numbers: Big[]) => numbers.reduce((total, number) => total.plus(number), new Big(0));

const assertTwoValues = (numbers: Big[], operation: string) => {
  if (numbers.length !== 2) throw new Error(`${operation} takes exactly two values`);
};

/** Exact decimal arithmetic for the agent; amounts keep 4 decimals, a percentage 2. */
export const calculate = ({ operation, values }: Calculation): string => {
  const numbers = values.map((value) => new Big(value));
  const [first, ...rest] = numbers;

  if (operation === "add") return sumValues(numbers).toFixed(AMOUNT_DECIMALS);

  if (operation === "subtract") return first.minus(sumValues(rest)).toFixed(AMOUNT_DECIMALS);

  if (operation === "multiply") {
    return rest.reduce((product, number) => product.times(number), first).toFixed(AMOUNT_DECIMALS);
  }

  if (operation === "average") return sumValues(numbers).div(numbers.length).toFixed(AMOUNT_DECIMALS);

  assertTwoValues(numbers, operation);

  const [, second] = numbers;

  if (operation === "divide") {
    if (second.eq(0)) throw new Error("Can't divide by zero");

    return first.div(second).toFixed(AMOUNT_DECIMALS);
  }

  if (first.eq(0)) throw new Error("A percentage change from zero has no value; give both amounts instead");

  return second.minus(first).div(first.abs()).times(PERCENT).toFixed(PERCENT_DECIMALS);
};
