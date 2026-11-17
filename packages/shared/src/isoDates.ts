import {
  DAY_OF_MONTH_START,
  ISO_DATE_LENGTH,
  MONTH_START_DAY,
  UTC_MIDNIGHT,
  YEAR_LENGTH,
  YEAR_MONTH_LENGTH,
  YEAR_START_SUFFIX,
} from "./constants.ts";

const parseIsoDate = (isoDate: string) => new Date(`${isoDate}${UTC_MIDNIGHT}`);

const formatIsoDate = (date: Date) => date.toISOString().slice(0, ISO_DATE_LENGTH);

export const getTodayIsoDate = () => formatIsoDate(new Date());

/** "2026-11-15" → "2026-11". */
export const getYearMonth = (isoDate: string) => isoDate.slice(0, YEAR_MONTH_LENGTH);

export const getMonthStart = (isoDate: string) => `${getYearMonth(isoDate)}${MONTH_START_DAY}`;

export const getYearStart = (isoDate: string) => `${isoDate.slice(0, YEAR_LENGTH)}${YEAR_START_SUFFIX}`;

export const addDays = (isoDate: string, days: number) => {
  const date = parseIsoDate(isoDate);

  date.setUTCDate(date.getUTCDate() + days);

  return formatIsoDate(date);
};

/** Takes and returns the first day of a month. */
export const addMonths = (monthStart: string, months: number) => {
  const date = parseIsoDate(monthStart);

  return formatIsoDate(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1)));
};

export const getMonthEnd = (monthStart: string) => addDays(addMonths(monthStart, 1), -1);

/** The same day of the month in another month, or that month's last day when shorter (31 Mar → 28 Feb). */
export const getSameDayInMonth = (monthStart: string, isoDate: string) => {
  const sameDay = `${monthStart.slice(0, DAY_OF_MONTH_START)}${isoDate.slice(DAY_OF_MONTH_START)}`;
  const monthEnd = getMonthEnd(monthStart);

  return sameDay > monthEnd ? monthEnd : sameDay;
};
