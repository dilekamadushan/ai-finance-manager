/** Strips thousands separators and spaces: "2,400.00" → "2400.00". */
export const normalizeAmount = (value: string) => value.replace(/[,\s]/g, "");
