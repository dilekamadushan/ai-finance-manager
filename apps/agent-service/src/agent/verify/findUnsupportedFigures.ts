import { EDGE_PUNCTUATION, FIGURE_WORD, MIN_FIGURE_DIGITS, WORD_SEPARATOR } from "../constants.ts";

/** "JE-1060 on 2026-11-13: 12,000.00 SEK." → JE, 1060, on, 2026, 11, 13, 12,000.00, SEK */
const readWords = (text: string) =>
  text
    .split(WORD_SEPARATOR)
    .map((word) => word.replace(EDGE_PUNCTUATION, ""))
    .filter((word) => word !== "");

const countDigits = (word: string) => word.replace(/\D/g, "").length;

/** A word that is a number, long enough to matter: counts like "3 entries" aren't checked. */
const isFigure = (word: string) => FIGURE_WORD.test(word) && countDigits(word) >= MIN_FIGURE_DIGITS;

/** "12,000.00", "12000" and "12000.0000" are the same figure. */
const normalizeFigure = (figure: string) =>
  figure
    .replace(/,/g, "")
    .replace(/(\.\d*?)0+$/, "$1")
    .replace(/\.$/, "");

const listAnswerFigures = (answer: string) => readWords(answer).filter(isFigure);

/** Evidence is mostly JSON, where a comma also separates values ("[1001,1002]"), so each part counts too. */
const listEvidenceFigures = (evidence: string) =>
  readWords(evidence)
    .flatMap((word) => [word, ...word.split(",")])
    .filter(isFigure);

/** Figures in the answer (amounts, entry numbers, account codes, years) that appear nowhere in the evidence. */
export const findUnsupportedFigures = (answer: string, evidence: string[]) => {
  const knownFigures = new Set(evidence.flatMap(listEvidenceFigures).map(normalizeFigure));
  const unsupportedFigures = listAnswerFigures(answer).filter((figure) => !knownFigures.has(normalizeFigure(figure)));

  return [...new Set(unsupportedFigures)];
};
