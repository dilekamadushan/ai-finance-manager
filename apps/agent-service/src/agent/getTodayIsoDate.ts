import { ISO_DATE_LENGTH } from "./constants.ts";

export const getTodayIsoDate = () => new Date().toISOString().slice(0, ISO_DATE_LENGTH);
