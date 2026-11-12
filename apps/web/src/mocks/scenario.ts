/** Demo states via URL, e.g. /transactions?scenario=empty. Values: empty, error, slow, ai-down. */
export const scenario = new URLSearchParams(window.location.search).get("scenario");
