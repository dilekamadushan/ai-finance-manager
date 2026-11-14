import { FIGURE_PATTERN, MIN_FIGURE_DIGITS } from "../constants.ts";

/** "12,000.00", "12 000" and "12000.0000" are the same */
const normalizeFigure = (figure: string) =>
  figure
    .replace(/[ ,]/g, "")
    .replace(/(\.\d*?)0+$/, "$1")
    .replace(/\.$/, "");

const listFigures = (text: string) =>
  (text.match(FIGURE_PATTERN) ?? []).filter((figure) => figure.replace(/\D/g, "").length >= MIN_FIGURE_DIGITS);

/**
 * Figures in the answer (amounts, entry numbers, account codes, dates) that appear nowhere in the evidence: the
 */
export const findUnsupportedFigures = (answer: string, evidence: string[]) => {
  const known = new Set(evidence.flatMap(listFigures).map(normalizeFigure));

  return [...new Set(listFigures(answer).filter((figure) => !known.has(normalizeFigure(figure))))];
};
