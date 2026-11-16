/** Anything but letters, digits, "." and "," separates words: spaces, quotes, ":", "-", "/", "%", "*", brackets. */
export const WORD_SEPARATOR = /[^\p{L}\p{N}.,]+/u;

/** A "." or "," that ends a sentence or a list, not the figure: "12,000." */
export const EDGE_PUNCTUATION = /^[.,]+|[.,]+$/g;

/** Digits only, with optional thousands commas and decimals: "12000", "149,865", "39.33"; never "Q4". */
export const FIGURE_WORD = /^\d+(,\d{3})*(\.\d+)?$/;

export const MIN_FIGURE_DIGITS = 3;
